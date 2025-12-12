import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { binanceService } from '../services/BinanceService';

export class WebSocketServer {
  private io: SocketIOServer;
  private subscriptions: Map<string, Set<string>>; // symbol -> Set of socket IDs
  private updateInterval: NodeJS.Timeout | null = null;

  constructor(httpServer: HTTPServer) {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
        credentials: true,
      },
    });

    this.subscriptions = new Map();
    this.setupEventHandlers();
    this.startPriceUpdates();
  }

  /**
   * Set up WebSocket event handlers
   */
  private setupEventHandlers(): void {
    this.io.on('connection', (socket: Socket) => {
      console.log(`Client connected: ${socket.id}`);

      // Send connection status
      socket.emit('connection:status', { status: 'connected' });

      // Handle crypto subscription
      socket.on('subscribe:crypto', (data: { symbol: string }) => {
        const { symbol } = data;
        console.log(`Client ${socket.id} subscribed to ${symbol}`);

        if (!this.subscriptions.has(symbol)) {
          this.subscriptions.set(symbol, new Set());
        }
        this.subscriptions.get(symbol)!.add(socket.id);

        // Send immediate update
        this.sendCryptoUpdate(symbol, socket);
      });

      // Handle crypto unsubscription
      socket.on('unsubscribe:crypto', (data: { symbol: string }) => {
        const { symbol } = data;
        console.log(`Client ${socket.id} unsubscribed from ${symbol}`);

        const subscribers = this.subscriptions.get(symbol);
        if (subscribers) {
          subscribers.delete(socket.id);
          if (subscribers.size === 0) {
            this.subscriptions.delete(symbol);
          }
        }
      });

      // Handle ping (heartbeat)
      socket.on('ping', () => {
        socket.emit('pong');
      });

      // Handle disconnection
      socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}`);
        this.cleanupSubscriptions(socket.id);
        socket.emit('connection:status', { status: 'disconnected' });
      });
    });
  }

  /**
   * Start background job to fetch and broadcast crypto prices
   */
  private startPriceUpdates(): void {
    // Update every 5 seconds
    this.updateInterval = setInterval(async () => {
      await this.broadcastPriceUpdates();
    }, 5000);

    console.log('Price update job started (5 second interval)');
  }

  /**
   * Broadcast price updates to all subscribed clients
   */
  private async broadcastPriceUpdates(): Promise<void> {
    const symbols = Array.from(this.subscriptions.keys());

    for (const symbol of symbols) {
      try {
        const price = await binanceService.fetchPrice(symbol);
        const subscribers = this.subscriptions.get(symbol);

        if (subscribers && subscribers.size > 0) {
          const update = {
            symbol: price.symbol,
            price: price.price,
            timestamp: price.timestamp,
            change: price.change24h,
          };

          // Broadcast to all subscribers
          subscribers.forEach(socketId => {
            this.io.to(socketId).emit('crypto:update', update);
          });

          console.log(`Broadcasted ${symbol} update to ${subscribers.size} clients`);
        }
      } catch (error) {
        console.error(`Error fetching price for ${symbol}:`, error);
        
        // Send error to subscribers
        const subscribers = this.subscriptions.get(symbol);
        if (subscribers) {
          subscribers.forEach(socketId => {
            this.io.to(socketId).emit('error', {
              message: `Failed to fetch ${symbol} price`,
              code: 'FETCH_ERROR',
            });
          });
        }
      }
    }
  }

  /**
   * Send immediate crypto update to a specific socket
   */
  private async sendCryptoUpdate(symbol: string, socket: Socket): Promise<void> {
    try {
      const price = await binanceService.fetchPrice(symbol);
      socket.emit('crypto:update', {
        symbol: price.symbol,
        price: price.price,
        timestamp: price.timestamp,
        change: price.change24h,
      });
    } catch (error) {
      console.error(`Error fetching price for ${symbol}:`, error);
      socket.emit('error', {
        message: `Failed to fetch ${symbol} price`,
        code: 'FETCH_ERROR',
      });
    }
  }

  /**
   * Clean up subscriptions for a disconnected socket
   */
  private cleanupSubscriptions(socketId: string): void {
    this.subscriptions.forEach((subscribers, symbol) => {
      subscribers.delete(socketId);
      if (subscribers.size === 0) {
        this.subscriptions.delete(symbol);
      }
    });
  }

  /**
   * Stop the WebSocket server
   */
  stop(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    this.io.close();
    console.log('WebSocket server stopped');
  }
}
