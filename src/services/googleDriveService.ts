import { getCachedAccessToken } from './firebaseAuthService';

export interface DriveFileInfo {
  id: string;
  name: string;
  mimeType: string;
  createdTime?: string;
  size?: string;
}

export interface GPXRouteData {
  title: string;
  name?: string;
  sport: string;
  city?: string;
  distanceKm: number;
  durationSec?: number;
  recordedAt?: string;
  createdAt?: string;
  waypoints: [number, number][];
  telemetry?: {
    avgSpeedKmh?: number;
    maxSpeedKmh?: number;
    elevationGainM?: number;
    calories?: number;
  };
}

/**
 * Upload a GPX route object or file to Google Drive
 */
export const uploadRouteToGoogleDrive = async (
  routeData: GPXRouteData,
  customAccessToken?: string
): Promise<DriveFileInfo> => {
  const token = customAccessToken || getCachedAccessToken();
  if (!token) {
    throw new Error('Brak aktywnego tokena Google OAuth. Zaloguj się przez "Zaloguj z Google".');
  }

  const routeTitle = routeData.title || routeData.name || 'Trasa_MTC';
  const fileName = `MTC_GPS_Route_${routeTitle.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.json`;

  const metadata = {
    name: fileName,
    mimeType: 'application/json',
    description: `Trasa GPS MTC Kropelka (${routeData.sport} - ${routeData.distanceKm} km)`
  };

  const fileContent = JSON.stringify(routeData, null, 2);

  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' })
  );
  form.append(
    'file',
    new Blob([fileContent], { type: 'application/json' })
  );

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,createdTime,size',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: form
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Błąd wysyłania do Google Drive: ${res.statusText} (${errText})`);
  }

  const data: DriveFileInfo = await res.json();
  return data;
};

/**
 * List MTC GPS files from Google Drive
 */
export const listRoutesFromGoogleDrive = async (customAccessToken?: string): Promise<DriveFileInfo[]> => {
  const token = customAccessToken || getCachedAccessToken();
  if (!token) {
    throw new Error('Brak aktywnego tokena Google OAuth.');
  }

  const query = encodeURIComponent("name contains 'MTC_GPS_Route_' and trashed = false");
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,mimeType,createdTime,size)&orderBy=createdTime desc`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  if (!res.ok) {
    throw new Error(`Błąd pobierania listy tras z Google Drive: ${res.statusText}`);
  }

  const data = await res.json();
  return data.files || [];
};

/**
 * Download route content from Google Drive
 */
export const downloadRouteFromGoogleDrive = async (
  fileId: string,
  customAccessToken?: string
): Promise<GPXRouteData> => {
  const token = customAccessToken || getCachedAccessToken();
  if (!token) {
    throw new Error('Brak tokena Google OAuth.');
  }

  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!res.ok) {
    throw new Error('Nie udało się pobrać pliku z Google Drive');
  }

  const routeData: GPXRouteData = await res.json();
  return routeData;
};

/**
 * Delete a route file from Google Drive (with explicit user confirmation as per security guidelines)
 */
export const deleteRouteFromGoogleDrive = async (
  fileId: string,
  fileName: string,
  customAccessToken?: string
): Promise<void> => {
  const confirmed = window.confirm(
    `Czy na pewno chcesz trwale usunąć plik trasy "${fileName}" z Twojego dysku Google Drive? Ta operacja jest nieodwracalna.`
  );
  if (!confirmed) return;

  const token = customAccessToken || getCachedAccessToken();
  if (!token) {
    throw new Error('Brak tokena Google OAuth.');
  }

  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!res.ok && res.status !== 204) {
    throw new Error('Błąd usuwania pliku z Google Drive');
  }
};
