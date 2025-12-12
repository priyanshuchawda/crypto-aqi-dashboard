# Quick Start Guide

## 🚀 Get Started in 3 Steps

### 1. Start the Backend Server

```bash
cd backend
npm run dev
```

The backend will start on **http://localhost:3000**

You should see:
```
Server running on port 3000
WebSocket server ready
Price update job started (5 second interval)
```

### 2. Start the Frontend

Open a new terminal:

```bash
cd frontend
npm run dev
```

The frontend will start on **http://localhost:5173**

### 3. Open Your Browser

Navigate to **http://localhost:5173**

You should see the Crypto-AQI Dashboard with:
- Live cryptocurrency prices
- Air quality data
- Interactive charts
- Correlation analysis

## 🎯 What to Try

1. **Select Different Cryptocurrencies**: Choose from BTC, ETH, BNB, ADA, or SOL
2. **Change Locations**: View AQI data from 10 major cities worldwide
3. **Adjust Time Range**: View data over 1h, 6h, 12h, or 24h periods
4. **Watch Live Updates**: See crypto prices update in real-time (every 5 seconds)
5. **Analyze Correlations**: Check if there's any relationship between crypto prices and air quality
6. **Export Data**: Download CSV files for offline analysis

## 🔧 Troubleshooting

### Backend won't start
- Make sure port 3000 is not in use
- Check that all dependencies are installed: `npm install`
- Verify Node.js version: `node --version` (should be 18+)

### Frontend won't start
- Make sure port 5173 is not in use
- Check that all dependencies are installed: `npm install`
- Clear cache: `rm -rf node_modules/.vite`

### No data showing
- Wait a few seconds for initial data to load
- Check browser console for errors (F12)
- Verify backend is running and accessible
- Check that external APIs (Binance, OpenAQ) are accessible

### WebSocket not connecting
- Verify backend is running
- Check CORS settings in backend `.env`
- Check WebSocket URL in frontend `.env`

## 📊 API Endpoints

Test the backend directly:

- Health check: http://localhost:3000/health
- Crypto price: http://localhost:3000/api/crypto/BTC
- AQI data: http://localhost:3000/api/aqi/New%20York
- Supported cryptos: http://localhost:3000/api/cryptos
- Supported locations: http://localhost:3000/api/locations

## 🎨 Features to Explore

### Real-time Updates
Watch the crypto price chart update automatically every 5 seconds via WebSocket.

### Correlation Analysis
The dashboard calculates Pearson correlation coefficients to show relationships between crypto prices and air quality. Look for:
- **Strong correlation** (±0.7 or higher): Highlighted with a star ⭐
- **Color coding**: Green for positive, red for negative, gray for weak

### Data Export
Click "Export to CSV" to download all displayed data with:
- Timestamps
- Crypto prices
- AQI values
- Metadata (correlation, time range, etc.)

### Responsive Design
Try resizing your browser or opening on mobile - the layout adapts automatically!

## 🐛 Known Limitations

- Historical data is stored in memory (resets on server restart)
- External APIs may have rate limits
- Correlation calculation requires at least 2 aligned data points
- AQI data updates every 60 seconds (less frequent than crypto)

## 📝 Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Check the [design document](.kiro/specs/crypto-aqi-dashboard/design.md) for architecture details
- Review the [requirements](.kiro/specs/crypto-aqi-dashboard/requirements.md) for feature specifications

## 🎉 Enjoy!

You now have a fully functional real-time dashboard showing the fascinating (or not!) relationship between cryptocurrency markets and air quality around the world.
