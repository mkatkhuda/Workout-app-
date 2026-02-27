import { useState, useRef } from 'react';
import { X, Search, Plus, Loader2, AlertCircle } from 'lucide-react';

/**
 * Food Search using the Open Food Facts API.
 *
 * API docs: https://world.openfoodfacts.org/data
 * Endpoint: https://world.openfoodfacts.org/cgi/search.pl
 *   ?search_terms=<query>
 *   &search_simple=1
 *   &action=process
 *   &json=1
 *   &page_size=20
 *   &fields=product_name,nutriments,serving_size
 */

const API_BASE = 'https://world.openfoodfacts.org/cgi/search.pl';

function parseProduct(product) {
  const n = product.nutriments || {};
  // Values are per 100g
  return {
    id:       product.id || product.code || Math.random().toString(36).slice(2),
    name:     product.product_name || 'Unknown product',
    per100:   {
      calories: Math.round(n['energy-kcal_100g'] || n['energy-kcal'] || 0),
      protein:  Math.round((n.proteins_100g  || n.proteins  || 0) * 10) / 10,
      carbs:    Math.round((n.carbohydrates_100g || n.carbohydrates || 0) * 10) / 10,
      fat:      Math.round((n.fat_100g || n.fat || 0) * 10) / 10,
    },
  };
}

function MacroBadge({ label, value, unit = 'g', color }) {
  return (
    <div className={`flex flex-col items-center px-3 py-1.5 rounded-xl ${color}`}>
      <span className="text-xs font-bold text-white">{value}{unit}</span>
      <span className="text-xs text-white/80">{label}</span>
    </div>
  );
}

export default function FoodSearch({ onAdd, onClose }) {
  const [query,    setQuery]    = useState('');
  const [results,  setResults]  = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [selected, setSelected] = useState(null); // product being configured
  const [quantity, setQuantity] = useState('100');

  const debounceRef = useRef(null);

  async function search(q) {
    if (!q || q.length < 2) { setResults([]); return; }
    setLoading(true);
    setError('');
    try {
      const url = `${API_BASE}?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=15&fields=product_name,nutriments,code`;
      const res  = await fetch(url);
      if (!res.ok) throw new Error('Network error');
      const data = await res.json();
      setResults((data.products || []).map(parseProduct));
    } catch {
      setError('Could not reach the food database. Check your connection.');
    } finally {
      setLoading(false);
    }
  }

  function handleQueryChange(e) {
    const val = e.target.value;
    setQuery(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(val), 500);
  }

  function handleSelect(product) {
    setSelected(product);
    setQuantity('100');
  }

  function handleAdd() {
    const qty   = parseFloat(quantity) || 100;
    const ratio = qty / 100;
    const entry = {
      id:       `food_${Date.now()}`,
      name:     selected.name,
      quantity: qty,
      calories: Math.round(selected.per100.calories * ratio),
      protein:  Math.round(selected.per100.protein  * ratio * 10) / 10,
      carbs:    Math.round(selected.per100.carbs    * ratio * 10) / 10,
      fat:      Math.round(selected.per100.fat      * ratio * 10) / 10,
    };
    onAdd(entry);
    setSelected(null);
    setQuery('');
    setResults([]);
  }

  // ── Add quantity screen ────────────────────────────────────────────
  if (selected) {
    const qty   = parseFloat(quantity) || 100;
    const ratio = qty / 100;
    const cal   = Math.round(selected.per100.calories * ratio);
    const pro   = Math.round(selected.per100.protein  * ratio * 10) / 10;
    const carb  = Math.round(selected.per100.carbs    * ratio * 10) / 10;
    const fat   = Math.round(selected.per100.fat      * ratio * 10) / 10;

    return (
      <div className="fixed inset-0 z-50 bg-white flex flex-col animate-slide-up">
        <div className="px-5 pt-12 pb-4 shadow-sm flex justify-between items-center">
          <h2 className="font-bold text-xl text-gray-900">Add Food</h2>
          <button
            onClick={() => setSelected(null)}
            className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center"
          >
            <X size={18} className="text-gray-600" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-5">
          <p className="font-semibold text-gray-800 mb-1 leading-snug">{selected.name}</p>
          <p className="text-xs text-gray-400 mb-6">Per 100 g: {selected.per100.calories} kcal · P {selected.per100.protein}g · C {selected.per100.carbs}g · F {selected.per100.fat}g</p>

          <label className="text-sm font-bold text-gray-700 block mb-2">Quantity (grams)</label>
          <input
            type="number"
            inputMode="decimal"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-full border-2 border-gray-200 rounded-2xl px-5 py-4 text-2xl font-semibold text-gray-900 focus:border-blue-500 focus:outline-none mb-6"
            autoFocus
          />

          {/* Macro preview */}
          <div className="bg-gray-50 rounded-2xl p-4">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">For {qty}g</p>
            <div className="flex gap-2 justify-between">
              <MacroBadge label="Cal"     value={cal}  unit="kcal" color="bg-orange-400" />
              <MacroBadge label="Protein" value={pro}  unit="g"    color="bg-blue-500" />
              <MacroBadge label="Carbs"   value={carb} unit="g"    color="bg-yellow-400" />
              <MacroBadge label="Fat"     value={fat}  unit="g"    color="bg-red-400" />
            </div>
          </div>
        </div>

        <div className="px-5 py-4 bg-white border-t border-gray-100 pb-safe">
          <button
            onClick={handleAdd}
            className="w-full bg-green-500 text-white font-bold rounded-2xl py-4 flex items-center justify-center gap-2 active:opacity-80"
          >
            <Plus size={18} />
            Add to Today's Log
          </button>
        </div>
      </div>
    );
  }

  // ── Search screen ──────────────────────────────────────────────────
  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col animate-slide-up">
      <div className="px-5 pt-12 pb-4 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-bold text-xl text-gray-900">Food Search</h2>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center active:bg-gray-200"
          >
            <X size={18} className="text-gray-600" />
          </button>
        </div>

        <div className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          {loading && (
            <Loader2 size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-400 animate-spin" />
          )}
          <input
            type="text"
            placeholder="Search for a food…"
            value={query}
            onChange={handleQueryChange}
            autoFocus
            className="w-full bg-gray-100 rounded-xl pl-10 pr-10 py-3 text-sm text-gray-800 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-4">
        {error && (
          <div className="flex items-center gap-2 bg-red-50 rounded-xl p-4 mb-4">
            <AlertCircle size={16} className="text-red-400 shrink-0" />
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {results.length === 0 && !loading && query.length > 1 && (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">🍽</p>
            <p className="text-gray-500 font-medium">No results for "{query}"</p>
            <p className="text-sm text-gray-400 mt-1">Try a different search term</p>
          </div>
        )}

        {results.length === 0 && !loading && query.length <= 1 && (
          <div className="text-center py-16 text-gray-400">
            <Search size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">Type to search Open Food Facts</p>
          </div>
        )}

        {results.map((product) => (
          <button
            key={product.id}
            onClick={() => handleSelect(product)}
            className="w-full bg-white rounded-2xl shadow-sm p-4 mb-3 text-left active:bg-gray-50 transition-colors border border-gray-100"
          >
            <p className="font-semibold text-gray-800 text-sm leading-snug mb-2">{product.name}</p>
            <div className="flex gap-2 flex-wrap">
              <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium">
                {product.per100.calories} kcal
              </span>
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                P {product.per100.protein}g
              </span>
              <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-medium">
                C {product.per100.carbs}g
              </span>
              <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">
                F {product.per100.fat}g
              </span>
              <span className="text-xs text-gray-400">per 100g</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
