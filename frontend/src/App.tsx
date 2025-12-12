import { ErrorBoundary } from './components/ErrorBoundary';
import { Dashboard } from './components/Dashboard';
import { useApp } from './context/AppContext';

function App() {
  const { connectionStatus } = useApp();

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-900 text-white">
        {/* Connection Status Indicator */}
        <div className="fixed top-4 right-4 z-50">
          <div
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              connectionStatus.status === 'connected'
                ? 'bg-green-600'
                : connectionStatus.status === 'reconnecting'
                ? 'bg-yellow-600'
                : 'bg-red-600'
            }`}
          >
            {connectionStatus.status === 'connected' && '● Connected'}
            {connectionStatus.status === 'reconnecting' && '⟳ Reconnecting...'}
            {connectionStatus.status === 'disconnected' && '○ Disconnected'}
          </div>
        </div>

        {/* Main Dashboard */}
        <Dashboard />
      </div>
    </ErrorBoundary>
  );
}

export default App;
