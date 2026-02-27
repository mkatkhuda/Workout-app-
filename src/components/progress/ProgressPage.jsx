import { useState } from 'react';
import { TrendingUp, Scale } from 'lucide-react';
import StrengthChart    from './StrengthChart';
import BodyWeightChart  from './BodyWeightChart';

/**
 * Progress tab — toggling between strength charts and bodyweight chart.
 */
export default function ProgressPage({ workoutHistory, bodyWeightLog }) {
  const [tab, setTab] = useState('strength');

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 pb-24 no-scrollbar overflow-y-auto">
      {/* Header */}
      <div className="bg-white px-5 pt-14 pb-5 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">Progress</h1>

        {/* Tab switcher */}
        <div className="flex gap-2 mt-4 bg-gray-100 rounded-xl p-1">
          <button
            onClick={() => setTab('strength')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              tab === 'strength'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500'
            }`}
          >
            <TrendingUp size={15} />
            Strength
          </button>
          <button
            onClick={() => setTab('weight')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              tab === 'weight'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500'
            }`}
          >
            <Scale size={15} />
            Body Weight
          </button>
        </div>
      </div>

      <div className="mt-5 animate-slide-up">
        {tab === 'strength' ? (
          <StrengthChart history={workoutHistory} />
        ) : (
          <BodyWeightChart bodyWeightLog={bodyWeightLog} />
        )}
      </div>
    </div>
  );
}
