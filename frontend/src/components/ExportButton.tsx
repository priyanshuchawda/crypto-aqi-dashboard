import type { ExportButtonProps } from '../types/index';
import { formatCSV, downloadCSV } from '../utils/csvExport';

export function ExportButton({
  cryptoData,
  aqiData,
  cryptoSymbol,
  location,
  timeRange,
  correlation,
}: ExportButtonProps) {
  const handleExport = () => {
    if (cryptoData.length === 0 || aqiData.length === 0) {
      alert('No data available to export');
      return;
    }

    // Format CSV
    const csvContent = formatCSV(
      cryptoData,
      aqiData,
      cryptoSymbol,
      location,
      timeRange,
      correlation
    );

    // Generate filename
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `crypto-aqi-${cryptoSymbol}-${location.replace(/\s+/g, '-')}-${timestamp}.csv`;

    // Trigger download
    downloadCSV(csvContent, filename);
  };

  return (
    <button
      onClick={handleExport}
      disabled={cryptoData.length === 0 || aqiData.length === 0}
      className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg font-medium transition-colors"
    >
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
      </svg>
      Export CSV
    </button>
  );
}
