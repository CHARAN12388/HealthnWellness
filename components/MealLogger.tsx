
import React, { useState } from 'react';
import { FOOD_DATABASE } from '../data/foods';
import { FoodItem } from '../types';

interface Props {
  onLog: (calories: number, name: string) => void;
  onClose: () => void;
}

type MealType = 'Breakfast' | 'Lunch' | 'Snacks' | 'Dinner';

const MealLogger: React.FC<Props> = ({ onLog, onClose }) => {
  const [mode, setMode] = useState<'selection' | 'manual'>('selection');
  const [mealType, setMealType] = useState<MealType>('Breakfast');
  const [manualKcal, setManualKcal] = useState<string>('');
  const [manualName, setManualName] = useState<string>('');
  const [selectedFoodId, setSelectedFoodId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [search, setSearch] = useState<string>('');

  const filteredFoods = FOOD_DATABASE.filter(f => 
    f.name.toLowerCase().includes(search.toLowerCase()) || 
    f.cuisine.toLowerCase().includes(search.toLowerCase())
  );

  const selectedFood = FOOD_DATABASE.find(f => f.id === selectedFoodId);

  // Fix: Defined handleSelectFood to manage food selection state
  const handleSelectFood = (food: FoodItem) => {
    setSelectedFoodId(food.id);
    setQuantity(1);
  };

  const handleLog = () => {
    if (mode === 'manual') {
      const kcal = parseInt(manualKcal);
      if (kcal > 0) {
        onLog(kcal, `${mealType}: ${manualName || 'Custom Entry'}`);
      }
    } else {
      if (selectedFood) {
        onLog(selectedFood.calories * quantity, `${mealType}: ${selectedFood.name}`);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[1001] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-md" onClick={onClose} />
      
      <div className="relative bg-white dark:bg-slate-900 w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 max-h-[95vh] flex flex-col">
        <div className="p-8 md:p-10 flex flex-col h-full overflow-y-auto custom-scrollbar">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Food Portal</h3>
              <p className="text-emerald-500 text-[10px] font-black uppercase tracking-widest">Select your nutrient source</p>
            </div>
            <button onClick={onClose} className="p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl text-slate-400 hover:text-rose-500 transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>

          <div className="space-y-6">
            {/* Meal Type Selector */}
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 mb-3 block">For Which Meal?</label>
              <div className="grid grid-cols-4 gap-2">
                {(['Breakfast', 'Lunch', 'Snacks', 'Dinner'] as MealType[]).map(t => (
                  <button
                    key={t}
                    onClick={() => setMealType(t)}
                    className={`py-2 px-1 rounded-xl text-[9px] font-black uppercase transition-all border-2 ${mealType === t ? 'bg-emerald-500 text-white border-emerald-500 shadow-md' : 'bg-slate-50 dark:bg-slate-800 text-slate-400 border-transparent'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex p-1.5 bg-slate-100 dark:bg-slate-800 rounded-2xl shadow-inner">
              <button onClick={() => setMode('selection')} className={`flex-1 py-2.5 text-[10px] font-black rounded-xl transition-all ${mode === 'selection' ? 'bg-white dark:bg-slate-700 shadow-xl text-emerald-600' : 'text-slate-400'}`}>DATABASE</button>
              <button onClick={() => setMode('manual')} className={`flex-1 py-2.5 text-[10px] font-black rounded-xl transition-all ${mode === 'manual' ? 'bg-white dark:bg-slate-700 shadow-xl text-emerald-600' : 'text-slate-400'}`}>MANUAL</button>
            </div>

            {mode === 'selection' ? (
              <div className="space-y-4">
                <input type="text" placeholder="Search foods or cuisines..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full px-5 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-emerald-500 outline-none transition-all font-bold text-sm" />
                <div className="max-h-48 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                  {filteredFoods.map(food => (
                    <button key={food.id} onClick={() => handleSelectFood(food)} className={`w-full p-4 rounded-2xl border-2 flex items-center justify-between transition-all ${selectedFoodId === food.id ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : 'border-transparent bg-slate-50 dark:bg-slate-800 hover:bg-slate-100'}`}>
                      <div className="text-left">
                        <p className="text-sm font-black text-slate-800 dark:text-slate-100">{food.name}</p>
                        <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{food.cuisine}</p>
                      </div>
                      <p className="text-xs font-black text-emerald-500">{food.calories} kcal</p>
                    </button>
                  ))}
                </div>

                {selectedFood && (
                  <div className="bg-emerald-50 dark:bg-emerald-900/10 p-5 rounded-2xl border border-emerald-100 dark:border-emerald-800 animate-in slide-in-from-top-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 flex items-center justify-center font-black shadow-sm">-</button>
                        <span className="text-lg font-black">{quantity}</span>
                        <button onClick={() => setQuantity(quantity + 1)} className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 flex items-center justify-center font-black shadow-sm">+</button>
                      </div>
                      <span className="text-xl font-black text-emerald-600">{selectedFood.calories * quantity} <span className="text-[10px] opacity-60">kcal</span></span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-1">
                   <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">Item Name</label>
                   <input type="text" placeholder="E.g. Protien Shake" value={manualName} onChange={(e) => setManualName(e.target.value)} className="w-full px-5 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-emerald-500 outline-none transition-all font-black text-sm" />
                </div>
                <div className="space-y-1">
                   <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">Calories (kcal)</label>
                   <input type="number" placeholder="0" value={manualKcal} onChange={(e) => setManualKcal(e.target.value)} className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-emerald-500 outline-none transition-all font-black text-2xl" />
                </div>
              </div>
            )}

            <button onClick={handleLog} className="w-full mt-4 bg-emerald-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-emerald-500/10 hover:scale-[1.02] active:scale-[0.98] transition-all uppercase tracking-widest text-xs">Record Nutrient Entry</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MealLogger;
