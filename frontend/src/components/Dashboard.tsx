import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { apiClient } from '../services/ApiClient';
import { wsClient } from '../services/WebSocketClient';
import { DataSelector } from './DataSelector';
import { ChartContainer } from './ChartContainer';
import { CorrelationPanel } from './CorrelationPanel';
import { ExportButton } from './ExportButton';
import { ErrorDisplay } from './ErrorDisplay';
import type {
  TimeRange,
  CryptoOption,
  LocationOption,
  TimeSeriesData,
  CorrelationResult,
  ErrorState,
  ChartData,
} from '../types/index';

export function Dashboard() {
  // Selection state
  const [selectedCrypto, setSelectedCrypto] = useState<string>('BTC');
  const [selectedLocation, setSelectedLocation] = useState<string>('New York');
  const [selectedTimeRange, setSelectedTimeRange] = useState<TimeRange>('24h');

  // Options
  const [cryptoOptions, setCryptoOptions] = useState<CryptoOption[]>([]);
  const [locationOptions, setLocationOptions] = useState<LocationOption[]>([]);

  // Data state
  const [cryptoData, setCryptoData] = useState<TimeSeriesData[]>([]);
  const [aqiData, setAqiData] = useState<TimeSeriesData[]>([]);
  const [correlation, setCorrelation] = useState<CorrelationResult | null>(null);

  // UI state
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<ErrorState | null>(null);
  
  const { connectionStatus } = useApp();

  // Load options on mount
  useEffect(() => {
    loadOptions();
  }, []);

  // Load initial data
  useEffect(() => {
    if (cryptoOptions.length > 0 && locationOptions.length > 0) {
      loadData();
    }
  }, [selectedCrypto, selectedLocation, selectedTimeRange, cryptoOptions, locationOptions]);

  // Subscribe to WebSocket updates
  useEffect(() => {
    wsClient.onCryptoUpdate((update) => {
      if (update.symbol === selectedCrypto) {
        setCryptoData((prev) => [
          ...prev,
          { timestamp: update.timestamp, value: update.price },
        ]);
      }
    });

    wsClient.onError((wsError) => {
      setError({
        message: wsError.message,
        code: wsError.code,
        type: 'websocket',
      });
    });

    if (connectionStatus.status === 'connected') {
      wsClient.subscribeToCrypto(selectedCrypto);
    }

    return () => {
      wsClient.unsubscribeFromCrypto(selectedCrypto);
    };
  }, [selectedCrypto, connectionStatus.status]);

  const loadOptions = async () => {
    try {
      const [cryptos, locations] = await Promise.all([
        apiClient.fetchCryptos(),
        apiClient.fetchLocations(),
      ]);
      setCryptoOptions(cryptos);
      setLocationOptions(locations);
    } catch (err) {
      setError({
        message: 'Failed to load options',
        type: 'api',
      });
    }
  };

  const loadData = async () => {
    setLoading(true);
    setError(null);

    try {
      // Fetch historical data
      const [cryptoHistory, aqiHistory] = await Promise.all([
        apiClient.fetchCryptoHistory(selectedCrypto, selectedTimeRange),
        apiClient.fetchAQIHistory(selectedLocation, selectedTimeRange),
      ]);

      setCryptoData(cryptoHistory.data);
      setAqiData(aqiHistory.data);

      // Calculate correlation if we have enough data
      if (cryptoHistory.data.length > 0 && aqiHistory.data.length > 0) {
        try {
          const correlationResult = await apiClient.fetchCorrelation(
            selectedCrypto,
            selectedLocation,
            selectedTimeRange
          );
          setCorrelation(correlationResult);
        } catch (err) {
          console.warn('Could not calculate correlation:', err);
          setCorrelation(null);
        }
      }
    } catch (err) {
      setError({
        message: err instanceof Error ? err.message : 'Failed to load data',
        type: 'api',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    setError(null);
    loadData();
  };

  // Convert time series data to chart format
  const cryptoChartData: ChartData = {
    timestamps: cryptoData.map((d) => d.timestamp),
    values: cryptoData.map((d) => d.value),
  };

  const aqiChartData: ChartData = {
    timestamps: aqiData.map((d) => d.timestamp),
    values: aqiData.map((d) => d.value),
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <header className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Crypto-AQI Dashboard</h1>
        <p className="text-gray-400">
          Explore correlations between cryptocurrency prices and air quality
        </p>
      </header>

      {/* Data Selector */}
      <DataSelector
        selectedCrypto={selectedCrypto}
        selectedLocation={selectedLocation}
        selectedTimeRange={selectedTimeRange}
        cryptoOptions={cryptoOptions}
        locationOptions={locationOptions}
        onCryptoChange={setSelectedCrypto}
        onLocationChange={setSelectedLocation}
        onTimeRangeChange={setSelectedTimeRange}
      />

      {/* Error Display */}
      {error && (
        <ErrorDisplay
          error={error}
          onRetry={handleRetry}
          onDismiss={() => setError(null)}
        />
      )}

      {/* Charts */}
      <ChartContainer
        cryptoData={cryptoChartData}
        aqiData={aqiChartData}
        cryptoSymbol={selectedCrypto}
        location={selectedLocation}
        loading={loading}
      />

      {/* Correlation Panel */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
        <CorrelationPanel correlation={correlation} loading={loading} />
        
        <div className="flex items-center justify-end">
          <ExportButton
            cryptoData={cryptoData}
            aqiData={aqiData}
            cryptoSymbol={selectedCrypto}
            location={selectedLocation}
            timeRange={selectedTimeRange}
            correlation={correlation?.coefficient || 0}
          />
        </div>
      </div>
    </div>
  );
}
