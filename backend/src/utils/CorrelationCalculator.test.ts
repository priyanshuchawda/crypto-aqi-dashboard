import { CorrelationCalculator } from './CorrelationCalculator';
import fc from 'fast-check';
import { TimeSeriesData } from '../types';

describe('CorrelationCalculator', () => {
  const calculator = new CorrelationCalculator();

  // Feature: crypto-aqi-dashboard, Property 5: Correlation calculation
  test('Property 5: Correlation calculation - Coefficient is always between -1 and 1', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            timestamp: fc.integer({ min: 0, max: 100000 }),
            value: fc.float({ min: -1000, max: 1000, noNaN: true })
          }),
          { minLength: 2, maxLength: 20 }
        ),
        fc.array(
          fc.record({
            timestamp: fc.integer({ min: 0, max: 100000 }),
            value: fc.float({ min: -1000, max: 1000, noNaN: true })
          }),
          { minLength: 2, maxLength: 20 }
        ),
        (data1, data2) => {
           // Ensure timestamps allow some overlap for valid testing, or just test logic resilience
           // For this property, we just want to ensure if result is returned, it's valid
           
           // We align data in the calculator, so we need to ensure some timestamps align for correlation to be computed
           // For this specific property test, we can force alignment by using same timestamps
           const alignedData1 = data1.map((d, i) => ({ ...d, timestamp: i * 1000 }));
           const alignedData2 = data2.map((d, i) => ({ ...d, timestamp: i * 1000 }));
           
           // Ensure valid lengths after potential alignment (here they are same length)
           if (alignedData1.length < 2) return;

           const result = calculator.calculatePearson(
             alignedData1,
             alignedData2,
             'BTC',
             'London',
             '24h'
           );

           expect(result.coefficient).toBeGreaterThanOrEqual(-1);
           expect(result.coefficient).toBeLessThanOrEqual(1);
           expect(result.dataPoints).toBe(alignedData1.length);
        }
      ),
      { numRuns: 100 }
    );
  });
});
