
import React, { useState, useEffect } from 'react';
import { UserProfile, WellnessPlan, Reminder, HistoryEntry, LoggedFood, LoggedWater } from './types';
import { generateWellnessPlan } from './geminiService';
import UserProfileForm from './components/UserProfileForm';
import HealthDashboard from './components/HealthDashboard';
import { exportHistoryToCSV, calculateBMI } from './utils';

const App: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [plan, setPlan] = useState<WellnessPlan | null>(null);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('vitalize_theme');
      return saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('vitalize_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('vitalize_theme', 'light');
    }
  }, [isDarkMode]);

  const generateReminders = (wellnessPlan: WellnessPlan) => {
    const newReminders: Reminder[] = [
      { id: 'w1', type: 'water', time: '08:00 AM', message: 'Morning Hydration: 500ml glass', isCompleted: false },
      { id: 'w2', type: 'water', time: '11:00 AM', message: 'Pre-Lunch Hydration: 500ml glass', isCompleted: false },
      { id: 'e1', type: 'exercise', time: '05:30 PM', message: `Exercise: ${wellnessPlan.exercises?.[0]?.name || 'Routine'}`, isCompleted: false },
      { id: 's1', type: 'sport', time: '07:00 PM', message: `Sport: ${wellnessPlan.sportsSuggestion}`, isCompleted: false },
      { id: 'w3', type: 'water', time: '08:30 PM', message: 'Final Daily Flush: 500ml glass', isCompleted: false },
    ];
    setReminders(newReminders);
  };

  const handleProfileSubmit = async (newProfile: UserProfile) => {
    setProfile(newProfile);
    setIsEditing(false);
    setError(null);
    setPlan(null);
    
    try {
      const result = await generateWellnessPlan(newProfile);
      setPlan(result);
      generateReminders(result);
      
      const today = new Date().toISOString().split('T')[0];
      const newEntry: HistoryEntry = {
        date: today,
        weight: newProfile.weight,
        bmi: result.bmi,
        completedExercises: [],
        loggedCalories: 0,
        loggedFoods: [],
        waterConsumed: 0,
        waterLogs: [],
        remindersCompletedCount: 0
      };

      setHistory(prev => {
        const filtered = prev.filter(e => e.date !== today);
        const updated = [...filtered, newEntry].slice(-30);
        localStorage.setItem('vitalize_history', JSON.stringify(updated));
        return updated;
      });

      localStorage.setItem('vitalize_profile', JSON.stringify(newProfile));
      localStorage.setItem('vitalize_plan', JSON.stringify(result));
    } catch (err) {
      setError('Biological data processing timeout. Please check your connection and try again.');
    }
  };

  const handleUpdateMetrics = (weight: number, height: number) => {
    if (!profile || !plan) return;
    const newBMI = calculateBMI(weight, height);
    const updatedProfile = { ...profile, weight, height };
    const updatedPlan = { ...plan, bmi: newBMI };
    
    setProfile(updatedProfile);
    setPlan(updatedPlan);
    localStorage.setItem('vitalize_profile', JSON.stringify(updatedProfile));
    localStorage.setItem('vitalize_plan', JSON.stringify(updatedPlan));

    const today = new Date().toISOString().split('T')[0];
    syncHistoryEntry(today, entry => ({
      ...entry,
      weight,
      bmi: newBMI
    }));
  };

  const syncHistoryEntry = (today: string, updateFn: (entry: HistoryEntry) => HistoryEntry) => {
    setHistory(prev => {
      const updated = prev.map(entry => entry.date === today ? updateFn(entry) : entry);
      localStorage.setItem('vitalize_history', JSON.stringify(updated));
      return updated;
    });
  };

  const handleAddFood = (food: Omit<LoggedFood, 'id' | 'timestamp'>) => {
    const today = new Date().toISOString().split('T')[0];
    const newFood: LoggedFood = {
      ...food,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    syncHistoryEntry(today, entry => {
      const newFoods = [...entry.loggedFoods, newFood];
      const newTotal = newFoods.reduce((sum, f) => sum + f.calories, 0);
      return { ...entry, loggedFoods: newFoods, loggedCalories: newTotal };
    });
  };

  const handleDeleteFood = (foodId: string) => {
    const today = new Date().toISOString().split('T')[0];
    syncHistoryEntry(today, entry => {
      const newFoods = entry.loggedFoods.filter(f => f.id !== foodId);
      const newTotal = newFoods.reduce((sum, f) => sum + f.calories, 0);
      return { ...entry, loggedFoods: newFoods, loggedCalories: newTotal };
    });
  };

  const handleLogWater = (amountL: number) => {
    const today = new Date().toISOString().split('T')[0];
    const newLog: LoggedWater = {
      id: Math.random().toString(36).substr(2, 9),
      amount: amountL,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    syncHistoryEntry(today, entry => {
      const newLogs = [...(entry.waterLogs || []), newLog];
      const newTotal = newLogs.reduce((sum, l) => sum + l.amount, 0);
      return { ...entry, waterLogs: newLogs, waterConsumed: newTotal };
    });
  };

  const handleDeleteWater = (logId: string) => {
    const today = new Date().toISOString().split('T')[0];
    syncHistoryEntry(today, entry => {
      const newLogs = (entry.waterLogs || []).filter(l => l.id !== logId);
      const newTotal = newLogs.reduce((sum, l) => sum + l.amount, 0);
      return { ...entry, waterLogs: newLogs, waterConsumed: newTotal };
    });
  };

  const handleCompleteReminder = (id: string) => {
    const today = new Date().toISOString().split('T')[0];
    setReminders(prev => {
      const updatedReminders = prev.map(r => r.id === id ? { ...r, isCompleted: !r.isCompleted } : r);
      const completedCount = updatedReminders.filter(r => r.isCompleted).length;
      
      syncHistoryEntry(today, entry => ({
        ...entry,
        remindersCompletedCount: completedCount
      }));
      
      return updatedReminders;
    });
  };

  const handleCompleteExercise = (exerciseName: string) => {
    if (!plan) return;
    const updatedExercises = plan.exercises.map(ex => 
      ex.name === exerciseName ? { ...ex, isCompleted: !ex.isCompleted } : ex
    );
    const updatedPlan = { ...plan, exercises: updatedExercises };
    setPlan(updatedPlan);
    localStorage.setItem('vitalize_plan', JSON.stringify(updatedPlan));

    const today = new Date().toISOString().split('T')[0];
    syncHistoryEntry(today, entry => {
      const completed = entry.completedExercises || [];
      const isAlreadyCompleted = completed.includes(exerciseName);
      const newCompleted = isAlreadyCompleted 
        ? completed.filter(name => name !== exerciseName)
        : [...completed, exerciseName];
      return { ...entry, completedExercises: newCompleted };
    });
  };

  const handleExportCSV = () => {
    exportHistoryToCSV(history);
  };

  const resetData = () => {
    if (confirm("Reset all health data? This cannot be undone.")) {
      setProfile(null);
      setPlan(null);
      setReminders([]);
      setHistory([]);
      setIsEditing(false);
      localStorage.clear();
      localStorage.setItem('vitalize_theme', isDarkMode ? 'dark' : 'light');
    }
  };

  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem('vitalize_profile');
      const savedPlan = localStorage.getItem('vitalize_plan');
      const savedHistory = localStorage.getItem('vitalize_history');

      if (savedProfile && savedPlan) {
        const parsedPlan = JSON.parse(savedPlan);
        setProfile(JSON.parse(savedProfile));
        setPlan(parsedPlan);
        generateReminders(parsedPlan);
      }
      if (savedHistory) setHistory(JSON.parse(savedHistory));
    } catch (e) {
      localStorage.clear();
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-all duration-500 pb-24 relative overflow-x-hidden">
      <nav className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl border-b border-slate-100 dark:border-slate-800 sticky top-0 z-[100] transition-all h-16">
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => !profile && window.location.reload()}>
            <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-400 rounded-xl flex items-center justify-center text-white font-black text-lg shadow-lg">V</div>
            <span className="text-xl font-black tracking-tighter text-slate-800 dark:text-slate-100">Vitalize<span className="text-emerald-500">AI</span></span>
          </div>
          
          <div className="flex items-center gap-4">
            <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-emerald-500 transition-all">
              {isDarkMode ? '☀️' : '🌙'}
            </button>
            {profile && (
              <div className="flex items-center gap-3 border-l border-slate-100 dark:border-slate-800 pl-4">
                <button onClick={handleExportCSV} className="hidden sm:block text-[9px] font-black uppercase text-emerald-500">Export</button>
                <button onClick={resetData} className="hidden sm:block text-[9px] font-black uppercase text-rose-500">Reset</button>
              </div>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 pt-8 relative z-10">
        {error ? (
          <div className="max-w-md mx-auto bg-white dark:bg-slate-900 p-10 rounded-[3rem] text-center shadow-2xl">
            <p className="text-slate-800 dark:text-slate-100 font-black text-xl mb-6">{error}</p>
            <button onClick={() => setError(null)} className="w-full bg-rose-600 text-white font-black py-4 rounded-2xl shadow-xl">Retry</button>
          </div>
        ) : (!profile || isEditing) ? (
          <UserProfileForm onSubmit={handleProfileSubmit} initialData={profile || undefined} />
        ) : (
          <HealthDashboard 
            plan={plan} 
            profile={profile} 
            reminders={reminders} 
            history={history}
            streak={0}
            onCompleteReminder={handleCompleteReminder} 
            onCompleteExercise={handleCompleteExercise}
            onAddFood={handleAddFood}
            onDeleteFood={handleDeleteFood}
            onLogWater={handleLogWater}
            onDeleteWater={handleDeleteWater}
            onUpdateMetrics={handleUpdateMetrics}
            onEditProfile={() => setIsEditing(true)}
          />
        )}
      </main>
    </div>
  );
};

export default App;
