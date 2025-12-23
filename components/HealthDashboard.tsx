
import React, { useState, useEffect, useMemo, memo, useCallback } from 'react';
import { WellnessPlan, UserProfile, Reminder, HistoryEntry, SectionType, LoggedFood, VideoResource } from '../types';
import { getBMICategory, calculateBMI, getYoutubeThumbnail, getYoutubeEmbedUrl } from '../utils';
import { KNOWLEDGE_BYTES } from '../data/knowledgeBytes';
import { CELEBRITIES } from '../data/celebrities';
import MealLogger from './MealLogger';

interface Props {
  plan: WellnessPlan | null;
  profile: UserProfile;
  reminders: Reminder[];
  history: HistoryEntry[];
  streak: number;
  onCompleteReminder: (id: string) => void;
  onCompleteExercise: (name: string) => void;
  onAddFood: (food: Omit<LoggedFood, 'id' | 'timestamp'>) => void;
  onDeleteFood: (id: string) => void;
  onLogWater: (amount: number) => void;
  onDeleteWater: (id: string) => void;
  onUpdateMetrics?: (weight: number, height: number) => void;
  onEditProfile?: () => void;
}

// Optimized Summary Card with React.memo
const SummaryCard = memo(({ label, value, sub, icon, color, onClick, loading, scoreColor }: any) => (
  <button 
    onClick={onClick} 
    className={`text-left group bg-white dark:bg-slate-900 p-5 rounded-[1.8rem] shadow-xl border border-slate-100 dark:border-slate-800 transition-all hover:translate-y-[-4px] active:scale-95 animate-gpu ${loading ? 'opacity-70 pointer-events-none' : ''}`}
  >
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-4 shadow-sm transition-transform group-hover:scale-110 ${color}`}>
      {loading ? <div className="w-5 h-5 skeleton rounded-full" /> : icon}
    </div>
    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{label}</p>
    {loading ? (
      <div className="h-6 skeleton rounded-md w-3/4" />
    ) : (
      <p className={`text-lg font-black tracking-tight leading-none ${scoreColor || 'text-slate-800 dark:text-slate-100'}`}>{value}</p>
    )}
    {loading ? (
      <div className="h-3 skeleton rounded-md w-1/2 mt-2" />
    ) : (
      <p className="text-[9px] font-bold text-slate-400 uppercase mt-1 opacity-60 truncate">{sub}</p>
    )}
  </button>
));

const SectionHeader = memo(({ icon, title, subtitle, description, color, onBack }: any) => (
  <div className="mb-6">
    <div className="flex items-center gap-4 mb-3">
      {onBack && (
        <button onClick={onBack} className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center text-slate-500 hover:text-emerald-500 transition-all shrink-0">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7"/></svg>
        </button>
      )}
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-lg shrink-0 ${color}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 tracking-tight leading-none mb-0.5 truncate">{title}</h3>
        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{subtitle}</p>
      </div>
    </div>
    {description && (
      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed pl-14 max-w-2xl">
        {description}
      </p>
    )}
  </div>
));

const HealthDashboard: React.FC<Props> = ({ 
  plan, profile, reminders, history, onCompleteReminder, onCompleteExercise, onAddFood, onDeleteFood, onLogWater, onDeleteWater, onUpdateMetrics, onEditProfile
}) => {
  const [activeSection, setActiveSection] = useState<SectionType>('home');
  const [isLoggingMeal, setIsLoggingMeal] = useState(false);
  const [isScoreOpen, setIsScoreOpen] = useState(false);
  const [isBMIModalOpen, setIsBMIModalOpen] = useState(false);
  const [activeVideo, setActiveVideo] = useState<VideoResource | null>(null);
  const [mealPreference, setMealPreference] = useState<'veg' | 'nonVeg'>(
    profile.dietaryPreference === 'nonVeg' ? 'nonVeg' : 'veg'
  );
  
  // Rotating content indexes
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [byteIndex, setByteIndex] = useState(0);

  // States for live BMI recalculation in modal
  const [tempWeight, setTempWeight] = useState(profile.weight.toString());
  const [tempHeight, setTempHeight] = useState(profile.height.toString());

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const todayEntry = useMemo(() => history.find(e => e.date === todayStr), [history, todayStr]);
  const loggedToday = todayEntry?.loggedCalories || 0;
  const loggedFoods = todayEntry?.loggedFoods || [];
  const waterConsumed = todayEntry?.waterConsumed || 0;
  const waterLogs = todayEntry?.waterLogs || [];
  
  const bmiData = useMemo(() => plan ? getBMICategory(plan.bmi) : null, [plan]);
  const caloriePercent = useMemo(() => plan ? Math.min(100, (loggedToday / plan.dailyCalorieTarget) * 100) : 0, [plan, loggedToday]);
  const waterPercent = useMemo(() => plan ? Math.min(100, (waterConsumed / plan.hydrationGoal) * 100) : 0, [plan, waterConsumed]);

  const scorePillars = useMemo(() => {
    if (!plan) return [];
    return [
      { label: 'Hydration Goal', done: waterConsumed >= plan.hydrationGoal, icon: '💧', pending: `${(plan.hydrationGoal - waterConsumed).toFixed(1)}L left`, key: 'hydration' },
      { label: 'Calorie Goal', done: loggedToday >= plan.dailyCalorieTarget, icon: '🔋', pending: `${plan.dailyCalorieTarget - loggedToday} kcal left`, key: 'calories' },
      { label: 'Daily Workout', done: plan.exercises.length > 0 && plan.exercises.every(ex => ex.isCompleted), icon: '💪', pending: `${plan.exercises.filter(ex => !ex.isCompleted).length} left`, key: 'fitness' },
      { label: 'Sync Reminders', done: reminders.length > 0 && reminders.every(r => r.isCompleted), icon: '⏰', pending: `${reminders.filter(r => !r.isCompleted).length} left`, key: 'alerts' }
    ];
  }, [plan, waterConsumed, loggedToday, reminders]);

  const currentScore = useMemo(() => scorePillars.filter(p => p.done).length, [scorePillars]);

  const getSectionPreview = (type: SectionType) => {
    if (!plan) return "...";
    switch(type) {
      case 'calories': return `Fuel Status: ${loggedToday}/${plan.dailyCalorieTarget} kcal. Manage your intake and view custom meal suggestions.`;
      case 'fitness': return `Movement: ${plan.exercises.filter(e => e.isCompleted).length}/${plan.exercises.length} complete. Access your specific routine and video guides.`;
      case 'alerts': return `Daily Pulse: ${reminders.filter(r => !r.isCompleted).length} pending. Stay on track with hydration, meals, and exercise pings.`;
      case 'intelligence': return `Brain Fuel: Scientific insights on ${profile.goal.replace('_', ' ')} and optimization tips curated for you.`;
      case 'hydration': return `Fluid Intake: ${waterConsumed.toFixed(1)}L logged. Track your hydration goal and cellular performance today.`;
      default: return '';
    }
  };

  const getSectionFullDescription = (type: SectionType) => {
    switch(type) {
      case 'calories': return "Detailed tracking of your metabolic fuel. Monitor daily consumption against your targeted baseline and follow elite meal strategies.";
      case 'fitness': return "Your specialized movement protocol. Access video guides for every exercise and track your daily strength and endurance progress.";
      case 'alerts': return "Bio-rhythm synchronization portal. Check off scheduled wellness activities to maintain consistency in your physical journey.";
      case 'intelligence': return "The scientific foundation of your plan. Peer-reviewed research and actionable insights tailored to your primary biological goals.";
      case 'hydration': return "Optimizing cellular fluid levels. Track individual water logs and ensure you hit your total daily hydration reservoir target.";
      default: return "";
    }
  };

  useEffect(() => {
    const timer = setInterval(() => setQuoteIndex(prev => (prev + 1) % CELEBRITIES.length), 10000);
    const byteTimer = setInterval(() => setByteIndex(prev => (prev + 1) % KNOWLEDGE_BYTES.length), 15000);
    return () => { clearInterval(timer); clearInterval(byteTimer); };
  }, []);

  useEffect(() => {
    if (isBMIModalOpen) {
      setTempWeight(profile.weight.toString());
      setTempHeight(profile.height.toString());
    }
  }, [isBMIModalOpen, profile.weight, profile.height]);

  const navigateTo = useCallback((section: SectionType) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleUpdateMetricsInternal = () => {
    const w = parseFloat(tempWeight);
    const h = parseFloat(tempHeight);
    if (!isNaN(w) && !isNaN(h) && onUpdateMetrics) {
      onUpdateMetrics(w, h);
      setIsBMIModalOpen(false);
    }
  };

  const calculatedBMILive = useMemo(() => {
    const w = parseFloat(tempWeight);
    const h = parseFloat(tempHeight);
    if (isNaN(w) || isNaN(h) || h === 0) return 0;
    return calculateBMI(w, h);
  }, [tempWeight, tempHeight]);

  const liveBMIData = useMemo(() => getBMICategory(calculatedBMILive), [calculatedBMILive]);

  return (
    <div className="max-w-4xl mx-auto w-full px-2 animate-gpu pb-24">
      {/* Header Profile Section */}
      {activeSection === 'home' && (
        <div className="mb-6 flex items-center gap-5">
          {profile.profilePic ? (
            <div className="w-20 h-20 rounded-[1.8rem] overflow-hidden shadow-xl border-2 border-white dark:border-slate-800 shrink-0">
              <img src={profile.profilePic} className="w-full h-full object-cover" alt={profile.name} loading="eager" />
            </div>
          ) : (
            <div className="w-20 h-20 rounded-[1.8rem] skeleton shrink-0" />
          )}
          <div>
            <h1 className="text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight leading-tight">
              Hi <span className="text-emerald-600">{profile.name}</span>, <br/>
              Your custom plan
            </h1>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1.5 opacity-60">High-performance wellness protocol</p>
          </div>
        </div>
      )}

      {/* Hero Quote */}
      {activeSection === 'home' && (
        <section className="mb-8 relative overflow-hidden rounded-[2.5rem] bg-slate-900 text-white p-8 md:p-10 shadow-2xl border-b-4 border-emerald-500 group min-h-[220px]">
          <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/10 blur-[100px] rounded-full -mr-20 -mt-20" />
          <div className="relative z-10 text-center md:text-left">
            <div className="text-3xl text-emerald-500 mb-2 opacity-40 font-serif">“</div>
            <h2 className="text-lg md:text-xl font-black italic mb-6 leading-relaxed opacity-95 tracking-tight max-w-2xl">
              {CELEBRITIES[quoteIndex].quote}
            </h2>
            <div className="flex flex-row items-center gap-3 justify-center md:justify-start">
              <span className="text-[11px] font-black text-emerald-400 uppercase tracking-[0.2em]">{CELEBRITIES[quoteIndex].name}</span>
              <span className="w-1 h-1 rounded-full bg-slate-700 shrink-0" />
              <span className="text-[10px] font-black opacity-30 uppercase tracking-widest">{CELEBRITIES[quoteIndex].role}</span>
            </div>
          </div>
        </section>
      )}

      {/* Grid Summaries */}
      {activeSection === 'home' && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="flex items-center gap-3 mb-4 px-1">
            <div className="w-1.5 h-6 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.3)]"></div>
            <h2 className="text-sm font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.2em]">Live Biomarkers</h2>
          </div>
          <section className="mb-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <SummaryCard label="BMI INDEX" value={plan?.bmi || '...'} sub={bmiData?.label || 'Calculating'} icon="⚖️" color="bg-indigo-50 text-indigo-600 dark:bg-indigo-900/20" onClick={() => setIsBMIModalOpen(true)} loading={!plan} />
            <SummaryCard label="RESERVOIR" value={plan ? `${waterConsumed.toFixed(1)}L` : '...'} sub="Hydration" icon="💧" color="bg-blue-50 text-blue-600 dark:bg-blue-900/20" onClick={() => navigateTo('hydration')} loading={!plan} />
            <SummaryCard label="NUTRITION" value={plan ? `${loggedToday} kcal` : '...'} sub={plan ? `Target: ${plan.dailyCalorieTarget}` : 'Target'} icon="🔋" color="bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20" onClick={() => navigateTo('calories')} loading={!plan} />
            <SummaryCard label="TODAY'S VITALITY SCORE" value={plan ? `${currentScore}/4` : '...'} sub="Habit Sync" icon="🌟" color="bg-orange-50 text-orange-600 dark:bg-orange-900/20" onClick={() => setIsScoreOpen(true)} loading={!plan} scoreColor={currentScore >= 3 ? 'text-emerald-500' : 'text-amber-500'} />
          </section>
        </div>
      )}

      {/* Navigation Links with Previews */}
      {activeSection === 'home' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
          {[
            { id: 'calories', title: 'Nutrition Portal', icon: '🔋' },
            { id: 'fitness', title: 'Fitness Hub', icon: '💪' },
            { id: 'alerts', title: 'Reminders', icon: '⏰' },
            { id: 'intelligence', title: 'Research Vault', icon: '🔬' }
          ].map((s) => (
            <button key={s.id} onClick={() => plan && navigateTo(s.id as SectionType)} disabled={!plan} className="group flex items-center justify-between p-5 bg-white dark:bg-slate-900 rounded-[1.5rem] border border-slate-100 dark:border-slate-800 shadow-xl hover:translate-x-1 transition-all text-left disabled:opacity-50">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl bg-slate-50 dark:bg-slate-800 group-hover:bg-emerald-500 group-hover:text-white transition-all shadow-inner`}>
                  {s.icon}
                </div>
                <div>
                  <h4 className="text-base font-black uppercase tracking-tight text-slate-800 dark:text-slate-100">{s.title}</h4>
                  <p className="text-[9px] text-slate-400 font-bold leading-relaxed mt-1 max-w-[200px]">{getSectionPreview(s.id as SectionType)}</p>
                </div>
              </div>
              <div className="text-slate-200 group-hover:text-emerald-500 transition-all text-lg shrink-0">→</div>
            </button>
          ))}
        </section>
      )}

      {/* Knowledge Byte Bar */}
      {activeSection === 'home' && plan && (
        <section className="mb-12">
          <div className="bg-indigo-950 text-white p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center gap-8 border-l-[12px] border-indigo-500 group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[100px] rounded-full -mr-32 -mt-32" />
            <div className="text-5xl shrink-0 opacity-40">🧠</div>
            <div className="relative z-10 transition-all duration-700">
              <p className="text-[9px] font-black uppercase text-indigo-400 tracking-[0.4em] mb-1.5">Biological Insight</p>
              <p className="text-lg font-bold leading-tight opacity-90 italic">"{KNOWLEDGE_BYTES[byteIndex]}"</p>
            </div>
          </div>
        </section>
      )}

      {/* NUTRITION SUB-SECTION */}
      {activeSection === 'calories' && plan && (
        <div className="animate-in slide-in-from-bottom-8 duration-300 pb-10">
          <SectionHeader 
            icon="🔋" 
            title="Nutrition Portal" 
            subtitle="Strategic Metabolism Support" 
            description={getSectionFullDescription('calories')}
            color="bg-emerald-500 text-white" 
            onBack={() => navigateTo('home')} 
          />
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8">
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-[2rem] shadow-xl border border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between mb-6">
                <h4 className="text-lg font-black">Daily Budget</h4>
                <div className="flex flex-col items-center gap-1.5 min-w-[64px]">
                  <button onClick={() => setIsLoggingMeal(true)} className="p-2 bg-emerald-600 text-white rounded-lg shadow-lg active:scale-90 transition-all">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"/></svg>
                  </button>
                  <span className="text-[8px] font-black text-emerald-600 uppercase tracking-widest text-center whitespace-nowrap">Log your foods</span>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                   <div>
                     <p className="text-[9px] font-black uppercase text-slate-400">Consumption</p>
                     <p className="text-3xl font-black text-emerald-600">{loggedToday} <span className="text-xs opacity-40">kcal</span></p>
                   </div>
                   <div className="text-right">
                     <p className="text-[9px] font-black uppercase text-slate-400">Target</p>
                     <p className="text-lg font-black opacity-30">{plan.dailyCalorieTarget}</p>
                   </div>
                </div>
                <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                   <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${caloriePercent}%` }}></div>
                </div>
              </div>
            </div>
            <div className="lg:col-span-3 bg-white dark:bg-slate-900 p-6 rounded-[2rem] shadow-xl border border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between mb-6">
                <h4 className="text-lg font-black">Meal Strategy</h4>
                <div className="flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg">
                  <button onClick={() => setMealPreference('veg')} className={`px-4 py-1 rounded-md text-[8px] font-black uppercase transition-all ${mealPreference === 'veg' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-400'}`}>VEG</button>
                  <button onClick={() => setMealPreference('nonVeg')} className={`px-4 py-1 rounded-md text-[8px] font-black uppercase transition-all ${mealPreference === 'nonVeg' ? 'bg-rose-500 text-white shadow-sm' : 'text-slate-400'}`}>NON</button>
                </div>
              </div>
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                {plan.meals.map((meal, i) => {
                  const option = mealPreference === 'veg' ? meal.veg : meal.nonVeg;
                  return (
                    <div key={i} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border-2 border-transparent hover:border-emerald-500/10 transition-all">
                      <div className="flex justify-between items-center mb-0.5">
                        <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">{meal.time}</span>
                        <span className="text-[10px] font-black opacity-40">{option.calories} kcal</span>
                      </div>
                      <p className="text-sm font-black text-slate-800 dark:text-slate-100 mb-0.5">{option.name}</p>
                      <p className="text-[9px] text-slate-400 font-medium leading-relaxed italic">{option.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-xl border border-slate-100 dark:border-slate-800 animate-in fade-in duration-500">
            <h4 className="text-lg font-black mb-6">Recent Nutrient Log</h4>
            {loggedFoods.length === 0 ? (
              <div className="text-center py-10 opacity-40">
                <span className="text-4xl block mb-2">🍽️</span>
                <p className="text-xs font-bold uppercase tracking-widest">No nutrients recorded for today yet</p>
                <button onClick={() => setIsLoggingMeal(true)} className="mt-4 text-[10px] font-black text-emerald-500 uppercase underline">Add your first entry</button>
              </div>
            ) : (
              <div className="space-y-3">
                {loggedFoods.map(f => (
                  <div key={f.id} className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-800 rounded-xl group transition-all hover:bg-slate-100 dark:hover:bg-slate-700">
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">{f.name}</span>
                      <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{f.timestamp}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-black text-emerald-600 text-sm">+{f.calories} kcal</span>
                      <button onClick={() => onDeleteFood(f.id)} className="p-1.5 text-rose-300 hover:text-rose-500 transition-colors">✕</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* HYDRATION SUB-SECTION */}
      {activeSection === 'hydration' && plan && (
        <div className="animate-in slide-in-from-bottom-8 duration-300 pb-10">
          <SectionHeader 
            icon="💧" 
            title="Fluid Reservoir" 
            subtitle="Cellular Hydration" 
            description={getSectionFullDescription('hydration')}
            color="bg-blue-500 text-white" 
            onBack={() => navigateTo('home')} 
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] shadow-2xl border border-slate-100 dark:border-slate-800 text-center">
              <div className="relative w-40 h-40 mx-auto mb-8">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="80" cy="80" r="74" stroke="currentColor" strokeWidth="10" fill="transparent" className="text-slate-100 dark:text-slate-800" />
                  <circle cx="80" cy="80" r="74" stroke="currentColor" strokeWidth="10" fill="transparent" strokeDasharray={464.95} strokeDashoffset={464.95 - (464.95 * waterPercent) / 100} className="text-blue-500 transition-all duration-1000" strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <p className="text-3xl font-black text-slate-800 dark:text-slate-100">{waterConsumed.toFixed(1)}L</p>
                  <p className="text-[8px] font-bold text-slate-400 uppercase">Goal: {plan.hydrationGoal}L</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[0.25, 0.5, 1.0].map(v => (
                  <button key={v} onClick={() => onLogWater(v)} className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/10 text-blue-600 font-black border-2 border-transparent hover:border-blue-500 transition-all text-xs">
                    +{v}L
                  </button>
                ))}
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden flex flex-col">
               <h4 className="text-lg font-black mb-6">Volume History</h4>
               <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar space-y-3">
                  {waterLogs.length === 0 ? (
                    <p className="text-slate-400 text-xs italic py-4">No records found for today.</p>
                  ) : (
                    waterLogs.map(l => (
                      <div key={l.id} className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                        <div className="flex items-center gap-3">
                          <span className="text-blue-500 text-xl">💧</span>
                          <span className="text-sm font-black">{l.amount}L <span className="text-[9px] text-slate-400 ml-1">{l.timestamp}</span></span>
                        </div>
                        <button onClick={() => onDeleteWater(l.id)} className="text-rose-300 hover:text-rose-500 px-2">✕</button>
                      </div>
                    ))
                  )}
               </div>
            </div>
          </div>
        </div>
      )}

      {/* FITNESS SUB-SECTION */}
      {activeSection === 'fitness' && plan && (
        <div className="animate-in slide-in-from-bottom-8 duration-300 pb-10">
          <SectionHeader 
            icon="💪" 
            title="Fitness Hub" 
            subtitle="Advanced Movement Protocol" 
            description={getSectionFullDescription('fitness')}
            color="bg-rose-500 text-white" 
            onBack={() => navigateTo('home')} 
          />
          <div className="space-y-6">
            <div className="bg-slate-900 text-white p-6 rounded-[2rem] shadow-xl flex items-center justify-between border-b-4 border-rose-500">
               <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.4em] text-rose-500 mb-1">Elite Sport Selection</p>
                  <h4 className="text-2xl font-black tracking-tight">{plan.sportsSuggestion}</h4>
               </div>
               <div className="text-4xl opacity-50">🏆</div>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {plan.exercises.map((ex, i) => (
                <div key={i} className={`p-6 rounded-[1.8rem] border-2 transition-all ${ex.isCompleted ? 'bg-slate-50 dark:bg-slate-800/20 border-emerald-500/20 opacity-60' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 shadow-xl'}`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-6">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg shadow-md ${ex.isCompleted ? 'bg-emerald-500 text-white' : 'bg-rose-50 dark:bg-rose-900/20 text-rose-500'}`}>
                        {ex.isCompleted ? '✓' : i + 1}
                      </div>
                      <div>
                        <h4 className="text-lg font-black text-slate-800 dark:text-slate-100">{ex.name}</h4>
                        <div className="flex gap-2 mt-1">
                          <span className="px-3 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-[8px] font-black uppercase text-slate-500">{ex.intensity}</span>
                          <span className="px-3 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-[8px] font-black uppercase text-slate-500">{ex.duration}</span>
                        </div>
                      </div>
                    </div>
                    <button onClick={() => onCompleteExercise(ex.name)} className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center transition-all ${ex.isCompleted ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-200'}`}>
                      {ex.isCompleted && '✓'}
                    </button>
                  </div>
                  <div className="pl-16 border-l-2 border-slate-100 dark:border-slate-800 py-1">
                    <p className="text-sm text-slate-600 dark:text-slate-400 italic">"{ex.description}"</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-xl border border-slate-100 dark:border-slate-800">
               <h4 className="text-xl font-black mb-6">Training Resources</h4>
               <div className="flex overflow-x-auto gap-4 pb-4 px-1 snap-x snap-mandatory custom-scrollbar no-scrollbar">
                 {plan.recommendedVideos.map((video, i) => {
                   const thumb = video.thumbnail || getYoutubeThumbnail(video.url);
                   return (
                     <button key={i} onClick={() => setActiveVideo(video)} className="block shrink-0 w-64 snap-center group bg-slate-50 dark:bg-slate-800 rounded-2xl overflow-hidden hover:ring-2 ring-emerald-500 transition-all border border-slate-100 dark:border-slate-700 text-left">
                       <div className="aspect-video bg-slate-200 dark:bg-slate-700 relative flex items-center justify-center overflow-hidden">
                          {thumb ? <img src={thumb} className="w-full h-full object-cover transition-transform group-hover:scale-105" alt={video.title} loading="lazy" /> : <div className="text-4xl opacity-20">📺</div>}
                          <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
                             <div className="w-12 h-12 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">
                                <svg className="w-6 h-6 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                             </div>
                          </div>
                       </div>
                       <div className="p-4">
                         <h5 className="font-bold text-slate-800 dark:text-slate-100 text-xs leading-snug mb-1 line-clamp-1">{video.title}</h5>
                         <p className="text-[8px] font-black uppercase text-slate-400">{video.channel || 'Wellness Hub'}</p>
                       </div>
                     </button>
                   );
                 })}
               </div>
            </div>
          </div>
        </div>
      )}

      {/* ALERTS SUB-SECTION */}
      {activeSection === 'alerts' && (
        <div className="animate-in slide-in-from-bottom-8 duration-300 pb-10">
          <SectionHeader 
            icon="⏰" 
            title="Reminders" 
            subtitle="Biological Rhythm Sync" 
            description={getSectionFullDescription('alerts')}
            color="bg-amber-500 text-white" 
            onBack={() => navigateTo('home')} 
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reminders.map((r) => (
              <button 
                key={r.id} 
                onClick={() => onCompleteReminder(r.id)}
                className={`flex items-center justify-between p-6 rounded-[2rem] border-2 transition-all ${r.isCompleted ? 'bg-slate-100 border-transparent opacity-60' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 shadow-xl hover:translate-y-[-2px]'}`}
              >
                <div className="flex items-center gap-5">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-sm ${r.isCompleted ? 'bg-slate-200 text-slate-400' : 'bg-amber-50 dark:bg-amber-900/30 text-amber-500'}`}>
                    {r.type === 'water' ? '💧' : r.type === 'exercise' ? '💪' : r.type === 'sport' ? '🎾' : '🍽️'}
                  </div>
                  <div className="text-left">
                    <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest block mb-0.5">{r.time}</span>
                    <h4 className="text-base font-black text-slate-800 dark:text-slate-100 leading-tight">{r.message}</h4>
                  </div>
                </div>
                <div className={`w-8 h-8 rounded-xl border-2 flex items-center justify-center shrink-0 transition-all ${r.isCompleted ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg' : 'border-slate-200 dark:border-slate-700'}`}>
                  {r.isCompleted && '✓'}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* INTELLIGENCE SUB-SECTION */}
      {activeSection === 'intelligence' && plan && (
        <div className="animate-in slide-in-from-bottom-8 duration-300 pb-10">
          <SectionHeader 
            icon="🔬" 
            title="Research Vault" 
            subtitle="Scientific Foundation" 
            description={getSectionFullDescription('intelligence')}
            color="bg-indigo-600 text-white" 
            onBack={() => navigateTo('home')} 
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {plan.tips.map((tip, i) => (
              <a key={i} href={tip.url} target="_blank" rel="noopener noreferrer" className="block p-6 bg-white dark:bg-slate-900 rounded-[2rem] shadow-xl border border-slate-100 dark:border-slate-800 hover:translate-y-[-2px] transition-all group">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl group-hover:scale-110 transition-transform">{tip.icon}</span>
                    <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">{tip.category}</span>
                  </div>
                  <span className="text-indigo-300 opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                </div>
                <h4 className="text-base font-black mb-2 group-hover:text-indigo-600 transition-colors tracking-tight leading-snug">{tip.title}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium line-clamp-2">{tip.content}</p>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* MODALS */}
      {isLoggingMeal && <MealLogger onLog={(kcal, name) => { onAddFood({ calories: kcal, name: name }); setIsLoggingMeal(false); }} onClose={() => setIsLoggingMeal(false)} />}
      
      {activeVideo && (
        <div className="fixed inset-0 z-[1006] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-lg" onClick={() => setActiveVideo(null)} />
          <div className="relative bg-white dark:bg-slate-900 w-full max-w-4xl rounded-[2rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-black tracking-tight truncate pr-8">{activeVideo.title}</h3>
              <button onClick={() => setActiveVideo(null)} className="w-10 h-10 flex items-center justify-center bg-slate-100 dark:bg-slate-800 rounded-xl font-bold">✕</button>
            </div>
            <div className="aspect-video bg-black">
              <iframe 
                src={getYoutubeEmbedUrl(activeVideo.url)} 
                className="w-full h-full" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}

      {isBMIModalOpen && (
        <div className="fixed inset-0 z-[1005] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xl" onClick={() => setIsBMIModalOpen(false)} />
          <div className="relative bg-white dark:bg-slate-900 w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden p-8 animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black">Body Metrics</h3>
              <button onClick={() => setIsBMIModalOpen(false)} className="w-10 h-10 flex items-center justify-center bg-slate-50 dark:bg-slate-800 rounded-xl">✕</button>
            </div>
            <div className={`p-8 rounded-3xl text-center mb-8 border-2 ${liveBMIData.border} ${liveBMIData.bg} transition-all duration-500`}>
              <h4 className={`text-5xl font-black ${liveBMIData.color}`}>{calculatedBMILive || plan?.bmi}</h4>
              <p className="text-base font-black uppercase mt-3 tracking-widest">{liveBMIData.label}</p>
            </div>
            <div className="space-y-4 mb-8">
              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">Height (cm)</label>
                <input type="text" inputMode="decimal" value={tempHeight} onChange={(e) => setTempHeight(e.target.value)} className="w-full px-5 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-emerald-500 outline-none transition-all font-black text-lg" />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">Weight (kg)</label>
                <input type="text" inputMode="decimal" value={tempWeight} onChange={(e) => setTempWeight(e.target.value)} className="w-full px-5 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-emerald-500 outline-none transition-all font-black text-lg" />
              </div>
            </div>
            <button onClick={handleUpdateMetricsInternal} className="w-full py-4 bg-emerald-600 text-white font-black rounded-2xl uppercase tracking-widest text-[10px] active:scale-95 shadow-xl">Update Metrics</button>
          </div>
        </div>
      )}

      {isScoreOpen && (
        <div className="fixed inset-0 z-[1005] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xl" onClick={() => setIsScoreOpen(false)} />
          <div className="relative bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden p-8 animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center mb-6 shrink-0">
              <h3 className="text-xl font-black">Vitality Breakdown</h3>
              <button onClick={() => setIsScoreOpen(false)} className="w-10 h-10 flex items-center justify-center bg-slate-50 dark:bg-slate-800 rounded-xl">✕</button>
            </div>
            
            {/* Scrollable content area for both parameters and calculation explanation */}
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-8">
              {/* Parameters section - always visible together */}
              <div className="space-y-3">
                {scorePillars.map((p, i) => (
                  <div key={i} className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all text-left ${p.done ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500/20' : 'bg-slate-50 dark:bg-slate-800 border-transparent'}`}>
                    <div className="flex items-center gap-4">
                      <span className="text-2xl">{p.icon}</span>
                      <div>
                        <p className="text-sm font-black">{p.label}</p>
                        {!p.done && <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{p.pending}</p>}
                      </div>
                    </div>
                    {p.done && <span className="text-emerald-500 font-black text-xl">✓</span>}
                  </div>
                ))}
              </div>
              
              {/* Calculation explanation - scrolls with parameters if needed, but no independent scroll */}
              <div className="p-5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3 px-1 underline decoration-emerald-500 underline-offset-4">Calculation Explanation</h4>
                <ul className="space-y-2.5">
                  <li className="flex gap-2.5 text-[11px] font-medium text-slate-600 dark:text-slate-400 leading-snug">
                    <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center text-[10px] font-black shrink-0">1</span>
                    <span><strong>Water Points:</strong> You get a point when you've reached your total hydration goal for the day (e.g., {plan?.hydrationGoal}L).</span>
                  </li>
                  <li className="flex gap-2.5 text-[11px] font-medium text-slate-600 dark:text-slate-400 leading-snug">
                    <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 flex items-center justify-center text-[10px] font-black shrink-0">2</span>
                    <span><strong>Fuel Points:</strong> You earn this by logging enough food items to reach your daily calorie target.</span>
                  </li>
                  <li className="flex gap-2.5 text-[11px] font-medium text-slate-600 dark:text-slate-400 leading-snug">
                    <span className="w-5 h-5 rounded-full bg-rose-100 dark:bg-rose-900/30 text-rose-600 flex items-center justify-center text-[10px] font-black shrink-0">3</span>
                    <span><strong>Workout Points:</strong> These are unlocked only after you've marked all {plan?.exercises.length} of your daily exercises as completed.</span>
                  </li>
                  <li className="flex gap-2.5 text-[11px] font-medium text-slate-600 dark:text-slate-400 leading-snug">
                    <span className="w-5 h-5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-600 flex items-center justify-center text-[10px] font-black shrink-0">4</span>
                    <span><strong>Habit Points:</strong> You get this final point once all your scheduled lifestyle reminders have been checked off.</span>
                  </li>
                  <li className="flex gap-2.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 leading-snug pt-1 italic">
                    <span>In short: The score shows how many of your 4 major daily targets you've hit. 4/4 is a perfect day!</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {onEditProfile && activeSection === 'home' && (
        <div className="flex justify-center pb-8">
          <button onClick={onEditProfile} className="flex items-center gap-3 px-8 py-4 bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-emerald-600 hover:border-emerald-500 transition-all shadow-lg">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
            Edit Profile
          </button>
        </div>
      )}
    </div>
  );
};

export default memo(HealthDashboard);
