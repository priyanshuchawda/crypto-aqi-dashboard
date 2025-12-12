import { TimeSeriesData, CorrelationResult } from '../types';

export class CorrelationCalculator {
  /**
   * Calculate Pearson correlation coefficient between two time series
   */
  calculatePearson(
    cryptoData: TimeSeriesData[],
    aqiData: TimeSeriesData[],
    cryptoSymbol: string,
    location: string,
    timeRange: string
  ): CorrelationResult {
    // Validate data quality
    if (cryptoData.length === 0 || aqiData.length === 0) {
      throw new Error('Cannot calculate correlation with empty data');
    }

    // Align time series by timestamp
    const aligned = this.alignTimeSeries(cryptoData, aqiData);
    
    if (aligned.length < 2) {
      throw new Error('Insufficient aligned data points for correlation calculation');
    }

    // Extract values
    const xValues = aligned.map(point => point.x);
    const yValues = aligned.map(point => point.y);

    // Calculate correlation coefficient
    const coefficient = this.pearsonCorrelation(xValues, yValues);
    
    // Calculate p-value (simplified)
    const pValue = this.calculatePValue(coefficient, aligned.length);
    
    return {
      coefficient,
      pValue,
      dataPoints: aligned.length,
      timeRange,
      cryptoSymbol,
      location,
      isSignificant: pValue < 0.05,
    };
  }

  /**
   * Align two time series by finding matching timestamps
   * Uses a tolerance window of 5 minutes
   */
  private alignTimeSeries(
    series1: TimeSeriesData[],
    series2: TimeSeriesData[]
  ): Array<{ x: number; y: number; timestamp: number }> {
    const aligned: Array<{ x: number; y: number; timestamp: number }> = [];
    const TOLERANCE = 5 * 60 * 1000; // 5 minutes in milliseconds

    // Sort both series by timestamp
    const sorted1 = [...series1].sort((a, b) => a.timestamp - b.timestamp);
    const sorted2 = [...series2].sort((a, b) => a.timestamp - b.timestamp);

    // Find matching timestamps within tolerance
    for (const point1 of sorted1) {
      for (const point2 of sorted2) {
        const timeDiff = Math.abs(point1.timestamp - point2.timestamp);
        
        if (timeDiff <= TOLERANCE) {
          aligned.push({
            x: point1.value,
            y: point2.value,
            timestamp: point1.timestamp,
          });
          break; // Move to next point in series1
        }
      }
    }

    return aligned;
  }

  /**
   * Calculate Pearson correlation coefficient
   */
  private pearsonCorrelation(x: number[], y: number[]): number {
    const n = x.length;
    
    if (n !== y.length || n === 0) {
      throw new Error('Arrays must have the same non-zero length');
    }

    // Calculate means
    const meanX = x.reduce((sum, val) => sum + val, 0) / n;
    const meanY = y.reduce((sum, val) => sum + val, 0) / n;

    // Calculate covariance and standard deviations
    let covariance = 0;
    let varianceX = 0;
    let varianceY = 0;

    for (let i = 0; i < n; i++) {
      const dx = x[i] - meanX;
      const dy = y[i] - meanY;
      
      covariance += dx * dy;
      varianceX += dx * dx;
      varianceY += dy * dy;
    }

    // Handle edge case where variance is zero
    if (varianceX === 0 || varianceY === 0) {
      return 0;
    }

    // Calculate correlation coefficient
    const correlation = covariance / Math.sqrt(varianceX * varianceY);
    
    // Clamp to [-1, 1] to handle floating point errors
    return Math.max(-1, Math.min(1, correlation));
  }

  /**
   * Calculate p-value for correlation coefficient (simplified)
   * Uses t-distribution approximation
   */
  private calculatePValue(r: number, n: number): number {
    if (n < 3) {
      return 1.0; // Not enough data for significance
    }

    // Calculate t-statistic
    const t = r * Math.sqrt((n - 2) / (1 - r * r));
    
    // Simplified p-value calculation (two-tailed)
    // This is an approximation; for production, use a proper statistical library
    const df = n - 2;
    const pValue = this.tDistributionPValue(Math.abs(t), df);
    
    return pValue * 2; // Two-tailed test
  }

  /**
   * Approximate p-value from t-distribution (simplified)
   */
  private tDistributionPValue(t: number, df: number): number {
    // Very simplified approximation
    // For production, use a proper statistical library like jStat
    if (t > 3) return 0.001;
    if (t > 2.5) return 0.01;
    if (t > 2) return 0.025;
    if (t > 1.96) return 0.05;
    if (t > 1.5) return 0.1;
    return 0.5;
  }
}

// Singleton instance
export const correlationCalculator = new CorrelationCalculator();
