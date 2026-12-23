import type {
  LiveCourierTelemetry,
  Order,
  RealtimeChatMessage,
  RealtimeStatusNotification,
  RealtimeSyncPayload,
} from '../types';

export type RealtimeConnectionStatus = 'connecting' | 'connected' | 'reconnecting' | 'disconnected';

interface RoomState {
  messages: RealtimeChatMessage[];
  consents: { client: boolean; courier: boolean };
}

type StateListener = (state: {
  status: RealtimeConnectionStatus;
  couriers: LiveCourierTelemetry[];
  orders: Order[];
  connectedClients: number;
}) => void;

type NotificationListener = (notif: RealtimeStatusNotification) => void;
type PurgeListener = (purge: { orderId: string; purgedPointsCount: number; timestamp: string }) => void;
type RoomListener = (room: RoomState) => void;

class ExpressRealtimeClient {
  private ws: WebSocket | null = null;
  private status: RealtimeConnectionStatus = 'disconnected';
  private couriers = new Map<string, LiveCourierTelemetry>();
  private orders = new Map<string, Order>();
  private connectedClients = 1;

  private rooms = new Map<string, RoomState>();
  private pendingQueue: Array<{ event: string; payload: unknown }> = [];
  private joinedRooms = new Set<string>();

  private stateListeners = new Set<StateListener>();
  private notificationListeners = new Set<NotificationListener>();
  private purgeListeners = new Set<PurgeListener>();
  private roomListeners = new Map<string, Set<RoomListener>>();

  private reconnectAttempt = 0;
  private reconnectTimer: number | null = null;
  private initialized = false;

