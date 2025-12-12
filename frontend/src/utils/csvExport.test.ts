import { formatCSV } from './csvExport';
import { test, fc } from '@fast-check/vitest';
import { expect } from 'vitest';

// Feature: crypto-aqi-dashboard, Property 9: CSV export completeness
test.prop([
    fc.array(
        fc.record({
            timestamp: fc.integer({ min: 1000000000000, max: 2000000000000 }),
            value: fc.float({ min: 0, max: 100000 })
        }),
        { minLength: 1, maxLength: 50 }
    ),
    fc.array(
        fc.record({
            timestamp: fc.integer({ min: 1000000000000, max: 2000000000000 }),
            value: fc.float({ min: 0, max: 500 })
        }),
        { minLength: 1, maxLength: 50 }
    ),
    fc.string(),
    fc.string(),
    fc.constantFrom('1h', '6h', '12h', '24h'),
    fc.float({ min: -1, max: 1 })
])('Property 9: CSV export completeness', (cryptoData, aqiData, symbol, location, timeRange, correlation) => {
    // Force some alignment for testing by using same timestamps for subset
    const minLen = Math.min(cryptoData.length, aqiData.length);
    for(let i=0; i<minLen; i++) {
        aqiData[i].timestamp = cryptoData[i].timestamp;
    }

    const csv = formatCSV(cryptoData, aqiData, symbol, location, timeRange as any, correlation);

    const lines = csv.split('\n');
    
    // Check metadata headers
    expect(lines[0]).toContain('# Crypto-AQI Dashboard Export');
    expect(lines[1]).toContain(symbol);
    expect(lines[2]).toContain(location);
    expect(lines[3]).toContain(timeRange);
    
    // Check column headers
    const headerLine = lines.find(l => l.startsWith('Timestamp'));
    expect(headerLine).toBeDefined();
    expect(headerLine).toContain('Timestamp,DateTime,CryptoPrice,AQI');
    
    // Check data rows
    // We forced 'minLen' items to match timestamps, so we expect at least 'minLen' rows + metadata + header
    // formatCSV adds a blank line after metadata (7 lines of metadata total including blank)
    // Metadata: 6 lines + 1 blank = 7
    // Header: 1 line
    // Data: minLen lines
    // Total should be >= 8 + minLen
    
    expect(lines.length).toBeGreaterThanOrEqual(8 + minLen);
    
    const dataRows = lines.slice(8);
    // Check first data row format
    if (dataRows.length > 0) {
        const columns = dataRows[0].split(',');
        expect(columns).toHaveLength(4);
        expect(Number(columns[0])).toBe(cryptoData[0].timestamp);
    }
});
