import axios, { type AxiosInstance, AxiosError } from 'axios';
import type {
  CryptoPrice,
  AQIData,
  CryptoTimeSeries,
  AQITimeSeries,
  CorrelationResult,
  CryptoOption,
  LocationOption,
  TimeRange,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export class ApiClient {
  private client: AxiosInstance;
  private retryDelay = 1000; // 1 second
  private maxRetries = 3;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
    });

    this.setupInterceptors();
  }

  /**
   * Set up request/response interceptors
   */
  private setupInterceptors(): void {
    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => {
        console.log(`API Response: ${response.status} ${response.config.url}`);
        return response;
      },
      async (error: AxiosError) => {
        console.error(`API Error: ${error.message}`);
        
        // Retry logic for network errors or 5xx errors
        if (this.shouldRetry(error)) {
          return this.retryRequest(error);
        }
        
        return Promise.reject(error);
      }
    );
  }

  /**
   * Determine if request should be retried
   */
  private shouldRetry(error: AxiosError): boolean {
    if (!error.config) return false;
    
    // Retry on network errors
    if (!error.response) return true;
    
    // Retry on 5xx server errors
    if (error.response.status >= 500) return true;
    
    return false;
  }

  /**
   * Retry failed request with exponential backoff
   */
  private async retryRequest(error: AxiosError): Promise<any> {
    const config = error.config;
    if (!config) return Promise.reject(error);

    // Track retry count
    const retryCount = (config as any).__retryCount || 0;
    
    if (retryCount >= this.maxRetries) {
      return Promise.reject(error);
    }

    (config as any).__retryCount = retryCount + 1;

    // Wait before retrying (exponential backoff)
    const delay = this.retryDelay * Math.pow(2, retryCount);
    await this.sleep(delay);

    console.log(`Retrying request (attempt ${retryCount + 1}/${this.maxRetries})`);
    return this.client.request(config);
  }

  /**
   * Fetch current crypto price
   */
  async fetchCryptoPrice(symbol: string): Promise<CryptoPrice> {
    const response = await this.client.get<CryptoPrice>(`/crypto/${symbol}`);
    return response.data;
  }

  /**
   * Fetch current AQI data
   */
  async fetchAQI(location: string): Promise<AQIData> {
    const response = await this.client.get<AQIData>(`/aqi/${encodeURIComponent(location)}`);
    return response.data;
  }

  /**
   * Fetch historical crypto prices
   */
  async fetchCryptoHistory(symbol: string, timeRange: TimeRange): Promise<CryptoTimeSeries> {
    const response = await this.client.get<CryptoTimeSeries>(`/history/crypto/${symbol}`, {
      params: { timeRange },
    });
    return response.data;
  }

  /**
   * Fetch historical AQI data
   */
  async fetchAQIHistory(location: string, timeRange: TimeRange): Promise<AQITimeSeries> {
    const response = await this.client.get<AQITimeSeries>(`/history/aqi/${encodeURIComponent(location)}`, {
      params: { timeRange },
    });
    return response.data;
  }

  /**
   * Calculate correlation
   */
  async fetchCorrelation(
    symbol: string,
    location: string,
    timeRange: TimeRange
  ): Promise<CorrelationResult> {
    const response = await this.client.get<CorrelationResult>('/correlation', {
      params: { symbol, location, timeRange },
    });
    return response.data;
  }

  /**
   * Fetch supported locations
   */
  async fetchLocations(): Promise<LocationOption[]> {
    const response = await this.client.get<{ locations: LocationOption[] }>('/locations');
    return response.data.locations;
  }

  /**
   * Fetch supported cryptocurrencies
   */
  async fetchCryptos(): Promise<CryptoOption[]> {
    const response = await this.client.get<{ cryptos: CryptoOption[] }>('/cryptos');
    return response.data.cryptos;
  }

  /**
   * Sleep utility for retry delays
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Singleton instance
export const apiClient = new ApiClient();
