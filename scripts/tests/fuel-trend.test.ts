import { expect, test } from 'bun:test';
import { trendStartDate } from '../../src/features/transparency/components/fuelTrend';

test('fuel chart ranges end at the latest report and use calendar months', () => {
  expect(trendStartDate('2026-12-01', 3)).toBe('2026-09-01');
  expect(trendStartDate('2026-12-01', 6)).toBe('2026-06-01');
  expect(trendStartDate('2026-01-31', 3)).toBe('2025-10-31');
  expect(trendStartDate('2026-05-31', 3)).toBe('2026-02-28');
});
