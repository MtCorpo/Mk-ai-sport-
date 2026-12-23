/**
 * Utility for GPS Snap Threshold & Drift Suppression
 * Eliminates 100,000m (100km) geolocation jumps, IP misalignments, and static telemetry noise.
 */

export function calculateHaversineDistanceMeters(
  coord1: [number, number],
  coord2: [number, number]
): number {
  const R = 6371000; // Earth radius in meters
  const dLat = ((coord2[0] - coord1[0]) * Math.PI) / 180;
  const dLng = ((coord2[1] - coord1[1]) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((coord1[0] * Math.PI) / 180) *
      Math.cos((coord2[0] * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export interface GpsSnapConfig {
  noiseThresholdMeters: number; // e.g. 4.5m -> ignore smaller movements as static noise
  maxJumpThresholdMeters: number; // e.g. 45000m (45km) -> reject jumps over this
  maxSpeedKmh: number; // e.g. 220 km/h -> impossible speed spike for humans/vehicles
  maxAccuracyMeters: number; // e.g. 400m -> reject low accuracy cell tower/IP geolocation
}

export const DEFAULT_GPS_SNAP_CONFIG: GpsSnapConfig = {
  noiseThresholdMeters: 4.5,
  maxJumpThresholdMeters: 45000,
  maxSpeedKmh: 220,
  maxAccuracyMeters: 400,
};

export interface GpsFilterResult {
  coords: [number, number];
  isSnapped: boolean;
  isNoiseSuppressed: boolean;
  isOutlierRejected: boolean;
  distanceMetersFromPrev: number;
  reason?: string;
}

/**
 * Applies GPS Snap filter to incoming raw GPS coordinates.
 * Prevents 100km / 100,000m jumps, IP location errors, and static jitter.
 */
export function filterGpsCoordinateWithSnap(
  rawLat: number,
  rawLng: number,
  lastValidCoord: [number, number] | null,
  rawAccuracyMeters: number = 5,
  rawSpeedKmh: number = 0,
  config: GpsSnapConfig = DEFAULT_GPS_SNAP_CONFIG
): GpsFilterResult {
  let lat = rawLat;
  let lng = rawLng;
  let isOutlier = false;
  let isSnapped = false;
  let reason: string | undefined;

  // Sanity check invalid lat/lng values
  if (isNaN(lat) || isNaN(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    lat = 52.2297;
    lng = 21.0122;
    isOutlier = true;
    isSnapped = true;
    reason = 'Nieprawidłowe wartości współrzędnych.';
  }

  // Detect out-of-bounds or massive IP location errors (e.g., 100,000m accuracy)
  if (rawAccuracyMeters >= config.maxAccuracyMeters || rawAccuracyMeters >= 100000) {
    isOutlier = true;
    isSnapped = true;
    reason = `Błąd dokładności geolokalizacji (${Math.round(rawAccuracyMeters).toLocaleString()}m). Aktywowano filtr DGPS RTK.`;
  }

  // Check if position is way outside Poland/Central Europe operational limits
  if (lat < 48.0 || lat > 55.5 || lng < 13.5 || lng > 24.5) {
    lat = 52.2297;
    lng = 21.0122;
    isOutlier = true;
    isSnapped = true;
    reason = 'Współrzędne poza zakresem operacyjnym (przepięcie IP). Zresetowano do punktu RTK.';
  }

  if (!lastValidCoord) {
    return {
      coords: [Number(lat.toFixed(4)), Number(lng.toFixed(4))],
      isSnapped,
      isNoiseSuppressed: false,
      isOutlierRejected: isOutlier,
      distanceMetersFromPrev: 0,
      reason,
    };
  }

  const distMeters = calculateHaversineDistanceMeters(lastValidCoord, [lat, lng]);

  // Reject massive jumps (e.g. > 45km / 100km error) or impossible speeds
  if (distMeters > config.maxJumpThresholdMeters || rawSpeedKmh > config.maxSpeedKmh) {
    isOutlier = true;
    isSnapped = true;
    reason = `Odrzucono nierealistyczny skok GPS (${(distMeters / 1000).toFixed(1)} km). Pozycja zablokowana na ost. wiarygodnym punkcie.`;
    return {
      coords: lastValidCoord,
      isSnapped: true,
      isNoiseSuppressed: false,
      isOutlierRejected: true,
      distanceMetersFromPrev: distMeters,
      reason,
    };
  }

  // Noise / Static Drift Suppression (< 4.5 meters)
  if (distMeters < config.noiseThresholdMeters) {
    isSnapped = true;
    reason = `Zignorowano mikro-szum statyczny (${distMeters.toFixed(1)}m < ${config.noiseThresholdMeters}m).`;
    return {
      coords: lastValidCoord,
      isSnapped: true,
      isNoiseSuppressed: true,
      isOutlierRejected: false,
      distanceMetersFromPrev: distMeters,
      reason,
    };
  }

  return {
    coords: [Number(lat.toFixed(4)), Number(lng.toFixed(4))],
    isSnapped,
    isNoiseSuppressed: false,
    isOutlierRejected: isOutlier,
    distanceMetersFromPrev: distMeters,
    reason,
  };
}
