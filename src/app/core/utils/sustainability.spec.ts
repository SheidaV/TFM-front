import { distanceKm, formatKm, travelMode } from './sustainability';

describe('sustainability', () => {
  it('measures the distance between two points', () => {
    const alhambra = { lat: 37.1761, lon: -3.5881 };
    const cathedral = { lat: 37.1765, lon: -3.5995 };
    expect(distanceKm(alhambra, cathedral)).toBeCloseTo(1.01, 1);
    expect(distanceKm({ lat: 40.4168, lon: -3.7038 }, { lat: 41.3874, lon: 2.1686 })).toBeCloseTo(
      505,
      -1,
    );
  });

  it('returns null when a point has no location', () => {
    expect(distanceKm({ lat: null, lon: null }, { lat: 37.1, lon: -3.5 })).toBeNull();
    expect(distanceKm({ lat: undefined, lon: -3.5 }, { lat: 37.1, lon: -3.5 })).toBeNull();
  });

  it('suggests the most sustainable way to get there', () => {
    expect(travelMode(0.8)).toBe('walk');
    expect(travelMode(3)).toBe('bike');
    expect(travelMode(12)).toBe('public');
    expect(travelMode(80)).toBe('far');
  });

  it('formats short and long distances', () => {
    expect(formatKm(0.35)).toBe('350 m');
    expect(formatKm(4.26)).toBe('4,3 km');
  });
});
