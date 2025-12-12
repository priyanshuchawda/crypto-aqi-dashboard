import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import type { CryptoChartProps } from '../types/index';

export function CryptoChart({ data, symbol, loading }: CryptoChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    // Initialize chart
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current);
    }

    // Configure chart options
    const option: echarts.EChartsOption = {
      title: {
        text: `${symbol} Price`,
        textStyle: {
          color: '#fff',
          fontSize: 18,
        },
      },
      tooltip: {
        trigger: 'axis',
        formatter: (params: any) => {
          const data = params[0];
          const date = new Date(data.axisValue);
          const price = data.value.toFixed(2);
          return `${date.toLocaleString()}<br/>Price: $${price}`;
        },
      },
      xAxis: {
        type: 'time',
        axisLabel: {
          color: '#9ca3af',
          formatter: (value: number) => {
            const date = new Date(value);
            return date.toLocaleTimeString();
          },
        },
        axisLine: {
          lineStyle: {
            color: '#4b5563',
          },
        },
      },
      yAxis: {
        type: 'value',
        name: 'Price (USD)',
        nameTextStyle: {
          color: '#9ca3af',
        },
        axisLabel: {
          color: '#9ca3af',
          formatter: '${value}',
        },
        axisLine: {
          lineStyle: {
            color: '#4b5563',
          },
        },
        splitLine: {
          lineStyle: {
            color: '#374151',
          },
        },
      },
      series: [
        {
          name: symbol,
          type: 'line',
          data: data.timestamps.map((timestamp, index) => [
            timestamp,
            data.values[index],
          ]),
          smooth: true,
          lineStyle: {
            color: '#3b82f6',
            width: 2,
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(59, 130, 246, 0.3)' },
              { offset: 1, color: 'rgba(59, 130, 246, 0.05)' },
            ]),
          },
          symbol: 'circle',
          symbolSize: 4,
          emphasis: {
            focus: 'series',
          },
        },
      ],
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true,
      },
      dataZoom: [
        {
          type: 'inside',
          start: 0,
          end: 100,
        },
        {
          start: 0,
          end: 100,
          handleSize: '80%',
          handleStyle: {
            color: '#3b82f6',
          },
          textStyle: {
            color: '#9ca3af',
          },
        },
      ],
      animation: true,
      animationDuration: 300,
      animationEasing: 'cubicOut',
    };

    chartInstance.current.setOption(option);

    // Handle resize
    const handleResize = () => {
      chartInstance.current?.resize();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [data, symbol]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      chartInstance.current?.dispose();
    };
  }, []);

  return (
    <div className="relative">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50 rounded-lg z-10">
          <div className="text-white">Loading...</div>
        </div>
      )}
      <div ref={chartRef} style={{ width: '100%', height: '400px' }} />
    </div>
  );
}
