import axios, { AxiosError } from 'axios';
import { AQIData } from '../types';

const OPENAQ_API_BASE = 'https://api.openaq.org/v2';
const TIMEOUT = 5000; // 5 seconds

// Supported locations with coordinates
const LOCATIONS: Record<string, { country: string; lat: number; lon: number }> = {
  'New York': { country: 'US', lat: 40.7128, lon: -74.0060 },
  'Los Angeles': { country: 'US', lat: 34.0522, lon: -118.2437 },
  'London': { country: 'GB', lat: 51.5074, lon: -0.1278 },
  'Paris': { country: 'FR', lat: 48.8566, lon: 2.3522 },
  'Tokyo': { country: 'JP', lat: 35.6762, lon: 139.6503 },
  'Beijing': { country: 'CN', lat: 39.9042, lon: 116.4074 },
  'Mumbai': { country: 'IN', lat: 19.0760, lon: 72.8777 },
  'Delhi': { country: 'IN', lat: 28.7041, lon: 77.1025 },
  'Singapore': { country: 'SG', lat: 1.3521, lon: 103.8198 },
  'Sydney': { country: 'AU', lat: -33.8688, lon: 151.2093 },
};

interface OpenAQMeasurement {
  parameter: string;
  value: number;
  lastUpdated: string;
  unit: string;
}

interface OpenAQResponse {
  results: Array<{
    location: string;
    city: string;
    country: string;
    coordinates: {
      latitude: number;
      longitude: number;
    };
    measurements: OpenAQMeasurement[];
  }>;
}

export class OpenAQService {
  /**
   * Fetch AQI data for a location
   */
  async fetchAQI(location: string): Promise<AQIData> {
    const locationData = LOCATIONS[location];
    
    if (!locationData) {
      throw new Error(`Unsupported location: ${location}`);
    }

    try {
      const data = await this.fetchWithRetry(locationData.lat, locationData.lon);
      return this.normalizeResponse(location, locationData, data);
    } catch (error) {
      if (error instanceof AxiosError) {
        throw new Error(`OpenAQ API error: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * Fetch data with retry logic
   */
  private async fetchWithRetry(
    lat: number,
    lon: number,
    maxRetries: number = 3,
    baseDelay: number = 1000
  ): Promise<OpenAQResponse> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const response = await axios.get<OpenAQResponse>(
          `${OPENAQ_API_BASE}/latest`,
          {
            params: {
              coordinates: `${lat},${lon}`,
              radius: 25000, // 25km radius
              limit: 1,
            },
            timeout: TIMEOUT,
          }
        );
        return response.data;
      } catch (error) {
        lastError = error as Error;
        
        // Don't retry on client errors (4xx)
        if (error instanceof AxiosError && error.response?.status && error.response.status < 500) {
          throw error;
        }

        // Wait before retrying
        if (attempt < maxRetries - 1) {
          const delay = baseDelay * Math.pow(2, attempt);
          await this.sleep(delay);
        }
      }
    }

    throw lastError || new Error('Failed to fetch from OpenAQ API');
  }

  /**
   * Normalize OpenAQ API response to AQIData interface
   */
  private normalizeResponse(
    location: string,
    locationData: { country: string; lat: number; lon: number },
    data: OpenAQResponse
  ): AQIData {
    const measurements: Record<string, number> = {};
    let primaryPollutant = 'PM2.5';
    let maxValue = 0;

    // Extract measurements
    if (data.results && data.results.length > 0) {
      const result = data.results[0];
      result.measurements.forEach(m => {
        const param = m.parameter.toLowerCase();
        measurements[param] = m.value;
        
        // Determine primary pollutant (highest value)
        if (m.value > maxValue) {
          maxValue = m.value;
          primaryPollutant = m.parameter;
        }
      });
    }

    // Calculate AQI from PM2.5 (simplified calculation)
    const pm25 = measurements['pm25'] || measurements['pm2.5'] || 0;
    const aqi = this.calculateAQI(pm25);
    const category = this.getAQICategory(aqi);

    return {
      location,
      country: locationData.country,
      coordinates: {
        lat: locationData.lat,
        lon: locationData.lon,
      },
      aqi,
      category,
      pollutant: primaryPollutant,
      timestamp: Date.now(),
      measurements: {
        pm25: measurements['pm25'] || measurements['pm2.5'],
        pm10: measurements['pm10'],
        o3: measurements['o3'],
        no2: measurements['no2'],
      },
    };
  }

  /**
   * Calculate AQI from PM2.5 concentration (simplified US EPA formula)
   */
  private calculateAQI(pm25: number): number {
    if (pm25 <= 12.0) {
      return this.linearInterpolation(pm25, 0, 12.0, 0, 50);
    } else if (pm25 <= 35.4) {
      return this.linearInterpolation(pm25, 12.1, 35.4, 51, 100);
    } else if (pm25 <= 55.4) {
      return this.linearInterpolation(pm25, 35.5, 55.4, 101, 150);
    } else if (pm25 <= 150.4) {
      return this.linearInterpolation(pm25, 55.5, 150.4, 151, 200);
    } else if (pm25 <= 250.4) {
      return this.linearInterpolation(pm25, 150.5, 250.4, 201, 300);
    } else {
      return this.linearInterpolation(pm25, 250.5, 500.4, 301, 500);
    }
  }

  /**
   * Linear interpolation helper
   */
  private linearInterpolation(
    value: number,
    inMin: number,
    inMax: number,
    outMin: number,
    outMax: number
  ): number {
    return Math.round(((value - inMin) / (inMax - inMin)) * (outMax - outMin) + outMin);
  }

  /**
   * Get AQI category from AQI value
   */
  private getAQICategory(aqi: number): string {
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
    if (aqi <= 200) return 'Unhealthy';
    if (aqi <= 300) return 'Very Unhealthy';
    return 'Hazardous';
  }

  /**
   * Get list of supported locations
   */
  getSupportedLocations(): Array<{ name: string; country: string; coordinates: { lat: number; lon: number } }> {
    return Object.entries(LOCATIONS).map(([name, data]) => ({
      name,
      country: data.country,
      coordinates: { lat: data.lat, lon: data.lon },
    }));
  }

  /**
   * Sleep utility for retry delays
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Singleton instance
export const openAQService = new OpenAQService();
