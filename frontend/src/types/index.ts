// Data models (copied from backend)
export interface CryptoPrice {
  symbol: string;
  pair: string;
  price: number;
  timestamp: number;
  change24h: number;
  volume24h?: number;
}

export interface AQIData {
  location: string;
  country: string;
  coordinates: {
    lat: number;
    lon: number;
  };
  aqi: number;
  category: string;
  pollutant: string;
  timestamp: number;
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
  timeRange: TimeRange;
}

export interface AQITimeSeries {
  location: string;
  data: TimeSeriesData[];
  timeRange: TimeRange;
}

export interface CorrelationResult {
  coefficient: number;
  pValue: number;
  dataPoints: number;
  timeRange: string;
  cryptoSymbol: string;
  location: string;
  isSignificant: boolean;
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

// Frontend-specific types

export interface CryptoOption {
  symbol: string;
  name: string;
  pair: string;
}

export interface LocationOption {
  name: string;
  country: string;
  coordinates: {
    lat: number;
    lon: number;
  };
}

export interface ConnectionStatus {
  status: 'connected' | 'disconnected' | 'reconnecting';
}

export interface ErrorState {
  message: string;
  code?: string;
  type: 'network' | 'api' | 'websocket' | 'general';
}

// Component prop types

export interface DataSelectorProps {
  selectedCrypto: string;
  selectedLocation: string;
  selectedTimeRange: TimeRange;
  cryptoOptions: CryptoOption[];
  locationOptions: LocationOption[];
  onCryptoChange: (symbol: string) => void;
  onLocationChange: (location: string) => void;
  onTimeRangeChange: (timeRange: TimeRange) => void;
}

export interface ChartData {
  timestamps: number[];
  values: number[];
}

export interface CryptoChartProps {
  data: ChartData;
  symbol: string;
  loading?: boolean;
}

export interface AQIChartProps {
  data: ChartData;
  location: string;
  loading?: boolean;
}

export interface ChartContainerProps {
  cryptoData: ChartData;
  aqiData: ChartData;
  cryptoSymbol: string;
  location: string;
  loading?: boolean;
}

export interface CorrelationPanelProps {
  correlation: CorrelationResult | null;
  loading?: boolean;
}

export interface ExportButtonProps {
  cryptoData: TimeSeriesData[];
  aqiData: TimeSeriesData[];
  cryptoSymbol: string;
  location: string;
  timeRange: TimeRange;
  correlation: number;
}

export interface ErrorDisplayProps {
  error: ErrorState | null;
  onRetry?: () => void;
  onDismiss?: () => void;
}

// Chart configuration types

export interface EChartsOption {
  title?: any;
  tooltip?: any;
  legend?: any;
  xAxis?: any;
  yAxis?: any;
  series?: any[];
  grid?: any;
  dataZoom?: any[];
}
