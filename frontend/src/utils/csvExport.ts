import type { TimeSeriesData, TimeRange } from '../types/index';

export function formatCSV(
  cryptoData: TimeSeriesData[],
  aqiData: TimeSeriesData[],
  cryptoSymbol: string,
  location: string,
  timeRange: TimeRange,
  correlation: number
): string {
  // Create metadata headers
  const metadata = [
    `# Crypto-AQI Dashboard Export`,
    `# Cryptocurrency: ${cryptoSymbol}`,
    `# Location: ${location}`,
    `# Time Range: ${timeRange}`,
    `# Correlation Coefficient: ${correlation.toFixed(4)}`,
    `# Export Timestamp: ${new Date().toISOString()}`,
    ``,
  ];

  // Create column headers
  const headers = ['Timestamp', 'DateTime', 'CryptoPrice', 'AQI'];

  // Align data by timestamp
  const alignedData = alignTimeSeriesData(cryptoData, aqiData);

  // Create data rows
  const rows = alignedData.map((row) => {
    const datetime = new Date(row.timestamp).toISOString();
    return [
      row.timestamp,
      datetime,
      row.cryptoPrice.toFixed(2),
      row.aqi.toFixed(2),
    ];
  });

  // Combine everything
  const csvLines = [
    ...metadata,
    headers.join(','),
    ...rows.map((row) => row.join(',')),
  ];

  return csvLines.join('\n');
}

/**
 * Align crypto and AQI data by timestamp
 */
function alignTimeSeriesData(
  cryptoData: TimeSeriesData[],
  aqiData: TimeSeriesData[]
): Array<{ timestamp: number; cryptoPrice: number; aqi: number }> {
  const aligned: Array<{ timestamp: number; cryptoPrice: number; aqi: number }> = [];
  const TOLERANCE = 5 * 60 * 1000; // 5 minutes

  // Create a map of AQI data for faster lookup
  const aqiMap = new Map<number, number>();
  aqiData.forEach((d) => {
    aqiMap.set(d.timestamp, d.value);
  });

  // Match crypto data with closest AQI data
  for (const crypto of cryptoData) {
    let closestAqi: number | null = null;
    let minDiff = Infinity;

    for (const aqi of aqiData) {
      const diff = Math.abs(crypto.timestamp - aqi.timestamp);
      if (diff < minDiff && diff <= TOLERANCE) {
        minDiff = diff;
        closestAqi = aqi.value;
      }
    }

    if (closestAqi !== null) {
      aligned.push({
        timestamp: crypto.timestamp,
        cryptoPrice: crypto.value,
        aqi: closestAqi,
      });
    }
  }

  return aligned;
}

/**
 * Trigger browser download of CSV file
 */
export function downloadCSV(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
