export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface MapTarget {
  /** Place name or address that Google Maps and Waze can resolve. */
  query: string;
  /** Exact pin. When present it is preferred over the text query. */
  coordinates?: Coordinates | null;
}

export function validateMapTarget(target: MapTarget): MapTarget {
  if (!target.query.trim()) {
    throw new TypeError('Map query must not be empty.');
  }
  const { coordinates } = target;
  if (coordinates) {
    if (!Number.isFinite(coordinates.latitude) || coordinates.latitude < -90 || coordinates.latitude > 90) {
      throw new RangeError('Map latitude must be a finite number from -90 to 90.');
    }
    if (!Number.isFinite(coordinates.longitude) || coordinates.longitude < -180 || coordinates.longitude > 180) {
      throw new RangeError('Map longitude must be a finite number from -180 to 180.');
    }
  }
  return target;
}

/** Coordinates win over the text query because they point to the exact spot. */
function destinationOf(target: MapTarget): string {
  validateMapTarget(target);
  return target.coordinates
      ? `${target.coordinates.latitude},${target.coordinates.longitude}`
      : target.query.trim();
}

/** Embeddable Google map. This URL format needs no API key. */
export function getGoogleMapsEmbedUrl(target: MapTarget, zoom = 14, language='es'): string {
  const parameters = new URLSearchParams({
    q: destinationOf(target),
    z: String(zoom),
    hl: language,
    output: 'embed',
  });
  return `https://www.google.com/maps?${parameters}`;
}

/** Opens the place on Google Maps. */
export function getGoogleMapsPlaceUrl(target: MapTarget): string {
  const parameters = new URLSearchParams({ api: '1', query: destinationOf(target) });
  return `https://www.google.com/maps/search/?${parameters}`;
}

/** Starts turn by turn directions from the visitor's current location. */
export function getGoogleMapsDirectionsUrl(target: MapTarget): string {
  const parameters = new URLSearchParams({
    api: '1',
    destination: destinationOf(target),
    travelmode: 'driving',
  });
  return `https://www.google.com/maps/dir/?${parameters}`;
}

/** Waze deep link. It opens the app when installed and the web version otherwise. */
export function getWazeUrl(target: MapTarget): string {
  validateMapTarget(target);
  if (target.coordinates) {
    const { latitude, longitude } = target.coordinates;
    return `https://waze.com/ul?ll=${latitude}%2C${longitude}&navigate=yes&zoom=17`;
  }
  return `https://waze.com/ul?q=${encodeURIComponent(target.query.trim())}&navigate=yes`;
}