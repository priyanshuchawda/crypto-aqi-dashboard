import axios, { AxiosError } from 'axios';
import { CryptoPrice } from '../types';

const BINANCE_API_BASE = 'https://api.binance.com/api/v3';
const TIMEOUT = 3000; // 3 seconds

// Supported trading pairs
const TRADING_PAIRS: Record<string, string> = {
  BTC: 'BTCUSDT',
  ETH: 'ETHUSDT',
  BNB: 'BNBUSDT',
  ADA: 'ADAUSDT',
  SOL: 'SOLUSDT',
};

interface BinanceTickerResponse {
  symbol: string;
  price: string;
  priceChangePercent: string;
  volume: string;
}

export class BinanceService {
  /**
   * Fetch current price for a cryptocurrency
   */
  async fetchPrice(symbol: string): Promise<CryptoPrice> {
    const pair = TRADING_PAIRS[symbol.toUpperCase()];
    
    if (!pair) {
      throw new Error(`Unsupported cryptocurrency symbol: ${symbol}`);
    }

    try {
      const data = await this.fetchWithRetry(pair);
      return this.normalizeResponse(symbol, pair, data);
    } catch (error) {
      if (error instanceof AxiosError) {
        throw new Error(`Binance API error: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * Fetch data with retry logic and exponential backoff
   */
  private async fetchWithRetry(
    pair: string,
    maxRetries: number = 3,
    baseDelay: number = 1000
  ): Promise<BinanceTickerResponse> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const response = await axios.get<BinanceTickerResponse>(
          `${BINANCE_API_BASE}/ticker/24hr`,
          {
            params: { symbol: pair },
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

        // Wait before retrying (exponential backoff)
        if (attempt < maxRetries - 1) {
          const delay = baseDelay * Math.pow(2, attempt);
          await this.sleep(delay);
        }
      }
    }

    throw lastError || new Error('Failed to fetch from Binance API');
  }

  /**
   * Normalize Binance API response to CryptoPrice interface
   */
  private normalizeResponse(
    symbol: string,
    pair: string,
    data: BinanceTickerResponse
  ): CryptoPrice {
    return {
      symbol: symbol.toUpperCase(),
      pair,
      price: parseFloat(data.price),
      timestamp: Date.now(),
      change24h: parseFloat(data.priceChangePercent),
      volume24h: parseFloat(data.volume),
    };
  }

  /**
   * Get list of supported cryptocurrencies
   */
  getSupportedCryptos(): Array<{ symbol: string; name: string; pair: string }> {
    return [
      { symbol: 'BTC', name: 'Bitcoin', pair: 'BTCUSDT' },
      { symbol: 'ETH', name: 'Ethereum', pair: 'ETHUSDT' },
      { symbol: 'BNB', name: 'Binance Coin', pair: 'BNBUSDT' },
      { symbol: 'ADA', name: 'Cardano', pair: 'ADAUSDT' },
      { symbol: 'SOL', name: 'Solana', pair: 'SOLUSDT' },
    ];
  }

  /**
   * Sleep utility for retry delays
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Singleton instance
export const binanceService = new BinanceService();
