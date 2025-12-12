import { CacheManager } from './CacheManager';
import fc from 'fast-check';

describe('CacheManager', () => {
  let cacheManager: CacheManager;

  beforeEach(() => {
    cacheManager = new CacheManager();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  // Feature: crypto-aqi-dashboard, Property 7: Cache TTL enforcement
  test('Property 7: Cache TTL enforcement', () => {
    fc.assert(
      fc.property(
        fc.string(),
        fc.anything(),
        fc.integer({ min: 100, max: 5000 }), // TTL between 100ms and 5s
        (key, value, ttl) => {
            const cm = new CacheManager();
            jest.useFakeTimers();
            
            cm.set(key, value, ttl);
            
            // Advance time less than TTL
            jest.advanceTimersByTime(ttl - 1);
            
            const retrieved = cm.get(key);
            expect(retrieved).not.toBeNull();
            expect(retrieved?.data).toEqual(value);
            expect(retrieved?.isStale).toBe(false);
            
            // Advance time past TTL
            jest.advanceTimersByTime(2);
            
            const expired = cm.get(key);
            expect(expired).not.toBeNull();
            expect(expired?.isStale).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: crypto-aqi-dashboard, Property 8: Stale cache fallback
  test('Property 8: Stale cache fallback', () => {
    fc.assert(
        fc.property(
            fc.string(),
            fc.anything(),
            fc.integer({ min: 100, max: 1000 }),
            (key, value, ttl) => {
                const cm = new CacheManager();
                jest.useFakeTimers();

                cm.set(key, value, ttl);

                // Advance time past TTL
                jest.advanceTimersByTime(ttl + 100);

                const staleEntry = cm.get(key);
                
                // Should return data but marked as stale
                expect(staleEntry).not.toBeNull();
                expect(staleEntry?.data).toEqual(value);
                expect(staleEntry?.isStale).toBe(true);
            }
        ),
        { numRuns: 100 }
    );
  });
});