  public ensureConnected() {
    if (typeof window === 'undefined') return;
    if (!this.initialized) {
      this.initialized = true;
      void this.hydrateFromRest();
    }
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }
    this.connect();
  }

  private async hydrateFromRest() {
    try {
      const res = await fetch('/api/express/state');
      if (!res.ok) return;
      const data = (await res.json()) as Partial<RealtimeSyncPayload>;
      this.applyFullSync(data);
    } catch {
      // REST fallback is optional when WS connects immediately
    }
  }

  private connect() {
    if (typeof window === 'undefined') return;
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const url = `${proto}//${window.location.host}/ws/express`;
    this.setStatus(this.reconnectAttempt > 0 ? 'reconnecting' : 'connecting');

    try {
      const socket = new WebSocket(url);
      this.ws = socket;

      socket.onopen = () => {
        this.reconnectAttempt = 0;
        this.setStatus('connected');

        // Re-join active chat rooms & request authoritative sync on reconnect
        this.send('sync:request', {});
        this.joinedRooms.forEach((orderId) => {
          this.send('chat:join', { orderId });
        });

        // Flush pending outbound actions queued during disconnect
        if (this.pendingQueue.length > 0) {
          const queued = [...this.pendingQueue];
          this.pendingQueue = [];
          queued.forEach((item) => this.send(item.event, item.payload));
        }
      };

      socket.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data || '{}')) as {
            event?: string;
            payload?: any;
          };
          if (!msg?.event) return;
          this.handleServerEvent(msg.event, msg.payload);
        } catch {
          // ignore malformed frames
        }
      };

      socket.onclose = () => {
        this.ws = null;
        this.scheduleReconnect();
      };

      socket.onerror = () => {
        socket.close();
      };
    } catch {
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimer !== null) return;
    this.reconnectAttempt += 1;
    this.setStatus('reconnecting');
    const delayMs = Math.min(10000, 900 * Math.pow(1.6, Math.min(5, this.reconnectAttempt - 1)));
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, delayMs);
  }

  private setStatus(next: RealtimeConnectionStatus) {
    this.status = next;
    this.emitState();
  }

  private emitState() {
    const snapshot = this.getSnapshot();
    this.stateListeners.forEach((cb) => cb(snapshot));
  }

  private emitRoom(orderId: string) {
    const listeners = this.roomListeners.get(orderId);
    if (!listeners) return;
    const room = this.rooms.get(orderId) || {
      messages: [],
      consents: { client: true, courier: true },
    };
    listeners.forEach((cb) => cb({ ...room, messages: [...room.messages] }));
  }

  private applyFullSync(data: Partial<RealtimeSyncPayload>) {
    if (Array.isArray(data.couriers)) {
      data.couriers.forEach((c) => {
        if (c && c.id) this.couriers.set(c.id, c);
      });
    }
    if (Array.isArray(data.orders)) {
      data.orders.forEach((o) => {
        if (o && o.id) this.orders.set(o.id, o);
      });
    }
    if (typeof data.connectedClients === 'number') {
      this.connectedClients = data.connectedClients;
    }
    this.emitState();
  }

  private handleServerEvent(event: string, payload: any) {
    switch (event) {
      case 'sync:state': {
        this.applyFullSync(payload);
        break;
      }

      case 'telemetry:tick': {
        let changed = false;
        if (Array.isArray(payload?.couriers)) {
          payload.couriers.forEach((c: LiveCourierTelemetry) => {
            if (c?.id) {
              this.couriers.set(c.id, c);
              changed = true;
            }
          });
        }
        if (Array.isArray(payload?.orders)) {
          payload.orders.forEach((o: Order) => {
            if (o?.id) {
              this.orders.set(o.id, o);
              changed = true;
            }
          });
        }
        if (changed) this.emitState();
        break;
      }

      case 'courier:moved': {
        if (payload?.id) {
          this.couriers.set(payload.id, payload);
          this.emitState();
        }
        break;
      }

      case 'order:created':
      case 'order:ack':
      case 'order:updated': {
        if (payload?.id) {
          const existing = this.orders.get(payload.id);
          // Idempotent merge preserving any local item metadata if server summary omitted items
          const merged: Order = existing && (!payload.items || payload.items.length === 0)
            ? { ...payload, items: existing.items }
            : payload;
          this.orders.set(payload.id, merged);
          this.emitState();
        }
        break;
      }

      case 'notification:push': {
        if (payload?.id) {
          this.notificationListeners.forEach((cb) => cb(payload as RealtimeStatusNotification));
        }
        break;
      }

      case 'gps:purged': {
        if (payload?.orderId) {
          this.purgeListeners.forEach((cb) => cb(payload));
        }
        break;
      }

      case 'chat:history': {
        const orderId = String(payload?.orderId || '');
        if (!orderId) break;
        const incomingMessages: RealtimeChatMessage[] = Array.isArray(payload?.messages)
          ? payload.messages
          : [];
        const existing = this.rooms.get(orderId);
        // Idempotent deduplication by message ID
        const dedupedMap = new Map<string, RealtimeChatMessage>();
        (existing?.messages || []).forEach((m) => dedupedMap.set(m.id, m));
        incomingMessages.forEach((m) => dedupedMap.set(m.id, m));
        const messages = Array.from(dedupedMap.values()).sort((a, b) => a.createdAt - b.createdAt);

        this.rooms.set(orderId, {
          messages,
          consents: payload?.consents || existing?.consents || { client: true, courier: true },
        });
        this.emitRoom(orderId);
        break;
      }

      case 'chat:message': {
        const msg = payload as RealtimeChatMessage;
        if (!msg?.orderId || !msg?.id) break;
        const cur = this.rooms.get(msg.orderId) || {
          messages: [],
          consents: { client: true, courier: true },
        };
        if (cur.messages.some((m) => m.id === msg.id)) return;
        cur.messages = [...cur.messages, msg];
        this.rooms.set(msg.orderId, cur);
        this.emitRoom(msg.orderId);
        break;
      }

      case 'chat:consent': {
        const orderId = String(payload?.orderId || '');
        if (!orderId || !payload?.consents) break;
        const cur = this.rooms.get(orderId) || {
          messages: [],
          consents: { client: true, courier: true },
        };
        cur.consents = payload.consents;
        this.rooms.set(orderId, cur);
        this.emitRoom(orderId);
        break;
      }

      case 'chat:purged': {
        const orderId = String(payload?.orderId || '');
        if (!orderId) break;
        const cur = this.rooms.get(orderId) || {
          messages: [],
          consents: { client: true, courier: true },
        };
        cur.messages = [];
        this.rooms.set(orderId, cur);
        this.emitRoom(orderId);
        break;
      }
    }
  }

  public send(event: string, payload: unknown) {
    this.ensureConnected();
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ event, payload }));
    } else {
      if (this.pendingQueue.length < 40) {
        this.pendingQueue.push({ event, payload });
      }
    }
  }

  public getSnapshot() {
    return {
      status: this.status,
      couriers: Array.from(this.couriers.values()),
      orders: Array.from(this.orders.values()).sort(
        (a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)
      ),
      connectedClients: this.connectedClients,
    };
  }

  public subscribeState(listener: StateListener): () => void {
    this.ensureConnected();
    this.stateListeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.stateListeners.delete(listener);
    };
  }

  public subscribeNotifications(listener: NotificationListener): () => void {
    this.ensureConnected();
    this.notificationListeners.add(listener);
    return () => {
      this.notificationListeners.delete(listener);
    };
  }

  public subscribePurges(listener: PurgeListener): () => void {
    this.ensureConnected();
    this.purgeListeners.add(listener);
    return () => {
      this.purgeListeners.delete(listener);
    };
  }

  public joinChatRoom(orderId: string, listener: RoomListener): () => void {
    this.ensureConnected();
    this.joinedRooms.add(orderId);
    if (!this.roomListeners.has(orderId)) {
      this.roomListeners.set(orderId, new Set());
    }
    this.roomListeners.get(orderId)!.add(listener);
    this.send('chat:join', { orderId });

    const existing = this.rooms.get(orderId);
    if (existing) {
      listener({ ...existing, messages: [...existing.messages] });
    }

    return () => {
      const set = this.roomListeners.get(orderId);
      set?.delete(listener);
      if (set && set.size === 0) {
        this.joinedRooms.delete(orderId);
        this.roomListeners.delete(orderId);
      }
    };
  }

  public sendChatMessage(params: {
    orderId: string;
    sender: 'client' | 'courier';
    senderName: string;
    text: string;
    translatedText?: string;
  }) {
    const id = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    this.send('chat:send', { ...params, id });
  }

  public updateChatConsent(orderId: string, patch: { client?: boolean; courier?: boolean }) {
    this.send('chat:consent', { orderId, ...patch });
  }

  public purgeChatRoom(orderId: string) {
    this.send('chat:purge', { orderId });
  }

  public dispatchOrder(order: Partial<Order> & { clientLat?: number; clientLng?: number }) {
    this.send('order:create', order);
  }

  public updateOrderStatus(orderId: string, status: Order['status'], zeroTracePurge = true) {
    this.send('order:status', { orderId, status, zeroTracePurge });
  }

  public publishCourierGps(payload: {
    courierId: string;
    lat: number;
    lng: number;
    speedKmh?: number;
    headingDeg?: number;
  }) {
    this.send('courier:gps:update', payload);
  }

  public updateCourierStatus(payload: {
    courierId: string;
    status: 'online' | 'busy' | 'pause' | 'offline';
    vehicle?: LiveCourierTelemetry['vehicle'];
    vehicleLabel?: string;
    name?: string;
  }) {
    this.send('courier:status', payload);
  }

  public purgeCourierGps(orderId = 'MANUAL-PURGE-ALL') {
    this.send('gps:purge', { orderId });
  }
}

export const expressRealtimeClient = new ExpressRealtimeClient();
