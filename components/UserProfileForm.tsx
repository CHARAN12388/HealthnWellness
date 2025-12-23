import React, { useState, useRef } from 'react';
import { UserProfile, ActivityLevel, Goal, DietaryPreference } from '../types';
import { AVATARS } from '../data/avatars';

interface Props {
  onSubmit: (profile: UserProfile) => void;
  initialData?: UserProfile;
}

interface FormState extends Omit<UserProfile, 'age' | 'height' | 'weight' | 'targetWeight'> {
  age: string;
  height: string;
  weight: string;
  targetWeight: string;
}

const InputWrapper = ({ icon, label, children }: { icon: React.ReactNode, label: string, children: React.ReactNode }) => (
  <div className="space-y-1.5 group">
    <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-slate-400 px-0.5 tracking-wider transition-colors group-focus-within:text-emerald-600">
      {icon}
      {label}
    </label>
    {children}
  </div>
);

const SelectionCard = ({ 
  isSelected, 
  onClick, 
  icon, 
  title, 
  subtitle,
  smallIcon = false
}: { 
  isSelected: boolean; 
  onClick: () => void; 
  icon: string; 
  title: string; 
  subtitle?: string;
  smallIcon?: boolean;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex items-center gap-3 p-3.5 rounded-2xl border-2 transition-all text-left group w-full ${
      isSelected 
        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 shadow-lg shadow-emerald-500/5' 
        : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-200 dark:hover:border-emerald-800'
    }`}
  >
    <div className={`${smallIcon ? 'w-8 h-8 text-lg' : 'w-10 h-10 text-xl'} rounded-xl flex items-center justify-center transition-all shadow-sm shrink-0 ${
      isSelected ? 'bg-emerald-500 text-white' : 'bg-slate-50 dark:bg-slate-800 text-slate-400 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/10'
    }`}>
      {icon}
    </div>
    <div className="flex-1 min-w-0">
      <p className={`text-xs font-black uppercase tracking-tight leading-tight transition-colors ${
        isSelected ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-300'
      }`}>{title}</p>
      {subtitle && <p className="text-[9px] font-medium text-slate-400 truncate mt-0.5">{subtitle}</p>}
    </div>
    {isSelected && (
      <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center text-white text-[8px] shrink-0 animate-in zoom-in-50 duration-300">
        ✓
      </div>
    )}
  </button>
);

const UserProfileForm: React.FC<Props> = ({ onSubmit, initialData }) => {
  const [step, setStep] = useState(1);
  const [showImageSource, setShowImageSource] = useState(false);
  const [imageTab, setImageTab] = useState<'avatar' | 'upload' | 'camera'>('avatar');
  const [avatarGenderFilter, setAvatarGenderFilter] = useState<'male' | 'female'>('male');
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const [formData, setFormData] = useState<FormState>({
    name: initialData?.name || '',
    age: initialData?.age?.toString() || '25',
    gender: initialData?.gender || 'male',
    height: initialData?.height?.toString() || '170',
    weight: initialData?.weight?.toString() || '70',
    targetWeight: initialData?.targetWeight?.toString() || '65',
    activityLevel: initialData?.activityLevel || ActivityLevel.MODERATE,
    goal: initialData?.goal || Goal.MAINTAIN,
    dietaryPreference: initialData?.dietaryPreference || 'veg',
    profilePic: initialData?.profilePic
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (['age', 'height', 'weight', 'targetWeight'].includes(name)) {
      if (value === '' || /^\d+$/.test(value)) {
        setFormData(prev => ({ ...prev, [name]: value }));
      }
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const setManualField = (name: string, value: any) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, profilePic: reader.result as string }));
        setShowImageSource(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    try {
      setCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error:", err);
      setCameraActive(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(videoRef.current, 0, 0);
      const dataUrl = canvas.toDataURL('image/png');
      setFormData(prev => ({ ...prev, profilePic: dataUrl }));
      stopCamera();
      setShowImageSource(false);
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream;
    stream?.getTracks().forEach(track => track.stop());
    setCameraActive(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      setStep(step + 1);
    } else {
      const submission: UserProfile = {
        ...formData,
        age: Number(formData.age) || 25,
        height: Number(formData.height) || 170,
        weight: Number(formData.weight) || 70,
        targetWeight: Number(formData.targetWeight) || 65,
      };
      onSubmit(submission);
    }
  };

  const progress = (step / 3) * 100;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl border border-slate-100 dark:border-slate-800 max-w-lg mx-auto overflow-hidden transition-all duration-500">
      <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800">
        <div className="h-full bg-emerald-500 transition-all duration-700 ease-out" style={{ width: `${progress}%` }} />
      </div>

      <div className="p-8 md:p-10">
        <div className="flex justify-between items-start mb-8">
          <div>
            <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em]">Step {step} of 3</span>
            <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight mt-1">
              {step === 1 ? "Identity" : step === 2 ? "Body Metrics" : "Lifestyle"}
            </h2>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-2xl shadow-inner">
            {step === 1 ? "👤" : step === 2 ? "⚖️" : "🌱"}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {step === 1 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-500">
              <div className="flex flex-col items-center">
                <div className="relative cursor-pointer group" onClick={() => setShowImageSource(true)}>
                  <div className="w-28 h-28 rounded-[2rem] overflow-hidden bg-slate-50 dark:bg-slate-800 border-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center transition-all group-hover:border-emerald-500 shadow-sm">
                    {formData.profilePic ? (
                      <img src={formData.profilePic} className="w-full h-full object-cover" alt="Avatar" />
                    ) : (
                      <div className="text-center">
                        <span className="text-4xl block mb-1">📸</span>
                        <span className="text-[9px] font-black uppercase text-slate-400">Set Photo</span>
                      </div>
                    )}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-emerald-500 rounded-xl flex items-center justify-center text-white shadow-xl border-2 border-white dark:border-slate-900 group-hover:scale-110 transition-transform">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"/></svg>
                  </div>
                </div>
              </div>

              <InputWrapper label="Full Name" icon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>}>
                <input type="text" name="name" placeholder="John Wick" required value={formData.name} onChange={handleChange} className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 focus:border-emerald-500 outline-none font-bold text-lg transition-all" />
              </InputWrapper>

              <div className="grid grid-cols-2 gap-4">
                <InputWrapper label="Age" icon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>}>
                  <input type="text" inputMode="numeric" name="age" placeholder="25" required value={formData.age} onChange={handleChange} className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 focus:border-emerald-500 outline-none font-bold text-lg transition-all" />
                </InputWrapper>
                <InputWrapper label="Gender" icon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>}>
                  <select name="gender" value={formData.gender} onChange={handleChange} className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 focus:border-emerald-500 outline-none font-bold text-lg transition-all appearance-none">
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </InputWrapper>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-500">
              <InputWrapper label="Height (cm)" icon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"/></svg>}>
                <input type="text" inputMode="numeric" name="height" placeholder="170" required value={formData.height} onChange={handleChange} className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 focus:border-emerald-500 outline-none font-bold text-lg transition-all" />
              </InputWrapper>
              <div className="grid grid-cols-2 gap-4">
                <InputWrapper label="Weight (kg)" icon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"/></svg>}>
                  <input type="text" inputMode="numeric" name="weight" placeholder="70" required value={formData.weight} onChange={handleChange} className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 focus:border-emerald-500 outline-none font-bold text-lg transition-all" />
                </InputWrapper>
                <InputWrapper label="Goal Weight (kg)" icon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>}>
                  <input type="text" inputMode="numeric" name="targetWeight" placeholder="65" required value={formData.targetWeight} onChange={handleChange} className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 focus:border-emerald-500 outline-none font-bold text-lg transition-all" />
                </InputWrapper>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-500 pb-4">
               <div>
                  <label className="flex items-center gap-1.5 text-[10px] font-black uppercase text-slate-400 px-1 mb-3 tracking-widest">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                    Daily Activity Level
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { val: ActivityLevel.SEDENTARY, icon: '🛋️', label: 'Sedentary', sub: 'Little movement' },
                      { val: ActivityLevel.LIGHT, icon: '🚶', label: 'Light', sub: 'Walking, easy' },
                      { val: ActivityLevel.MODERATE, icon: '🏃', label: 'Moderate', sub: 'Exercise 3-5 days' },
                      { val: ActivityLevel.ACTIVE, icon: '🚴', label: 'Active', sub: 'Intense daily' },
                      { val: ActivityLevel.VERY_ACTIVE, icon: '🏆', label: 'Elite', sub: 'Athlete level' },
                    ].map(opt => (
                      <SelectionCard 
                        key={opt.val} 
                        isSelected={formData.activityLevel === opt.val} 
                        onClick={() => setManualField('activityLevel', opt.val)}
                        icon={opt.icon}
                        title={opt.label}
                        subtitle={opt.sub}
                      />
                    ))}
                  </div>
               </div>

               <div>
                  <label className="flex items-center gap-1.5 text-[10px] font-black uppercase text-slate-400 px-1 mb-3 tracking-widest">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
                    Primary Health Goal
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { val: Goal.LOSE_WEIGHT, icon: '🔥', label: 'Lose Weight' },
                      { val: Goal.MAINTAIN, icon: '🧘', label: 'Stay Fit' },
                      { val: Goal.GAIN_MUSCLE, icon: '💪', label: 'Gain Muscle' },
                      { val: Goal.STAMINA, icon: '⚡', label: 'Endurance' },
                    ].map(opt => (
                      <SelectionCard 
                        key={opt.val} 
                        isSelected={formData.goal === opt.val} 
                        onClick={() => setManualField('goal', opt.val)}
                        icon={opt.icon}
                        title={opt.label}
                      />
                    ))}
                  </div>
               </div>

               <div>
                  <label className="flex items-center gap-1.5 text-[10px] font-black uppercase text-slate-400 px-1 mb-3 tracking-widest">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 15.546c-.523 0-1.046.151-1.5.454a2.704 2.704 0 01-3 0 2.703 2.703 0 00-3 0 2.704 2.704 0 01-3 0 2.703 2.703 0 00-3 0 2.704 2.704 0 01-1.5-.454M12 2v2m0 16v2m10-10h-2M4 12H2m15.071-7.071l-1.414 1.414M6.343 17.657l-1.414 1.414m12.728 0l-1.414-1.414M6.343 6.343L4.929 4.929"/></svg>
                    Dietary Preference
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      { val: 'both', icon: '🍱', label: 'Mixed' },
                      { val: 'veg', icon: '🥦', label: 'Veg' },
                      { val: 'nonVeg', icon: '🍗', label: 'Non-Veg' },
                    ].map(opt => (
                      <SelectionCard 
                        key={opt.val} 
                        isSelected={formData.dietaryPreference === opt.val} 
                        onClick={() => setManualField('dietaryPreference', opt.val as DietaryPreference)}
                        icon={opt.icon}
                        title={opt.label}
                        smallIcon={true}
                      />
                    ))}
                  </div>
               </div>
            </div>
          )}

          <div className="flex flex-col gap-4 pt-6">
            <button type="submit" className="w-full bg-emerald-600 text-white font-black py-5 rounded-2xl shadow-xl hover:shadow-emerald-500/20 active:scale-[0.98] transition-all uppercase tracking-widest text-xs">
              {step < 3 ? "Next Step" : "Generate my Custom Plan"}
            </button>
            {step > 1 && (
              <button type="button" onClick={() => setStep(step - 1)} className="w-full py-2 text-[10px] font-black uppercase text-slate-400 tracking-widest hover:text-slate-600 transition-colors">
                Back to previous
              </button>
            )}
          </div>
        </form>

        {showImageSource && (
          <div className="fixed inset-0 z-[200] bg-slate-900/90 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-300">
            <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[2.5rem] shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
              <div className="p-8 border-b border-slate-100 dark:border-slate-800">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-black tracking-tight">Image Source</h3>
                  <button onClick={() => { stopCamera(); setShowImageSource(false); }} className="w-10 h-10 flex items-center justify-center bg-slate-50 dark:bg-slate-800 rounded-xl">✕</button>
                </div>
                <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl">
                  <button onClick={() => { stopCamera(); setImageTab('avatar'); }} className={`flex-1 py-3 text-[10px] font-black uppercase rounded-xl transition-all ${imageTab === 'avatar' ? 'bg-white dark:bg-slate-700 shadow-xl text-emerald-600' : 'text-slate-400'}`}>Gallery</button>
                  <button onClick={() => { stopCamera(); setImageTab('upload'); }} className={`flex-1 py-3 text-[10px] font-black uppercase rounded-xl transition-all ${imageTab === 'upload' ? 'bg-white dark:bg-slate-700 shadow-xl text-emerald-600' : 'text-slate-400'}`}>Upload</button>
                  <button onClick={() => { setImageTab('camera'); startCamera(); }} className={`flex-1 py-3 text-[10px] font-black uppercase rounded-xl transition-all ${imageTab === 'camera' ? 'bg-white dark:bg-slate-700 shadow-xl text-emerald-600' : 'text-slate-400'}`}>Camera</button>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                {imageTab === 'avatar' && (
                  <div className="space-y-8">
                    <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                      <button 
                        onClick={() => setAvatarGenderFilter('male')} 
                        className={`flex-1 py-2 text-[10px] font-black uppercase rounded-lg transition-all ${avatarGenderFilter === 'male' ? 'bg-emerald-500 text-white shadow-md' : 'text-slate-400'}`}
                      >
                        Male Avatars
                      </button>
                      <button 
                        onClick={() => setAvatarGenderFilter('female')} 
                        className={`flex-1 py-2 text-[10px] font-black uppercase rounded-lg transition-all ${avatarGenderFilter === 'female' ? 'bg-rose-500 text-white shadow-md' : 'text-slate-400'}`}
                      >
                        Female Avatars
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      {AVATARS.filter(a => a.gender === avatarGenderFilter).map(a => (
                        <button key={a.id} onClick={() => { setFormData({...formData, profilePic: a.url}); setShowImageSource(false); }} className="aspect-square rounded-2xl overflow-hidden border-2 border-transparent hover:border-emerald-500 transition-all shadow-lg bg-slate-50">
                          <img 
                            src={a.url} 
                            className="w-full h-full object-cover" 
                            alt={a.name} 
                            onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${a.name}&background=10b981&color=fff`; }}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {imageTab === 'upload' && (
                  <div className="flex flex-col items-center justify-center py-12 space-y-6">
                    <div className="w-24 h-24 rounded-full bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-5xl">📤</div>
                    <label className="bg-emerald-600 text-white font-black px-10 py-4 rounded-2xl cursor-pointer hover:bg-emerald-700 transition-all shadow-xl uppercase tracking-widest text-xs">
                      Pick Local File
                      <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                    </label>
                  </div>
                )}

                {imageTab === 'camera' && (
                  <div className="flex flex-col items-center">
                    {cameraActive ? (
                      <div className="relative w-full aspect-square bg-slate-900 rounded-[2.5rem] overflow-hidden shadow-2xl">
                        <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                        <div className="absolute bottom-6 left-0 right-0 flex justify-center">
                          <button onClick={capturePhoto} className="w-16 h-16 rounded-full border-4 border-white bg-emerald-500 shadow-2xl active:scale-90 transition-all"></button>
                        </div>
                      </div>
                    ) : (
                      <button onClick={startCamera} className="w-full aspect-square bg-slate-50 dark:bg-slate-800 rounded-[2.5rem] border-2 border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center space-y-4">
                        <span className="text-5xl">📸</span>
                        <span className="text-[10px] font-black uppercase text-slate-400">Initialize Camera</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfileForm;
