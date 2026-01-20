import React, { useState } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useApp } from '../context/AppContext';
import { SkillCategory, WorkerProfile } from '../types';
import Button from '../components/Shared/Button';
import { Camera, MapPin, CheckCircle } from 'lucide-react';

const ProfileSetup: React.FC = () => {
  const { user, t, refreshUserData } = useApp();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<WorkerProfile>>({
    fullName: '',
    category: SkillCategory.LABOUR,
    experience: 1,
    chargesPerDay: 500,
    chargesPerHour: 100,
    isAvailable: true,
    languages: ['Hindi', 'English'],
    description: '',
    location: { lat: 28.6139, lng: 77.2090 } // Default Delhi
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsLoading(true);
    try {
      await setDoc(doc(db, 'workers', user.uid), {
        ...formData,
        uid: user.uid,
        rating: 4.5, // Default for new
        reviewCount: 0,
      });
      // Also update user record status
      await setDoc(doc(db, 'users', user.uid), {
        hasProfile: true,
        fullName: formData.fullName
      }, { merge: true });
      
      await refreshUserData();
    } catch (error) {
      alert('Error saving profile');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-6 bg-white pb-12">
      <div className="max-w-md mx-auto space-y-8">
        <header className="text-center">
          <h1 className="text-3xl font-black text-gray-900">{t('profile')}</h1>
          <p className="text-gray-500">Tell us about your skills to start getting work</p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex justify-center">
            <div className="relative">
              <div className="w-24 h-24 bg-gray-100 rounded-3xl flex items-center justify-center text-gray-400 overflow-hidden border-2 border-dashed border-gray-300">
                <Camera size={32} />
              </div>
              <button className="absolute -bottom-2 -right-2 bg-orange-500 text-white p-2 rounded-xl shadow-lg">
                <Camera size={16} />
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
              <input 
                required
                className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-orange-500 outline-none text-slate-900 placeholder:text-slate-400 font-bold"
                placeholder="Enter your name"
                value={formData.fullName}
                onChange={e => setFormData({...formData, fullName: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">{t('selectCategory')}</label>
              <select 
                className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-orange-500 outline-none appearance-none text-slate-900 font-bold"
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value as SkillCategory})}
              >
                {Object.values(SkillCategory).map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">{t('charges')} / {t('day')}</label>
                <input 
                  type="number"
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-orange-500 outline-none text-slate-900 font-bold"
                  value={formData.chargesPerDay}
                  onChange={e => setFormData({...formData, chargesPerDay: Number(e.target.value)})}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">{t('experience')} ({t('years')})</label>
                <input 
                  type="number"
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-orange-500 outline-none text-slate-900 font-bold"
                  value={formData.experience}
                  onChange={e => setFormData({...formData, experience: Number(e.target.value)})}
                />
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex items-center gap-3">
              <MapPin className="text-blue-600" />
              <div>
                <p className="text-sm font-bold text-blue-900">Working Area</p>
                <p className="text-xs text-blue-700">Detecting your current location automatically</p>
              </div>
            </div>
          </div>

          <Button fullWidth type="submit" isLoading={isLoading}>
            <CheckCircle size={20} />
            {t('save')}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default ProfileSetup;