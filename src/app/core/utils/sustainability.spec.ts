import { distanceKm, travelMode } from './sustainability';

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

  it('suggests the most sustainable way to get there', () => {
    expect(travelMode(0.8)).toBe('walk');
    expect(travelMode(3)).toBe('bike');
    expect(travelMode(12)).toBe('public');
    expect(travelMode(80)).toBe('far');
  });
});
