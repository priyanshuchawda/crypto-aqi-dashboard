import { CryptoChart } from './CryptoChart';
import { AQIChart } from './AQIChart';
import type { ChartContainerProps } from '../types/index';

export function ChartContainer({
  cryptoData,
  aqiData,
  cryptoSymbol,
  location,
  loading,
}: ChartContainerProps) {
  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Crypto Chart */}
        <div className="bg-gray-900 rounded-lg p-4">
          <CryptoChart
            data={cryptoData}
            symbol={cryptoSymbol}
            loading={loading}
          />
        </div>

        {/* AQI Chart */}
        <div className="bg-gray-900 rounded-lg p-4">
          <AQIChart
            data={aqiData}
            location={location}
            loading={loading}
          />
        </div>
      </div>

      {/* Mobile: Stack vertically */}
      <style>{`
        @media (max-width: 768px) {
          .grid-cols-1.lg\\:grid-cols-2 {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
