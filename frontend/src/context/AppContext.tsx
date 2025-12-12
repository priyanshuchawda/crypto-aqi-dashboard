import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { wsClient } from '../services/WebSocketClient';
import { type ConnectionStatus, type ErrorState } from '../types';

interface AppContextType {
  connectionStatus: ConnectionStatus;
  error: ErrorState | null;
  setError: (error: ErrorState | null) => void;
  clearError: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    status: 'disconnected',
  });
  const [error, setError] = useState<ErrorState | null>(null);

  useEffect(() => {
    // Initialize WebSocket connection
    wsClient.connect();

    // Set up connection status callback
    wsClient.onConnectionStatus((status) => {
      setConnectionStatus(status);
    });

    // Set up error callback
    wsClient.onError((wsError) => {
      setError({
        message: wsError.message,
        code: wsError.code,
        type: 'websocket',
      });
    });

    // Cleanup on unmount
    return () => {
      wsClient.disconnect();
    };
  }, []);

  const clearError = () => {
    setError(null);
  };

  return (
    <AppContext.Provider
      value={{
        connectionStatus,
        error,
        setError,
        clearError,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
