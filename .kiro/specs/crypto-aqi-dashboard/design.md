# Design Document

## Overview

The Crypto-AQI Dashboard is a full-stack web application that provides real-time visualization of cryptocurrency prices and air quality data. The system uses a React frontend with Vite for fast development, a Node.js backend with Express for API aggregation, WebSocket connections for real-time updates, and ECharts for high-performance data visualization. The architecture emphasizes speed, scalability, and smooth user experience through efficient caching, optimized rendering, and responsive design patterns.

## Architecture

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   React UI   │  │  WebSocket   │  │   ECharts    │      │
│  │  Components  │  │    Client    │  │   Renderer   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTP/WS
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      Backend (Node.js)                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Express    │  │  WebSocket   │  │    Cache     │      │
│  │   Routes     │  │    Server    │  │   Manager    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTPS
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                     External APIs                            │
│         ┌──────────────┐        ┌──────────────┐            │
│         │  Binance API │        │  OpenAQ API  │            │
│         └──────────────┘        └──────────────┘            │
└─────────────────────────────────────────────────────────────┘
```

### Technology Stack

**Frontend:**
- React 18 with TypeScript for type safety
- Vite for fast development and optimized builds
- ECharts for high-performance charting
- Socket.io-client for WebSocket communication
- Axios for HTTP requests
- TailwindCSS for responsive styling

**Backend:**
- Node.js 18+ with Express framework
- Socket.io for WebSocket server
- Axios for external API calls
- Node-cache for in-memory caching
- Winston for structured logging

**Deployment:**
- Frontend: Vercel (edge network, automatic SSL)
- Backend: Render or Fly.io (auto-scaling, global regions)

## Components and Interfaces

### Frontend Components

#### 1. App Component
- Root component managing global state and routing
- Initializes WebSocket connection
- Manages error boundaries

#### 2. Dashboard Component
- Main container for the dashboard layout
- Coordinates data flow between child components
- Manages selection state (crypto asset, location, time range)

#### 3. DataSelector Component
- Dropdown menus for crypto asset and location selection
- Time range selector (1h, 6h, 12h, 24h)
- Emits selection change events to parent

#### 4. ChartContainer Component
- Dual-chart layout (crypto price + AQI)
- Responsive grid that stacks on mobile
- Manages chart synchronization and zoom

#### 5. CryptoChart Component
- ECharts line chart for cryptocurrency prices
- Real-time updates via WebSocket
- Smooth animations with 60fps target
- Tooltip showing price, timestamp, and percentage change

#### 6. AQIChart Component
- ECharts line chart for AQI values
- Color-coded by AQI severity (green/yellow/orange/red)
- Updates every 60 seconds
- Tooltip showing AQI value, timestamp, and health category

#### 7. CorrelationPanel Component
- Displays correlation coefficient
- Visual indicator (color-coded by strength)
- Recalculates on time range or data changes
- Shows statistical significance

#### 8. ExportButton Component
- Triggers CSV export of current data
- Formats data with headers and metadata
- Initiates browser download

#### 9. ErrorDisplay Component
- Shows user-friendly error messages
- Displays connection status
- Retry button for failed requests

### Backend Components

#### 1. Express Server
- RESTful API endpoints
- CORS configuration for frontend origin
- Request logging middleware
- Error handling middleware

#### 2. WebSocket Server
- Socket.io server for real-time crypto updates
- Broadcasts price updates every 5 seconds
- Manages client connections and rooms

#### 3. Binance Service
- Fetches cryptocurrency prices
- Supports multiple trading pairs (BTC/USDT, ETH/USDT, etc.)
- Implements retry logic with exponential backoff
- Returns normalized price data

#### 4. OpenAQ Service
- Fetches AQI data by location
- Maps city names to coordinates
- Handles multiple pollutant types (PM2.5, PM10, O3)
- Returns normalized AQI data

#### 5. Cache Manager
- In-memory cache with TTL
- Separate TTLs for crypto (5s) and AQI (60s)
- Staleness indicators for expired data
- Cache invalidation on errors

#### 6. Correlation Calculator
- Pearson correlation coefficient calculation
- Handles time series alignment
- Validates data quality before calculation
- Returns coefficient and p-value

### API Interfaces

#### REST Endpoints

**GET /api/crypto/:symbol**
- Fetches current price for specified crypto asset
- Response: `{ symbol: string, price: number, timestamp: number, change24h: number }`

**GET /api/aqi/:location**
- Fetches current AQI for specified location
- Response: `{ location: string, aqi: number, timestamp: number, category: string, pollutant: string }`

**GET /api/history/crypto/:symbol**
- Fetches historical crypto prices
- Query params: `timeRange` (1h, 6h, 12h, 24h)
- Response: `{ symbol: string, data: Array<{timestamp: number, price: number}> }`

**GET /api/history/aqi/:location**
- Fetches historical AQI data
- Query params: `timeRange` (1h, 6h, 12h, 24h)
- Response: `{ location: string, data: Array<{timestamp: number, aqi: number}> }`

**GET /api/correlation**
- Calculates correlation between crypto and AQI
- Query params: `symbol`, `location`, `timeRange`
- Response: `{ coefficient: number, pValue: number, dataPoints: number }`

**GET /api/locations**
- Returns list of supported locations
- Response: `{ locations: Array<{name: string, country: string, coordinates: {lat: number, lon: number}}> }`

**GET /api/cryptos**
- Returns list of supported cryptocurrencies
- Response: `{ cryptos: Array<{symbol: string, name: string, pair: string}> }`

#### WebSocket Events

**Client → Server:**
- `subscribe:crypto` - Subscribe to crypto price updates for specific symbol
- `unsubscribe:crypto` - Unsubscribe from crypto updates
- `ping` - Heartbeat to maintain connection

**Server → Client:**
- `crypto:update` - Real-time crypto price update
  - Payload: `{ symbol: string, price: number, timestamp: number, change: number }`
- `connection:status` - Connection status updates
  - Payload: `{ status: 'connected' | 'disconnected' | 'reconnecting' }`
- `error` - Error notifications
  - Payload: `{ message: string, code: string }`

## Data Models

### CryptoPrice
```typescript
interface CryptoPrice {
  symbol: string;          // e.g., "BTC", "ETH"
  pair: string;            // e.g., "BTCUSDT"
  price: number;           // Current price in USDT
  timestamp: number;       // Unix timestamp in milliseconds
  change24h: number;       // 24-hour percentage change
  volume24h?: number;      // 24-hour trading volume
}
```

### AQIData
```typescript
interface AQIData {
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
```

### TimeSeriesData
```typescript
interface TimeSeriesData {
  timestamp: number;
  value: number;
}

interface CryptoTimeSeries {
  symbol: string;
  data: TimeSeriesData[];
  timeRange: '1h' | '6h' | '12h' | '24h';
}

interface AQITimeSeries {
  location: string;
  data: TimeSeriesData[];
  timeRange: '1h' | '6h' | '12h' | '24h';
}
```

### CorrelationResult
```typescript
interface CorrelationResult {
  coefficient: number;     // Pearson correlation coefficient (-1 to 1)
  pValue: number;         // Statistical significance
  dataPoints: number;     // Number of aligned data points
  timeRange: string;      // Time range analyzed
  cryptoSymbol: string;
  location: string;
  isSignificant: boolean; // p-value < 0.05
}
```

### CacheEntry
```typescript
interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
  isStale: boolean;
}
```

### ExportData
```typescript
interface ExportData {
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
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property 1: Data synchronization in charts
*For any* successfully retrieved crypto and AQI data, both charts should display data with aligned timestamps and synchronized zoom/pan behavior.
**Validates: Requirements 1.3**

### Property 2: Error handling with retry
*For any* API request failure, the system should display an appropriate error message and automatically retry the request after the specified interval (10 seconds for initial load).
**Validates: Requirements 1.4**

### Property 3: Selection updates chart data
*For any* user selection change (crypto asset or location), the corresponding chart should update to display the correct historical data for the newly selected item.
**Validates: Requirements 2.1, 2.2**

### Property 4: Historical data preservation
*For any* selection change, the system should preserve all historical data collected in the previous 24 hours without data loss.
**Validates: Requirements 2.3**

### Property 5: Correlation calculation
*For any* pair of time-aligned crypto and AQI datasets, the system should calculate and display a valid Pearson correlation coefficient between -1 and 1.
**Validates: Requirements 3.1**

### Property 6: Time range recalculation
*For any* time range selection change, the system should recalculate correlation metrics using only data points within the newly selected time window.
**Validates: Requirements 3.4**

### Property 7: Cache TTL enforcement
*For any* API request, if cached data exists and its age is less than the configured TTL (5 seconds for crypto, 60 seconds for AQI), the system should return the cached data without making an external API call.
**Validates: Requirements 4.1, 4.2**

### Property 8: Stale cache fallback
*For any* external API failure, if cached data exists (even if stale), the system should return that cached data with a staleness indicator rather than failing completely.
**Validates: Requirements 4.3**

### Property 9: CSV export completeness
*For any* export operation, the generated CSV file should contain all data points within the selected time range, properly formatted columns (timestamp, crypto price, AQI value), and metadata headers (crypto asset, location, time range).
**Validates: Requirements 6.1, 6.2, 6.4**

### Property 10: API error messaging
*For any* external API error (Binance or OpenAQ), the system should display a user-friendly error message that clearly indicates which data source is unavailable.
**Validates: Requirements 7.1, 7.2**

### Property 11: WebSocket reconnection
*For any* WebSocket disconnection event, the system should attempt reconnection at 5-second intervals and display the current connection status to the user.
**Validates: Requirements 7.3**

### Property 12: Network recovery
*For any* network connectivity restoration after a failure, the system should automatically resume data fetching without requiring user intervention or page reload.
**Validates: Requirements 7.4**

### Property 13: Error logging
*For any* error that occurs in the API Layer, the system should create a log entry containing the error message, timestamp, request details, and stack trace.
**Validates: Requirements 7.5**

### Property 14: Mobile feature parity
*For any* core functionality (data selection, chart viewing, export), the feature should work correctly on mobile viewports (width < 768px) with the same behavior as desktop.
**Validates: Requirements 8.4**

## Error Handling

### Frontend Error Handling

**Network Errors:**
- Display toast notifications for transient network failures
- Show connection status indicator in header
- Implement exponential backoff for retries (5s, 10s, 20s, max 60s)
- Provide manual retry button after 3 failed attempts

**API Errors:**
- Parse error responses and display specific messages
- Differentiate between client errors (4xx) and server errors (5xx)
- Show fallback UI with last known good data when available
- Log errors to console in development mode

**WebSocket Errors:**
- Detect disconnections and show status indicator
- Automatically attempt reconnection
- Fall back to polling if WebSocket fails repeatedly
- Notify user if real-time updates are unavailable

**Chart Rendering Errors:**
- Catch rendering exceptions in error boundaries
- Display placeholder with error message
- Provide option to reload chart component
- Log rendering errors for debugging

**Data Validation Errors:**
- Validate API responses against expected schema
- Reject malformed data and log validation errors
- Use default/fallback values for missing optional fields
- Display warning if data quality is questionable

### Backend Error Handling

**External API Errors:**
- Implement circuit breaker pattern (open after 5 consecutive failures)
- Return cached data when circuit is open
- Gradually close circuit with test requests
- Log all external API failures with request/response details

**Timeout Handling:**
- Set aggressive timeouts (3s for Binance, 5s for OpenAQ)
- Cancel requests that exceed timeout
- Return cached data on timeout
- Track timeout rates for monitoring

**Rate Limiting:**
- Implement request queuing to respect API rate limits
- Return 429 status with Retry-After header if overwhelmed
- Use cache aggressively to reduce external API calls
- Monitor rate limit headers from external APIs

**Data Processing Errors:**
- Validate data before caching
- Handle missing or null values gracefully
- Log data anomalies (e.g., negative prices, invalid AQI)
- Return partial results if some data is unavailable

**Server Errors:**
- Catch all unhandled exceptions
- Return 500 status with generic error message (hide internals)
- Log full error details server-side
- Implement health check endpoint for monitoring

## Testing Strategy

### Unit Testing

**Frontend Unit Tests (Vitest + React Testing Library):**
- Component rendering with various props
- User interaction handlers (clicks, selections)
- State management logic
- Data transformation functions
- Error boundary behavior
- CSV export formatting
- Correlation calculation accuracy

**Backend Unit Tests (Jest):**
- API endpoint responses
- Cache manager operations
- Data normalization functions
- Error handling middleware
- WebSocket event handlers
- External API service mocks

**Key Unit Test Examples:**
- Test that DataSelector emits correct events on selection change
- Test that CorrelationPanel displays correct color for different coefficient values
- Test that Cache Manager respects TTL values
- Test that CSV export includes all required columns and metadata
- Test that error messages are user-friendly and specific

### Property-Based Testing

**Property-Based Testing Library:** fast-check (JavaScript/TypeScript)

**Configuration:**
- Minimum 100 iterations per property test
- Use seed for reproducible failures
- Generate realistic data within valid ranges
- Test edge cases (empty arrays, boundary values, extreme numbers)

**Property Test Requirements:**
- Each property-based test MUST run at least 100 iterations
- Each test MUST include a comment tag: `// Feature: crypto-aqi-dashboard, Property X: [property description]`
- Each correctness property MUST be implemented by a SINGLE property-based test
- Tests should generate random but valid inputs (crypto symbols, locations, timestamps, prices, AQI values)

**Key Property Tests:**
- Property 1: Generate random valid API responses and verify charts display synchronized data
- Property 3: Generate random selection changes and verify correct data is fetched and displayed
- Property 4: Generate random selection sequences and verify no historical data is lost
- Property 5: Generate random time series pairs and verify correlation coefficient is valid (-1 to 1)
- Property 7: Generate random request sequences with varying timestamps and verify cache behavior
- Property 9: Generate random dashboard states and verify CSV exports are complete and well-formed
- Property 10: Generate random API error responses and verify appropriate error messages are shown
- Property 13: Generate random error scenarios and verify all errors are logged with required details

### Integration Testing

**Frontend Integration Tests:**
- Full user flow: load dashboard → select crypto → select location → view correlation → export data
- WebSocket connection lifecycle: connect → receive updates → disconnect → reconnect
- Error recovery flow: API failure → error display → retry → success
- Mobile responsive behavior: resize viewport → verify layout changes

**Backend Integration Tests:**
- External API integration: call Binance/OpenAQ APIs with real requests (in test environment)
- Cache integration: verify cache hits/misses across multiple requests
- WebSocket broadcast: connect multiple clients → verify all receive updates
- Error propagation: external API failure → cache fallback → client notification

**End-to-End Tests (Playwright):**
- Complete user journey from landing to data export
- Real-time updates visible in UI
- Error states and recovery
- Mobile device simulation

### Performance Testing

**Load Testing:**
- Simulate 50+ concurrent users
- Verify response times stay under 200ms for cached requests
- Verify WebSocket can handle 100+ concurrent connections
- Test with 1000+ data points in charts

**Rendering Performance:**
- Measure chart rendering time with varying data sizes
- Verify 60fps during animations (using Chrome DevTools)
- Test memory usage over extended periods
- Profile React component re-renders

### Test Coverage Goals

- Unit test coverage: >80% for business logic
- Property test coverage: All 14 correctness properties implemented
- Integration test coverage: All critical user flows
- E2E test coverage: Happy path + major error scenarios

## Deployment Strategy

### Frontend Deployment (Vercel)

**Build Configuration:**
- Vite production build with minification
- Environment variables for API endpoint
- Source maps for error tracking
- Asset optimization (images, fonts)

**Deployment Process:**
- Automatic deployment on git push to main branch
- Preview deployments for pull requests
- Rollback capability to previous versions
- Custom domain with automatic SSL

**Environment Variables:**
- `VITE_API_URL`: Backend API endpoint
- `VITE_WS_URL`: WebSocket server endpoint
- `VITE_ENV`: Environment name (production/staging)

### Backend Deployment (Render/Fly.io)

**Build Configuration:**
- Node.js 18+ runtime
- npm install with production dependencies only
- Health check endpoint: `/health`
- Graceful shutdown handling

**Deployment Process:**
- Docker container build
- Zero-downtime deployment with health checks
- Auto-scaling based on CPU/memory usage
- Automatic SSL certificate management

**Environment Variables:**
- `NODE_ENV`: production
- `PORT`: Server port (default 3000)
- `CORS_ORIGIN`: Frontend URL for CORS
- `CACHE_TTL_CRYPTO`: Cache TTL for crypto data (default 5000ms)
- `CACHE_TTL_AQI`: Cache TTL for AQI data (default 60000ms)
- `LOG_LEVEL`: Logging level (info/debug/error)

### Monitoring and Observability

**Frontend Monitoring:**
- Error tracking with Sentry or similar
- Performance monitoring (Core Web Vitals)
- User analytics (page views, interactions)
- WebSocket connection metrics

**Backend Monitoring:**
- Application logs with Winston
- API response time metrics
- External API success/failure rates
- Cache hit/miss ratios
- WebSocket connection count
- Memory and CPU usage

**Alerts:**
- External API failure rate > 10%
- Response time > 1 second
- Error rate > 5%
- WebSocket disconnection rate > 20%

## Security Considerations

**API Security:**
- CORS configuration to allow only frontend origin
- Rate limiting to prevent abuse (100 requests/minute per IP)
- Input validation on all endpoints
- No authentication required (public data only)

**Data Privacy:**
- No user data collection or storage
- No cookies or tracking beyond analytics
- All data is public (crypto prices, AQI)
- HTTPS enforced for all connections

**Dependency Security:**
- Regular dependency updates
- Automated vulnerability scanning
- Use of well-maintained libraries only
- Minimal dependency footprint

## Future Enhancements

**Potential Features:**
- Additional data sources (weather, stock prices, social sentiment)
- Historical data storage for long-term analysis
- User accounts for saving preferences
- Custom alerts based on correlation thresholds
- Machine learning predictions
- More sophisticated statistical analysis
- Comparison of multiple crypto/location pairs
- Data visualization improvements (heatmaps, scatter plots)
