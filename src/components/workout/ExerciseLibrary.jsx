import { useState } from 'react';
import { X, Search } from 'lucide-react';
import { EXERCISE_LIBRARY, MUSCLE_GROUP_LABELS, ALL_EXERCISES } from '../../data/exerciseLibrary';

/**
 * Full-screen exercise library with search and filter by muscle group.
 */
export default function ExerciseLibrary({ onClose }) {
  const [query,     setQuery]     = useState('');
  const [activeTab, setActiveTab] = useState('all');

  const groups = ['all', ...Object.keys(EXERCISE_LIBRARY)];

  const filtered = ALL_EXERCISES.filter((ex) => {
    const matchGroup = activeTab === 'all' || ex.group === activeTab;
    const matchQuery = !query || ex.name.toLowerCase().includes(query.toLowerCase());
    return matchGroup && matchQuery;
  });

  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col animate-slide-up">
      {/* Header */}
      <div className="px-5 pt-12 pb-3 bg-white shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900">Exercise Library</h2>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center active:bg-gray-200"
          >
            <X size={18} className="text-gray-600" />
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search exercises…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-gray-100 rounded-xl pl-10 pr-4 py-3 text-sm text-gray-800 focus:outline-none focus:bg-gray-50 transition-colors"
          />
        </div>

        {/* Group tabs */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {groups.map((g) => (
            <button
              key={g}
              onClick={() => setActiveTab(g)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                activeTab === g
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              {g === 'all' ? 'All' : MUSCLE_GROUP_LABELS[g]}
            </button>
          ))}
        </div>
      </div>

      {/* Exercise list */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-4">
        {Object.keys(EXERCISE_LIBRARY)
          .filter((g) => activeTab === 'all' || g === activeTab)
          .map((group) => {
            const exercises = filtered.filter((e) => e.group === group);
            if (exercises.length === 0) return null;
            return (
              <div key={group} className="mb-6">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
                  {MUSCLE_GROUP_LABELS[group]}
                </p>
                <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
                  {exercises.map((ex, idx) => (
                    <div
                      key={ex.id}
                      className={`px-4 py-3.5 flex justify-between items-center ${
                        idx < exercises.length - 1 ? 'border-b border-gray-50' : ''
                      }`}
                    >
                      <p className="font-medium text-gray-800 text-sm">{ex.name}</p>
                      <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full">
                        {ex.equipment}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

        {filtered.length === 0 && (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">🔍</p>
            <p className="text-gray-500">No exercises found</p>
          </div>
        )}
      </div>
    </div>
  );
}
