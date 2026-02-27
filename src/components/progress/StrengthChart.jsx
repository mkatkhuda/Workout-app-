import { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { LIFT_NAMES, UPPER_LIFTS, LOWER_LIFTS } from '../../utils/fiveThreeOne';

/**
 * Strength progress chart.
 *
 * Data point = the AMRAP set weight from each session (the top set).
 * One lift shown at a time — switchable via tabs.
 */

const ALL_LIFTS = [...UPPER_LIFTS, ...LOWER_LIFTS];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-4 py-3">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="font-bold text-gray-900 text-lg">{payload[0].value} kg</p>
    </div>
  );
}

export default function StrengthChart({ history }) {
  const [selected, setSelected] = useState(UPPER_LIFTS[0]);

  // Build chart data: one point per session that included this lift
  const chartData = history
    .filter((session) => {
      return session.sets?.some((s) => s.exercise === selected && s.isAmrap);
    })
    .map((session) => {
      const amrapSet = session.sets.find((s) => s.exercise === selected && s.isAmrap);
      return {
        date:   new Date(session.date).toLocaleDateString('en-GB', { month: 'short', day: 'numeric' }),
        weight: amrapSet ? amrapSet.actualWeight : null,
      };
    })
    .filter((d) => d.weight !== null);

  const max = chartData.length ? Math.max(...chartData.map((d) => d.weight)) : 0;
  const min = chartData.length ? Math.min(...chartData.map((d) => d.weight)) : 0;

  return (
    <div>
      {/* Lift selector */}
      <div className="flex overflow-x-auto no-scrollbar gap-2 px-5 pb-4">
        {ALL_LIFTS.map((liftKey) => (
          <button
            key={liftKey}
            onClick={() => setSelected(liftKey)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              selected === liftKey
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            {LIFT_NAMES[liftKey].split(' ')[0]}
          </button>
        ))}
      </div>

      {/* Stat row */}
      {chartData.length > 0 && (
        <div className="flex gap-3 px-5 mb-4">
          <div className="flex-1 bg-green-50 rounded-2xl p-3 text-center">
            <p className="text-lg font-bold text-green-600">{max} kg</p>
            <p className="text-xs text-gray-400">Best set</p>
          </div>
          <div className="flex-1 bg-gray-50 rounded-2xl p-3 text-center">
            <p className="text-lg font-bold text-gray-700">{chartData.length}</p>
            <p className="text-xs text-gray-400">Sessions</p>
          </div>
          {chartData.length >= 2 && (
            <div className="flex-1 bg-blue-50 rounded-2xl p-3 text-center">
              <p className="text-lg font-bold text-blue-600">
                +{chartData[chartData.length - 1].weight - chartData[0].weight} kg
              </p>
              <p className="text-xs text-gray-400">Total gain</p>
            </div>
          )}
        </div>
      )}

      {/* Chart */}
      {chartData.length >= 2 ? (
        <div className="px-5">
          <div className="bg-white rounded-3xl shadow-sm p-4">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-4">
              {LIFT_NAMES[selected]} — AMRAP set weight
            </p>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: '#9ca3af' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#9ca3af' }}
                  axisLine={false}
                  tickLine={false}
                  domain={[Math.max(0, min - 5), max + 5]}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  dot={{ fill: '#3b82f6', r: 4, strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: '#3b82f6' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <div className="mx-5 bg-white rounded-3xl p-8 text-center shadow-sm">
          <p className="text-4xl mb-3">📈</p>
          <p className="font-semibold text-gray-700">Not enough data yet</p>
          <p className="text-sm text-gray-400 mt-1">
            Complete at least 2 sessions with {LIFT_NAMES[selected]} to see your progress chart.
          </p>
        </div>
      )}
    </div>
  );
}
