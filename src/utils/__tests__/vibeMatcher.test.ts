import { matchProductsForVibe, VIBE_PRESETS } from '../vibeMatcher';

describe('vibeMatcher', () => {
  it('returns 10+ products for Aesthetic, Cool, and Birthday vibes supporting 4 + Load More', () => {
    for (const preset of VIBE_PRESETS) {
      const result = matchProductsForVibe(preset);
      expect(result.products.length).toBeGreaterThanOrEqual(10);
      expect(result.reply.toLowerCase()).toContain(preset.toLowerCase());
    }
  });

  it('matches custom product keyword queries cleanly', () => {
    const watchResult = matchProductsForVibe('smartwatch');
    expect(watchResult.products.some(p => p.id === 'gd-04')).toBe(true);
  });
});
