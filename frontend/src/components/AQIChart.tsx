import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import type { AQIChartProps } from '../types/index';

export function AQIChart({ data, location, loading }: AQIChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  const getAQIColor = (aqi: number): string => {
    if (aqi <= 50) return '#10b981'; // Good - Green
    if (aqi <= 100) return '#fbbf24'; // Moderate - Yellow
    if (aqi <= 150) return '#f97316'; // Unhealthy for Sensitive - Orange
    if (aqi <= 200) return '#ef4444'; // Unhealthy - Red
    if (aqi <= 300) return '#a855f7'; // Very Unhealthy - Purple
    return '#7f1d1d'; // Hazardous - Maroon
  };

  const getAQICategory = (aqi: number): string => {
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive';
    if (aqi <= 200) return 'Unhealthy';
    if (aqi <= 300) return 'Very Unhealthy';
    return 'Hazardous';
  };

  useEffect(() => {
    if (!chartRef.current) return;

    // Initialize chart
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current);
    }

    // Configure chart options
    const option: echarts.EChartsOption = {
      title: {
        text: `Air Quality - ${location}`,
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
          const aqi = Math.round(data.value);
          const category = getAQICategory(aqi);
          return `${date.toLocaleString()}<br/>AQI: ${aqi}<br/>Category: ${category}`;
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
        name: 'AQI',
        nameTextStyle: {
          color: '#9ca3af',
        },
        axisLabel: {
          color: '#9ca3af',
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
          name: 'AQI',
          type: 'line',
          data: data.timestamps.map((timestamp, index) => [
            timestamp,
            data.values[index],
          ]),
          smooth: true,
          lineStyle: {
            color: '#10b981',
            width: 2,
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(16, 185, 129, 0.3)' },
              { offset: 1, color: 'rgba(16, 185, 129, 0.05)' },
            ]),
          },
          symbol: 'circle',
          symbolSize: 4,
          itemStyle: {
            color: (params: any) => {
              return getAQIColor(params.value[1]);
            },
          },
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
            color: '#10b981',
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
  }, [data, location]);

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
