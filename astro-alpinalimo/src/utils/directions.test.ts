import { describe, expect, it } from 'vitest';
import {
  getGoogleMapsDirectionsUrl,
  getGoogleMapsEmbedUrl,
  getGoogleMapsPlaceUrl,
  getWazeUrl,
  validateMapTarget,
} from './directions';

const byName = { query: 'Geoparque El Limo, Metapán, Santa Ana, El Salvador' };
const exact = { ...byName, coordinates: { latitude: 14.4, longitude: -89.4 } };

describe('map and directions links', () => {
  it('builds links from the place name when there are no coordinates', () => {
    expect(getGoogleMapsEmbedUrl(byName, 14)).toBe(
        'https://www.google.com/maps?q=Geoparque+El+Limo%2C+Metap%C3%A1n%2C+Santa+Ana%2C+El+Salvador&z=14&hl=es&output=embed',
    );
    expect(getGoogleMapsDirectionsUrl(byName)).toContain('destination=Geoparque+El+Limo');
    expect(getGoogleMapsDirectionsUrl(byName)).toContain('travelmode=driving');
    expect(getGoogleMapsPlaceUrl(byName)).toContain('query=Geoparque+El+Limo');
    expect(getWazeUrl(byName)).toBe(
        'https://waze.com/ul?q=Geoparque%20El%20Limo%2C%20Metap%C3%A1n%2C%20Santa%20Ana%2C%20El%20Salvador&navigate=yes',
    );
  });

  it('prefers exact coordinates when they are configured', () => {
    expect(getGoogleMapsEmbedUrl(exact)).toContain('q=14.4%2C-89.4');
    expect(getGoogleMapsDirectionsUrl(exact)).toContain('destination=14.4%2C-89.4');
    expect(getWazeUrl(exact)).toBe('https://waze.com/ul?ll=14.4%2C-89.4&navigate=yes&zoom=17');
  });

  it('rejects an empty query and out of range coordinates', () => {
    expect(validateMapTarget(byName)).toEqual(byName);
    expect(() => validateMapTarget({ query: '  ' })).toThrow(/query/i);
    expect(() => validateMapTarget({ ...byName, coordinates: { latitude: 91, longitude: 0 } })).toThrow(/latitude/i);
    expect(() => validateMapTarget({ ...byName, coordinates: { latitude: 0, longitude: -181 } })).toThrow(/longitude/i);
  });
});