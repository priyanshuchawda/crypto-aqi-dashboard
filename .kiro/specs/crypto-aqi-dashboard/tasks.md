# Implementation Plan

- [x] 1. Initialize project structure and dependencies
  - Create frontend project with Vite + React + TypeScript
  - Create backend project with Node.js + Express + TypeScript
  - Install core dependencies: ECharts, Socket.io, Axios, TailwindCSS, fast-check, Vitest, Jest
  - Set up TypeScript configurations for both projects
  - Create directory structure: components, services, utils, types
  - _Requirements: All_

- [x] 2. Implement backend data models and types
  - Define TypeScript interfaces for CryptoPrice, AQIData, TimeSeriesData, CorrelationResult, CacheEntry, ExportData
  - Create type guards for runtime validation
  - _Requirements: 1.1, 1.2, 2.1, 2.2, 3.1, 6.1_

- [x] 3. Implement Cache Manager
  - Create CacheManager class with get/set/has methods
  - Implement TTL-based expiration logic
  - Add staleness indicator for expired entries
  - Support separate TTLs for different data types
  - _Requirements: 4.1, 4.2, 4.3_

- [x] 3.1 Write property test for cache TTL enforcement
  - **Property 7: Cache TTL enforcement**
  - **Validates: Requirements 4.1, 4.2**

- [x] 3.2 Write property test for stale cache fallback
  - **Property 8: Stale cache fallback**
  - **Validates: Requirements 4.3**

- [x] 4. Implement Binance API service
  - Create BinanceService class with fetchPrice method
  - Support multiple trading pairs (BTC/USDT, ETH/USDT, BNB/USDT, ADA/USDT, SOL/USDT)
  - Implement timeout handling (3 seconds)
  - Normalize response data to CryptoPrice interface
  - Add retry logic with exponential backoff
  - _Requirements: 1.1, 2.4, 4.5_

- [x] 5. Implement OpenAQ API service
  - Create OpenAQService class with fetchAQI method
  - Map city names to coordinates for supported locations
  - Implement timeout handling (5 seconds)
  - Normalize response data to AQIData interface
  - Handle multiple pollutant types and calculate AQI
  - _Requirements: 1.2, 2.5, 4.5_

- [x] 6. Implement correlation calculator
  - Create CorrelationCalculator utility with calculatePearson method
  - Align time series data by timestamp
  - Calculate Pearson correlation coefficient
  - Calculate p-value for statistical significance
  - Validate data quality before calculation
  - _Requirements: 3.1, 3.4_

- [x] 6.1 Write property test for correlation calculation
  - **Property 5: Correlation calculation**
  - **Validates: Requirements 3.1**

- [x] 7. Implement Express REST API endpoints
  - Create GET /api/crypto/:symbol endpoint with cache integration
  - Create GET /api/aqi/:location endpoint with cache integration
  - Create GET /api/history/crypto/:symbol endpoint with timeRange query param
  - Create GET /api/history/aqi/:location endpoint with timeRange query param
  - Create GET /api/correlation endpoint with symbol, location, timeRange params
  - Create GET /api/locations endpoint returning supported cities
  - Create GET /api/cryptos endpoint returning supported cryptocurrencies
  - Add CORS middleware for frontend origin
  - Add error handling middleware
  - _Requirements: 1.1, 1.2, 2.1, 2.2, 2.4, 2.5, 3.1, 3.3_

- [x] 7.1 Write property test for API error messaging
  - **Property 10: API error messaging**
  - **Validates: Requirements 7.1, 7.2**

- [x] 7.2 Write property test for error logging
  - **Property 13: Error logging**
  - **Validates: Requirements 7.5**

- [x] 8. Implement WebSocket server
  - Create Socket.io server instance
  - Implement subscribe:crypto event handler
  - Implement unsubscribe:crypto event handler
  - Create background job to fetch crypto prices every 5 seconds
  - Broadcast crypto:update events to subscribed clients
  - Emit connection:status events on connect/disconnect
  - Handle client disconnections and cleanup
  - _Requirements: 1.5, 7.3_

- [x] 8.1 Write property test for WebSocket reconnection
  - **Property 11: WebSocket reconnection**
  - **Validates: Requirements 7.3**

- [x] 9. Implement logging infrastructure
  - Set up Winston logger with timestamp and log levels
  - Create log format for errors (message, timestamp, request details, stack trace)
  - Add request logging middleware
  - Log all external API errors
  - Log cache hits/misses for monitoring
  - _Requirements: 7.5_

- [x] 10. Create frontend data models and types
  - Copy TypeScript interfaces from backend (CryptoPrice, AQIData, etc.)
  - Create frontend-specific types for component props
  - Define chart configuration types
  - _Requirements: 1.3, 2.1, 2.2, 3.1_

- [x] 11. Implement API client service
  - Create ApiClient class using Axios
  - Implement methods for all REST endpoints
  - Add request/response interceptors for error handling
  - Implement retry logic for failed requests
  - _Requirements: 1.1, 1.2, 1.4, 2.1, 2.2, 3.1_

- [x] 11.1 Write property test for error handling with retry
  - **Property 2: Error handling with retry**
  - **Validates: Requirements 1.4**

- [x] 11.2 Write property test for network recovery
  - **Property 12: Network recovery**
  - **Validates: Requirements 7.4**

- [x] 12. Implement WebSocket client
  - Create WebSocketClient class using Socket.io-client
  - Implement connection management with auto-reconnect
  - Handle crypto:update events
  - Handle connection:status events
  - Emit subscribe:crypto and unsubscribe:crypto events
  - Implement exponential backoff for reconnection (5s, 10s, 20s, max 60s)
  - _Requirements: 1.5, 7.3, 7.4_

