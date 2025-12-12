export interface CryptoPrice {
  symbol: string;          // e.g., "BTC", "ETH"
  pair: string;            // e.g., "BTCUSDT"
  price: number;           // Current price in USDT
  timestamp: number;       // Unix timestamp in milliseconds
  change24h: number;       // 24-hour percentage change
  volume24h?: number;      // 24-hour trading volume
}

export interface AQIData {
  location: string;        // City name
  country: string;         // Country code
  coordinates: {
    lat: number;
    lon: number;
  };
  aqi: number;            // Air Quality Index value
  category: string;       // "Good" | "Moderate" | "Unhealthy" | "Hazardous"
  pollutant: string;      // Primary pollutant (e.g., "PM2.5")
  timestamp: number;      // Unix timestamp in milliseconds
  measurements: {
    pm25?: number;
    pm10?: number;
    o3?: number;
    no2?: number;
  };
}

export interface TimeSeriesData {
  timestamp: number;
  value: number;
}

export interface CryptoTimeSeries {
  symbol: string;
  data: TimeSeriesData[];
  timeRange: '1h' | '6h' | '12h' | '24h';
}

export interface AQITimeSeries {
  location: string;
  data: TimeSeriesData[];
  timeRange: '1h' | '6h' | '12h' | '24h';
}

export interface CorrelationResult {
  coefficient: number;     // Pearson correlation coefficient (-1 to 1)
  pValue: number;         // Statistical significance
  dataPoints: number;     // Number of aligned data points
  timeRange: string;      // Time range analyzed
  cryptoSymbol: string;
  location: string;
  isSignificant: boolean; // p-value < 0.05
}

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
  isStale: boolean;
}

export interface ExportData {
  metadata: {
    cryptoSymbol: string;
    location: string;
    timeRange: string;
    exportTimestamp: number;
    correlation: number;
  };
  rows: Array<{
    timestamp: number;
    datetime: string;
    cryptoPrice: number;
    aqi: number;
  }>;
}

export type TimeRange = '1h' | '6h' | '12h' | '24h';
export type AQICategory = 'Good' | 'Moderate' | 'Unhealthy' | 'Hazardous';

// Type guards for runtime validation
export function isCryptoPrice(obj: any): obj is CryptoPrice {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    typeof obj.symbol === 'string' &&
    typeof obj.pair === 'string' &&
    typeof obj.price === 'number' &&
    typeof obj.timestamp === 'number' &&
    typeof obj.change24h === 'number'
  );
}

export function isAQIData(obj: any): obj is AQIData {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    typeof obj.location === 'string' &&
    typeof obj.country === 'string' &&
    typeof obj.coordinates === 'object' &&
    typeof obj.coordinates.lat === 'number' &&
    typeof obj.coordinates.lon === 'number' &&
    typeof obj.aqi === 'number' &&
    typeof obj.category === 'string' &&
    typeof obj.pollutant === 'string' &&
    typeof obj.timestamp === 'number' &&
    typeof obj.measurements === 'object'
  );
}

export function isTimeSeriesData(obj: any): obj is TimeSeriesData {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    typeof obj.timestamp === 'number' &&
    typeof obj.value === 'number'
  );
}

export function isTimeRange(value: any): value is TimeRange {
  return ['1h', '6h', '12h', '24h'].includes(value);
}
