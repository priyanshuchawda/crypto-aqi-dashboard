import { io, Socket } from 'socket.io-client';
import type { ConnectionStatus } from '../types/index';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3000';

interface CryptoUpdate {
  symbol: string;
  price: number;
  timestamp: number;
  change: number;
}

interface WebSocketError {
  message: string;
  code: string;
}

export class WebSocketClient {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private reconnectDelays = [5000, 10000, 20000, 60000]; // 5s, 10s, 20s, max 60s
  private connectionStatusCallback: ((status: ConnectionStatus) => void) | null = null;
  private cryptoUpdateCallback: ((update: CryptoUpdate) => void) | null = null;
  private errorCallback: ((error: WebSocketError) => void) | null = null;

  /**
   * Connect to WebSocket server
   */
  connect(): void {
    if (this.socket?.connected) {
      console.log('WebSocket already connected');
      return;
    }

    console.log('Connecting to WebSocket server...');
    
    this.socket = io(WS_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: this.getReconnectDelay(),
    });

    this.setupEventHandlers();
  }

  /**
   * Set up WebSocket event handlers
   */
  private setupEventHandlers(): void {
    if (!this.socket) return;

    // Connection events
    this.socket.on('connect', () => {
      console.log('WebSocket connected');
      this.reconnectAttempts = 0;
      this.notifyConnectionStatus('connected');
    });

    this.socket.on('disconnect', (reason) => {
      console.log('WebSocket disconnected:', reason);
      this.notifyConnectionStatus('disconnected');
      
      // Attempt manual reconnection if needed
      if (reason === 'io server disconnect') {
        // Server disconnected, manually reconnect
        setTimeout(() => this.reconnect(), this.getReconnectDelay());
      }
    });

    this.socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
      this.reconnectAttempts++;
      this.notifyConnectionStatus('reconnecting');
    });

    // Data events
    this.socket.on('crypto:update', (update: CryptoUpdate) => {
      console.log('Received crypto update:', update);
      if (this.cryptoUpdateCallback) {
        this.cryptoUpdateCallback(update);
      }
    });

    this.socket.on('connection:status', (status: ConnectionStatus) => {
      console.log('Connection status:', status);
      this.notifyConnectionStatus(status.status);
    });

    this.socket.on('error', (error: WebSocketError) => {
      console.error('WebSocket error:', error);
      if (this.errorCallback) {
        this.errorCallback(error);
      }
    });

    // Heartbeat
    this.socket.on('pong', () => {
      console.log('Received pong');
    });
  }

  /**
   * Subscribe to crypto price updates
   */
  subscribeToCrypto(symbol: string): void {
    if (!this.socket?.connected) {
      console.warn('Cannot subscribe: WebSocket not connected');
      return;
    }

    console.log(`Subscribing to ${symbol}`);
    this.socket.emit('subscribe:crypto', { symbol });
  }

  /**
   * Unsubscribe from crypto price updates
   */
  unsubscribeFromCrypto(symbol: string): void {
    if (!this.socket?.connected) {
      return;
    }

    console.log(`Unsubscribing from ${symbol}`);
    this.socket.emit('unsubscribe:crypto', { symbol });
  }

  /**
   * Send heartbeat ping
   */
  ping(): void {
    if (this.socket?.connected) {
      this.socket.emit('ping');
    }
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect(): void {
    if (this.socket) {
      console.log('Disconnecting WebSocket');
      this.socket.disconnect();
      this.socket = null;
    }
  }

  /**
   * Manually reconnect
   */
  private reconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnection attempts reached');
      return;
    }

    console.log(`Attempting to reconnect (attempt ${this.reconnectAttempts + 1})`);
    this.reconnectAttempts++;
    this.notifyConnectionStatus('reconnecting');
    
    if (this.socket) {
      this.socket.connect();
    } else {
      this.connect();
    }
  }

  /**
   * Get reconnect delay with exponential backoff
   */
  private getReconnectDelay(): number {
    const index = Math.min(this.reconnectAttempts, this.reconnectDelays.length - 1);
    return this.reconnectDelays[index];
  }

  /**
   * Notify connection status change
   */
  private notifyConnectionStatus(status: 'connected' | 'disconnected' | 'reconnecting'): void {
    if (this.connectionStatusCallback) {
      this.connectionStatusCallback({ status });
    }
  }

  /**
   * Set connection status callback
   */
  onConnectionStatus(callback: (status: ConnectionStatus) => void): void {
    this.connectionStatusCallback = callback;
  }

  /**
   * Set crypto update callback
   */
  onCryptoUpdate(callback: (update: CryptoUpdate) => void): void {
    this.cryptoUpdateCallback = callback;
  }

  /**
   * Set error callback
   */
  onError(callback: (error: WebSocketError) => void): void {
    this.errorCallback = callback;
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

// Singleton instance
export const wsClient = new WebSocketClient();
