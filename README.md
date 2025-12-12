# Crypto-AQI Dashboard

A real-time dashboard that visualizes correlations between cryptocurrency prices and air quality index (AQI) data. Built with React, Node.js, WebSockets, and ECharts.

## Features

- **Real-time Updates**: Live cryptocurrency price updates via WebSocket
- **Dual Data Visualization**: Side-by-side charts for crypto prices and AQI data
- **Correlation Analysis**: Calculate and display Pearson correlation coefficients
- **Multiple Cryptocurrencies**: Support for BTC, ETH, BNB, ADA, and SOL
- **Global Locations**: AQI data from 10 major cities worldwide
- **Time Range Selection**: View data over 1h, 6h, 12h, or 24h periods
- **CSV Export**: Download data for offline analysis
- **Responsive Design**: Works on desktop and mobile devices
- **Error Handling**: Robust error handling with automatic retries

## Tech Stack

### Frontend
- React 18 + TypeScript
- Vite (build tool)
- ECharts (data visualization)
- Socket.io-client (WebSocket)
- Axios (HTTP client)
- TailwindCSS (styling)

### Backend
- Node.js 18+ + TypeScript
- Express (REST API)
- Socket.io (WebSocket server)
- Axios (external API calls)
- Winston (logging)
- Node-cache (in-memory caching)

### External APIs
- Binance Public API (cryptocurrency prices)
- OpenAQ API (air quality data)

## Project Structure

```
.
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── context/       # React context providers
│   │   ├── services/      # API and WebSocket clients
│   │   ├── types/         # TypeScript type definitions
│   │   └── utils/         # Utility functions
│   └── package.json
│
├── backend/               # Node.js backend
│   ├── src/
│   │   ├── routes/       # Express routes
│   │   ├── services/     # External API services
│   │   ├── utils/        # Utility functions
│   │   ├── websocket/    # WebSocket server
│   │   └── types/        # TypeScript type definitions
│   └── package.json
│
└── .kiro/specs/          # Feature specifications
```

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd crypto-aqi-dashboard
```

2. Install backend dependencies:
```bash
cd backend
npm install
```

3. Install frontend dependencies:
```bash
cd ../frontend
npm install
```

4. Configure environment variables:

Backend (`.env`):
```env
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
CACHE_TTL_CRYPTO=5000
CACHE_TTL_AQI=60000
LOG_LEVEL=info
```

Frontend (`.env`):
```env
VITE_API_URL=http://localhost:3000/api
VITE_WS_URL=http://localhost:3000
VITE_ENV=development
```

### Running the Application

1. Start the backend server:
```bash
cd backend
npm run dev
```

The backend will start on `http://localhost:3000`

2. Start the frontend development server:
```bash
cd frontend
npm run dev
```

The frontend will start on `http://localhost:5173`

3. Open your browser and navigate to `http://localhost:5173`

## API Endpoints

### REST API

- `GET /api/crypto/:symbol` - Get current crypto price
- `GET /api/aqi/:location` - Get current AQI data
- `GET /api/history/crypto/:symbol?timeRange=24h` - Get historical crypto prices
- `GET /api/history/aqi/:location?timeRange=24h` - Get historical AQI data
- `GET /api/correlation?symbol=BTC&location=New York&timeRange=24h` - Calculate correlation
- `GET /api/locations` - Get supported locations
- `GET /api/cryptos` - Get supported cryptocurrencies
- `GET /health` - Health check endpoint

### WebSocket Events

**Client → Server:**
- `subscribe:crypto` - Subscribe to crypto price updates
- `unsubscribe:crypto` - Unsubscribe from crypto updates
- `ping` - Heartbeat

**Server → Client:**
- `crypto:update` - Real-time price update
- `connection:status` - Connection status change
- `error` - Error notification

## Deployment

### Frontend (Vercel)

1. Push your code to GitHub
2. Import the project in Vercel
3. Set the root directory to `frontend`
4. Configure environment variables:
   - `VITE_API_URL`: Your backend API URL
   - `VITE_WS_URL`: Your backend WebSocket URL
5. Deploy

### Backend (Docker)

1. Build the Docker image:
```bash
cd backend
docker build -t crypto-aqi-backend .
```

2. Run the container:
```bash
docker run -p 3000:3000 \
  -e NODE_ENV=production \
  -e CORS_ORIGIN=https://your-frontend-url.com \
  crypto-aqi-backend
```

Or deploy to Render, Fly.io, or any container platform.

## Development

### Running Tests

Backend:
```bash
cd backend
npm test
```

Frontend:
```bash
cd frontend
npm test
```

### Building for Production

Backend:
```bash
cd backend
npm run build
npm start
```

Frontend:
```bash
cd frontend
npm run build
npm run preview
```

## Architecture

The application follows a client-server architecture:

1. **Frontend**: React SPA that displays data and handles user interactions
2. **Backend**: Express server that aggregates data from external APIs
3. **WebSocket**: Real-time communication for live crypto price updates
4. **Caching**: In-memory cache to reduce external API calls
5. **External APIs**: Binance for crypto prices, OpenAQ for AQI data

## Performance Optimizations

- **Caching**: 5-second cache for crypto data, 60-second cache for AQI data
- **WebSocket**: Efficient real-time updates without polling
- **Chart Optimization**: ECharts with data sampling for smooth rendering
- **Lazy Loading**: Components loaded on demand
- **Responsive Images**: Optimized assets for different screen sizes

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see LICENSE file for details

## Acknowledgments

- Binance for providing free cryptocurrency data
- OpenAQ for providing free air quality data
- ECharts for the excellent charting library
