import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';

/**
 * Bodyweight trend chart.
 * Shows the last N days of logged weights with a smooth area chart.
 */

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-4 py-3">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="font-bold text-gray-900 text-lg">{payload[0].value} kg</p>
    </div>
  );
}

export default function BodyWeightChart({ bodyWeightLog }) {
  // Convert log object {date: weight} to sorted array
  const entries = Object.entries(bodyWeightLog)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-30) // last 30 days
    .map(([date, weight]) => ({
      date:   new Date(date + 'T00:00:00').toLocaleDateString('en-GB', { month: 'short', day: 'numeric' }),
      weight: weight,
    }));

  if (entries.length === 0) {
    return (
      <div className="mx-5 bg-white rounded-3xl p-8 text-center shadow-sm">
        <p className="text-4xl mb-3">⚖️</p>
        <p className="font-semibold text-gray-700">No weight data yet</p>
        <p className="text-sm text-gray-400 mt-1">
          Log your weight from the Nutrition tab to track your trend.
        </p>
      </div>
    );
  }

  const weights = entries.map((e) => e.weight);
  const min     = Math.min(...weights);
  const max     = Math.max(...weights);
  const latest  = weights[weights.length - 1];
  const first   = weights[0];
  const diff    = latest - first;

  return (
    <div className="px-5">
      {/* Stat row */}
      <div className="flex gap-3 mb-4">
        <div className="flex-1 bg-white rounded-2xl p-3 text-center shadow-sm">
          <p className="text-lg font-bold text-gray-900">{latest} kg</p>
          <p className="text-xs text-gray-400">Latest</p>
        </div>
        <div className="flex-1 bg-white rounded-2xl p-3 text-center shadow-sm">
          <p className={`text-lg font-bold ${diff < 0 ? 'text-green-600' : diff > 0 ? 'text-orange-500' : 'text-gray-700'}`}>
            {diff > 0 ? '+' : ''}{diff.toFixed(1)} kg
          </p>
          <p className="text-xs text-gray-400">Change</p>
        </div>
        <div className="flex-1 bg-white rounded-2xl p-3 text-center shadow-sm">
          <p className="text-lg font-bold text-gray-700">{entries.length}</p>
          <p className="text-xs text-gray-400">Days logged</p>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white rounded-3xl shadow-sm p-4">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-4">
          Bodyweight — last {entries.length} days
        </p>
        {entries.length >= 2 ? (
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={entries} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
              <defs>
                <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#a855f7" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 10, fill: '#9ca3af' }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 10, fill: '#9ca3af' }}
                axisLine={false}
                tickLine={false}
                domain={[Math.max(0, min - 2), max + 2]}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="weight"
                stroke="#a855f7"
                strokeWidth={2.5}
                fill="url(#weightGrad)"
                dot={{ fill: '#a855f7', r: 3, strokeWidth: 0 }}
                activeDot={{ r: 5, fill: '#a855f7' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-gray-400 text-center py-8">
            Log at least 2 days to see your trend line.
          </p>
        )}
      </div>
    </div>
  );
}
