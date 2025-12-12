import type { CorrelationPanelProps } from '../types/index';

export function CorrelationPanel({ correlation, loading }: CorrelationPanelProps) {
  if (loading) {
    return (
      <div className="bg-gray-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4">Correlation Analysis</h3>
        <div className="text-gray-400">Calculating...</div>
      </div>
    );
  }

  if (!correlation) {
    return (
      <div className="bg-gray-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4">Correlation Analysis</h3>
        <div className="text-gray-400">No data available</div>
      </div>
    );
  }

  const coefficient = correlation.coefficient;
  const absCoefficient = Math.abs(coefficient);

  // Determine color based on strength
  const getColor = () => {
    if (absCoefficient >= 0.7) {
      return coefficient > 0 ? 'text-green-500' : 'text-red-500';
    }
    if (absCoefficient >= 0.4) {
      return coefficient > 0 ? 'text-green-400' : 'text-red-400';
    }
    return 'text-gray-400';
  };

  // Determine strength label
  const getStrength = () => {
    if (absCoefficient >= 0.7) return 'Strong';
    if (absCoefficient >= 0.4) return 'Moderate';
    return 'Weak';
  };

  const isHighlighted = absCoefficient >= 0.7;

  return (
    <div className={`bg-gray-800 rounded-lg p-6 ${isHighlighted ? 'ring-2 ring-yellow-500' : ''}`}>
      <h3 className="text-lg font-semibold mb-4">Correlation Analysis</h3>
      
      <div className="space-y-4">
        {/* Coefficient */}
        <div>
          <div className="text-sm text-gray-400 mb-1">Pearson Correlation</div>
          <div className={`text-4xl font-bold ${getColor()}`}>
            {coefficient.toFixed(2)}
          </div>
        </div>

        {/* Strength */}
        <div>
          <div className="text-sm text-gray-400 mb-1">Strength</div>
          <div className="text-lg font-medium">
            {getStrength()} {coefficient > 0 ? 'Positive' : 'Negative'}
          </div>
        </div>

        {/* Statistical Significance */}
        <div>
          <div className="text-sm text-gray-400 mb-1">Statistical Significance</div>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-1 rounded text-sm ${
              correlation.isSignificant
                ? 'bg-green-900 text-green-300'
                : 'bg-gray-700 text-gray-300'
            }`}>
              {correlation.isSignificant ? 'Significant' : 'Not Significant'}
            </span>
            <span className="text-sm text-gray-400">
              (p = {correlation.pValue.toFixed(3)})
            </span>
          </div>
        </div>

        {/* Data Points */}
        <div>
          <div className="text-sm text-gray-400 mb-1">Data Points</div>
          <div className="text-lg">{correlation.dataPoints}</div>
        </div>

        {/* Highlight Message */}
        {isHighlighted && (
          <div className="mt-4 p-3 bg-yellow-900 bg-opacity-30 border border-yellow-700 rounded-lg">
            <div className="text-sm text-yellow-300">
              ⚠️ Strong correlation detected! This relationship may warrant further investigation.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
