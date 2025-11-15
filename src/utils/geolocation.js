const BLOCKED_MESSAGE =
  'Location access is blocked. Enable location for this site in your browser settings and try again.';
const UNSUPPORTED_MESSAGE = 'Geolocation is not supported in this browser.';

const HIGH_ACCURACY_DEFAULTS = {
  enableHighAccuracy: true,
  timeout: 20000,
  maximumAge: 0,
};

const LOW_ACCURACY_DEFAULTS = {
  enableHighAccuracy: false,
  timeout: 20000,
  maximumAge: 60000,
};

const GEO_ERROR_MESSAGES = {
  1: BLOCKED_MESSAGE,
  2: 'Location unavailable. Make sure GPS/location services are enabled and try again.',
  3: 'Location request timed out. Please retry or enter your address manually.',
};

const hasNavigator = () => typeof window !== 'undefined' && typeof navigator !== 'undefined';

export const GeolocationRequestStatus = {
  GRANTED: 'granted',
  LOW_ACCURACY: 'granted-low-accuracy',
  BLOCKED: 'blocked',
  PROMPT: 'prompt',
  ERROR: 'error',
  UNSUPPORTED: 'unsupported',
};

export async function getGeolocationPermissionState() {
  if (!hasNavigator() || !navigator.permissions?.query) {
    return 'prompt';
  }

  try {
    const status = await navigator.permissions.query({ name: 'geolocation' });
    return status.state;
  } catch {
    return 'prompt';
  }
}

function interpretError(error) {
  if (!error) {
    return 'Unable to fetch your location. Please try again or enter it manually.';
  }

  if (GEO_ERROR_MESSAGES[error.code]) {
    return GEO_ERROR_MESSAGES[error.code];
  }

  return error.message || 'Unable to fetch your location. Please try again.';
}

function buildSuccess(position, statusOverride) {
  return {
    status: statusOverride || GeolocationRequestStatus.GRANTED,
    coords: {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy,
    },
    timestamp: position.timestamp,
  };
}

export async function requestUserLocation(options = {}) {
  if (!hasNavigator() || !navigator.geolocation) {
    return {
      status: GeolocationRequestStatus.UNSUPPORTED,
      message: UNSUPPORTED_MESSAGE,
    };
  }

  const permissionState = await getGeolocationPermissionState();

  if (permissionState === 'denied') {
    return {
      status: GeolocationRequestStatus.BLOCKED,
      message: BLOCKED_MESSAGE,
    };
  }

  const attempt = (posOptions) =>
    new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => resolve({ ok: true, position }),
        (error) => resolve({ ok: false, error }),
        posOptions,
      );
    });

  const highOptions = { ...HIGH_ACCURACY_DEFAULTS, ...(options.highAccuracyOptions || {}) };
  const lowOptions = { ...LOW_ACCURACY_DEFAULTS, ...(options.lowAccuracyOptions || {}) };

  const primary = await attempt(highOptions);

  if (primary.ok) {
    return buildSuccess(primary.position);
  }

  if (primary.error?.code === 1) {
    return {
      status: GeolocationRequestStatus.BLOCKED,
      message: BLOCKED_MESSAGE,
      error: primary.error,
    };
  }

  if (options.skipFallback) {
    return {
      status: GeolocationRequestStatus.ERROR,
      message: interpretError(primary.error),
      error: primary.error,
    };
  }

  const fallback = await attempt(lowOptions);

  if (fallback.ok) {
    return buildSuccess(fallback.position, GeolocationRequestStatus.LOW_ACCURACY);
  }

  return {
    status: GeolocationRequestStatus.ERROR,
    message: interpretError(fallback.error || primary.error),
    error: fallback.error || primary.error,
  };
}

export function watchUserLocation(onSuccess, onError, options = {}) {
  if (!hasNavigator() || !navigator.geolocation) {
    return null;
  }

  const watchId = navigator.geolocation.watchPosition(onSuccess, onError, {
    enableHighAccuracy: true,
    maximumAge: 15000,
    timeout: 20000,
    ...options,
  });

  return watchId;
}

export function clearLocationWatch(watchId) {
  if (watchId != null && hasNavigator() && navigator.geolocation) {
    navigator.geolocation.clearWatch(watchId);
  }
}
