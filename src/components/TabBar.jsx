import { Dumbbell, Apple, TrendingUp, Calendar } from 'lucide-react';

const TABS = [
  { id: 'workout',   label: 'Workout',  Icon: Dumbbell    },
  { id: 'nutrition', label: 'Nutrition',Icon: Apple       },
  { id: 'progress',  label: 'Progress', Icon: TrendingUp  },
  { id: 'summary',   label: 'Summary',  Icon: Calendar    },
];

export default function TabBar({ active, onChange }) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-xl border-t border-gray-100"
         style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
      <div className="flex">
        {TABS.map(({ id, label, Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              className={`flex-1 flex flex-col items-center justify-center py-2.5 gap-1 transition-colors ${
                isActive ? 'text-blue-500' : 'text-gray-400'
              } active:opacity-70`}
            >
              <Icon
                size={24}
                strokeWidth={isActive ? 2.5 : 1.8}
                className="transition-all"
              />
              <span className={`text-xs font-medium transition-all ${isActive ? 'font-semibold' : ''}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
