import { Router, Request, Response } from 'express';
import { binanceService } from '../services/BinanceService';
import { openAQService } from '../services/OpenAQService';
import { cacheManager } from '../utils/CacheManager';
import { correlationCalculator } from '../utils/CorrelationCalculator';
import { TimeSeriesData, isTimeRange } from '../types';

const router = Router();

// Cache TTLs
const CRYPTO_CACHE_TTL = parseInt(process.env.CACHE_TTL_CRYPTO || '5000'); // 5 seconds
const AQI_CACHE_TTL = parseInt(process.env.CACHE_TTL_AQI || '60000'); // 60 seconds

// In-memory storage for historical data
const cryptoHistory: Map<string, TimeSeriesData[]> = new Map();
const aqiHistory: Map<string, TimeSeriesData[]> = new Map();

/**
 * GET /api/crypto/:symbol
 * Fetch current price for specified crypto asset
 */
router.get('/crypto/:symbol', async (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;
    const cacheKey = `crypto:${symbol}`;

    // Check cache
    const cached = cacheManager.get(cacheKey);
    if (cached && !cached.isStale) {
      return res.json(cached.data);
    }

    // Fetch from API
    const data = await binanceService.fetchPrice(symbol);
    
    // Cache the result
    cacheManager.set(cacheKey, data, CRYPTO_CACHE_TTL);
    
    // Store in history
    const history = cryptoHistory.get(symbol) || [];
    history.push({ timestamp: data.timestamp, value: data.price });
    
    // Keep only last 24 hours
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
    const filtered = history.filter(h => h.timestamp > oneDayAgo);
    cryptoHistory.set(symbol, filtered);

    res.json(data);
  } catch (error) {
    const err = error instanceof Error ? error : new Error('Unknown error');
    const { logError } = await import('../utils/logger');
    logError('Error fetching crypto price', err, {
      method: req.method,
      path: req.path,
      params: req.params,
    });
    res.status(500).json({
      error: 'Failed to fetch cryptocurrency data',
      message: err.message,
    });
  }
});

/**
 * GET /api/aqi/:location
 * Fetch current AQI for specified location
 */
router.get('/aqi/:location', async (req: Request, res: Response) => {
  try {
    const { location } = req.params;
    const cacheKey = `aqi:${location}`;

    // Check cache
    const cached = cacheManager.get(cacheKey);
    if (cached && !cached.isStale) {
      return res.json(cached.data);
    }

    // Fetch from API
    const data = await openAQService.fetchAQI(location);
    
    // Cache the result
    cacheManager.set(cacheKey, data, AQI_CACHE_TTL);
    
    // Store in history
    const history = aqiHistory.get(location) || [];
    history.push({ timestamp: data.timestamp, value: data.aqi });
    
    // Keep only last 24 hours
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
    const filtered = history.filter(h => h.timestamp > oneDayAgo);
    aqiHistory.set(location, filtered);

    res.json(data);
  } catch (error) {
    const err = error instanceof Error ? error : new Error('Unknown error');
    const { logError } = await import('../utils/logger');
    logError('Error fetching AQI data', err, {
      method: req.method,
      path: req.path,
      params: req.params,
    });
    res.status(500).json({
      error: 'Failed to fetch air quality data',
      message: err.message,
    });
  }
});

/**
 * GET /api/history/crypto/:symbol
 * Fetch historical crypto prices
 */
router.get('/history/crypto/:symbol', (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;
    const { timeRange } = req.query;

    if (!isTimeRange(timeRange)) {
      return res.status(400).json({
        error: 'Invalid time range',
        message: 'Time range must be one of: 1h, 6h, 12h, 24h',
      });
    }

    const history = cryptoHistory.get(symbol) || [];
    const filtered = filterByTimeRange(history, timeRange);

    res.json({
      symbol,
      data: filtered,
      timeRange,
    });
  } catch (error) {
    console.error('Error fetching crypto history:', error);
    res.status(500).json({
      error: 'Failed to fetch historical data',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/history/aqi/:location
 * Fetch historical AQI data
 */
router.get('/history/aqi/:location', (req: Request, res: Response) => {
  try {
    const { location } = req.params;
    const { timeRange } = req.query;

    if (!isTimeRange(timeRange)) {
      return res.status(400).json({
        error: 'Invalid time range',
        message: 'Time range must be one of: 1h, 6h, 12h, 24h',
      });
    }

    const history = aqiHistory.get(location) || [];
    const filtered = filterByTimeRange(history, timeRange);

    res.json({
      location,
      data: filtered,
      timeRange,
    });
  } catch (error) {
    console.error('Error fetching AQI history:', error);
    res.status(500).json({
      error: 'Failed to fetch historical data',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/correlation
 * Calculate correlation between crypto and AQI
 */
router.get('/correlation', (req: Request, res: Response) => {
  try {
    const { symbol, location, timeRange } = req.query;

    if (!symbol || typeof symbol !== 'string') {
      return res.status(400).json({ error: 'Symbol parameter is required' });
    }

    if (!location || typeof location !== 'string') {
      return res.status(400).json({ error: 'Location parameter is required' });
    }

    if (!isTimeRange(timeRange)) {
      return res.status(400).json({
        error: 'Invalid time range',
        message: 'Time range must be one of: 1h, 6h, 12h, 24h',
      });
    }

    const cryptoData = cryptoHistory.get(symbol) || [];
    const aqiData = aqiHistory.get(location) || [];

    const filteredCrypto = filterByTimeRange(cryptoData, timeRange);
    const filteredAqi = filterByTimeRange(aqiData, timeRange);

    if (filteredCrypto.length === 0 || filteredAqi.length === 0) {
      return res.status(400).json({
        error: 'Insufficient data',
        message: 'Not enough historical data to calculate correlation',
      });
    }

    const result = correlationCalculator.calculatePearson(
      filteredCrypto,
      filteredAqi,
      symbol,
      location,
      timeRange
    );

    res.json(result);
  } catch (error) {
    console.error('Error calculating correlation:', error);
    res.status(500).json({
      error: 'Failed to calculate correlation',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/locations
 * Get list of supported locations
 */
router.get('/locations', (req: Request, res: Response) => {
  try {
    const locations = openAQService.getSupportedLocations();
    res.json({ locations });
  } catch (error) {
    console.error('Error fetching locations:', error);
    res.status(500).json({
      error: 'Failed to fetch locations',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/cryptos
 * Get list of supported cryptocurrencies
 */
router.get('/cryptos', (req: Request, res: Response) => {
  try {
    const cryptos = binanceService.getSupportedCryptos();
    res.json({ cryptos });
  } catch (error) {
    console.error('Error fetching cryptos:', error);
    res.status(500).json({
      error: 'Failed to fetch cryptocurrencies',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Helper function to filter time series data by time range
 */
function filterByTimeRange(data: TimeSeriesData[], timeRange: string): TimeSeriesData[] {
  const now = Date.now();
  let cutoff: number;

  switch (timeRange) {
    case '1h':
      cutoff = now - 60 * 60 * 1000;
      break;
    case '6h':
      cutoff = now - 6 * 60 * 60 * 1000;
      break;
    case '12h':
      cutoff = now - 12 * 60 * 60 * 1000;
      break;
    case '24h':
      cutoff = now - 24 * 60 * 60 * 1000;
      break;
    default:
      cutoff = now - 24 * 60 * 60 * 1000;
  }

  return data.filter(d => d.timestamp >= cutoff);
}

export { router as apiRouter };