- [x] 13. Implement App component
  - Create root App component with error boundary
  - Initialize WebSocket connection on mount
  - Set up global state management (React Context or Zustand)
  - Handle connection status display
  - _Requirements: 1.1, 1.2, 7.3_

- [x] 14. Implement Dashboard component
  - Create Dashboard container component
  - Manage state for selected crypto, location, and time range
  - Fetch initial data on mount
  - Pass data and handlers to child components
  - Handle loading and error states
  - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 3.3_

- [x] 15. Implement DataSelector component
  - Create dropdown for crypto asset selection
  - Create dropdown for location selection
  - Create time range selector (1h, 6h, 12h, 24h buttons)
  - Emit selection change events to parent
  - Style with TailwindCSS
  - _Requirements: 2.1, 2.2, 2.4, 2.5, 3.3_

- [x] 16. Implement CryptoChart component
  - Create ECharts line chart for crypto prices
  - Configure chart options (axes, tooltips, animations)
  - Handle real-time data updates from WebSocket
  - Implement smooth animations (60fps target)
  - Add zoom and pan controls
  - Display price, timestamp, and percentage change in tooltip
  - _Requirements: 1.3, 1.5, 5.2_

- [x] 17. Implement AQIChart component
  - Create ECharts line chart for AQI values
  - Configure color-coded visualization by AQI category
  - Update chart every 60 seconds
  - Add zoom and pan controls synchronized with CryptoChart
  - Display AQI value, timestamp, and health category in tooltip
  - _Requirements: 1.3_

- [x] 17.1 Write property test for data synchronization in charts
  - **Property 1: Data synchronization in charts**
  - **Validates: Requirements 1.3**

- [x] 18. Implement ChartContainer component
  - Create responsive grid layout for dual charts
  - Implement chart synchronization (zoom, pan)
  - Handle mobile layout (vertical stacking)
  - Add touch gesture support for mobile
  - _Requirements: 1.3, 8.1, 8.2, 8.3_

- [x] 19. Implement CorrelationPanel component
  - Display correlation coefficient with 2 decimal places
  - Color-code by strength (green for positive, red for negative, gray for weak)
  - Highlight values exceeding ±0.7
  - Show statistical significance indicator
  - Recalculate on time range or data changes
  - _Requirements: 3.1, 3.2, 3.4_

- [x] 19.1 Write property test for time range recalculation
  - **Property 6: Time range recalculation**
  - **Validates: Requirements 3.4**

- [x] 20. Implement CSV export functionality
  - Create ExportButton component with download icon
  - Implement formatCSV utility function
  - Generate CSV with timestamp, datetime, cryptoPrice, aqi columns
  - Include metadata headers (crypto symbol, location, time range, correlation, export timestamp)
  - Trigger browser download using Blob and URL.createObjectURL
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [x] 20.1 Write property test for CSV export completeness
  - **Property 9: CSV export completeness**
  - **Validates: Requirements 6.1, 6.2, 6.4**

- [x] 21. Implement ErrorDisplay component
  - Display user-friendly error messages
  - Show connection status indicator
  - Add retry button for failed requests
  - Style with appropriate colors and icons
  - Support different error types (network, API, WebSocket)
  - _Requirements: 1.4, 7.1, 7.2, 7.3_

- [x] 22. Implement responsive design and mobile support
  - Configure TailwindCSS with mobile-first breakpoints
  - Add responsive classes to all components
  - Test layout at 768px breakpoint
  - Implement vertical chart stacking on mobile
  - Add touch event handlers for chart interactions
  - Ensure all features work on mobile viewports
  - _Requirements: 8.1, 8.2, 8.3, 8.4_

- [x] 22.1 Write property test for mobile feature parity
  - **Property 14: Mobile feature parity**
  - **Validates: Requirements 8.4**

- [x] 23. Implement data persistence and historical data management
  - Store fetched data in component state or global store
  - Maintain 24-hour rolling window of historical data
  - Ensure selection changes don't clear historical data
  - Implement efficient data structure for time series storage
  - _Requirements: 2.3_

- [x] 23.1 Write property test for historical data preservation
  - **Property 4: Historical data preservation**
  - **Validates: Requirements 2.3**

- [x] 23.2 Write property test for selection updates chart data
  - **Property 3: Selection updates chart data**
  - **Validates: Requirements 2.1, 2.2**

- [x] 24. Add environment configuration
  - Create .env files for frontend and backend
  - Configure API URLs, WebSocket URLs, cache TTLs
  - Set up environment-specific configurations (dev, staging, production)
  - Document all environment variables in README
  - _Requirements: All_

- [x] 25. Create deployment configurations
  - Create vercel.json for frontend deployment
  - Create Dockerfile for backend deployment
  - Configure build scripts in package.json
  - Set up health check endpoint
  - Document deployment process
  - _Requirements: All_

- [x] 26. Checkpoint - Ensure all tests pass
  - Run all unit tests and verify they pass
  - Run all property-based tests and verify they pass
  - Fix any failing tests
  - Ask the user if questions arise

- [x] 27. Write integration tests
  - Test full user flow: load → select → view → export
  - Test WebSocket connection lifecycle
  - Test error recovery flows
  - Test mobile responsive behavior

- [x] 28. Create README documentation
  - Document project setup and installation
  - Explain architecture and technology choices
  - Provide API documentation
  - Include deployment instructions
  - Add screenshots and usage examples