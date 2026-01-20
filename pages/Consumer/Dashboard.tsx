
import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { db } from '../../firebase';
import { WorkerProfile, SkillCategory } from '../../types';
import { useApp } from '../../context/AppContext';
import { Search, MapPin, Star, Clock } from 'lucide-react';
import { getRecommendedWorkers } from '../../geminiService';

const ConsumerDashboard: React.FC = () => {
  const { t, appUser } = useApp();
  const [workers, setWorkers] = useState<WorkerProfile[]>([]);
  const [filteredWorkers, setFilteredWorkers] = useState<WorkerProfile[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<SkillCategory | 'all'>('all');
  const [isLoading, setIsLoading] = useState(true);

  const categories = Object.values(SkillCategory);

  useEffect(() => {
    fetchWorkers();
  }, []);

  const fetchWorkers = async () => {
    setIsLoading(true);
    try {
      const q = query(collection(db, 'workers'), limit(20));
      const snap = await getDocs(q);
      const data = snap.docs.map(doc => doc.data() as WorkerProfile);
      setWorkers(data);
      setFilteredWorkers(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCategorySelect = async (cat: SkillCategory | 'all') => {
    setSelectedCategory(cat);
    let results = cat === 'all' ? workers : workers.filter(w => w.category === cat);
    
    // AI Intelligent Ranking
    if (appUser?.location && cat !== 'all') {
      results = await getRecommendedWorkers(results, appUser.location, cat);
    }
    
    setFilteredWorkers(results);
  };

  return (
    <div className="pb-24 pt-6 px-4 space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-gray-900">{t('findWorker')}</h1>
          <div className="flex items-center text-sm text-gray-500 gap-1">
            <MapPin size={14} className="text-orange-500" />
            <span>{appUser?.location?.address || 'Detecting Location...'}</span>
          </div>
        </div>
        <div className="w-12 h-12 bg-gray-200 rounded-full overflow-hidden border-2 border-white shadow-sm">
          <img src={appUser?.profilePhoto || `https://picsum.photos/seed/${appUser?.uid}/100`} alt="Profile" />
        </div>
      </header>

      {/* Category Grid */}
      <div className="grid grid-cols-3 gap-3">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategorySelect(cat)}
            className={`p-4 rounded-2xl flex flex-col items-center justify-center gap-2 border-2 transition-all ${
              selectedCategory === cat ? 'bg-orange-50 border-orange-500 text-orange-600' : 'bg-white border-gray-100 text-gray-600'
            }`}
          >
            <span className="text-sm font-bold">{t(cat.toLowerCase() as any)}</span>
          </button>
        ))}
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-gray-800">{t('nearby')}</h2>
        {isLoading ? (
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="h-32 bg-gray-200 rounded-2xl"></div>)}
          </div>
        ) : filteredWorkers.length === 0 ? (
          <div className="text-center py-12 text-gray-500">No workers found in this category.</div>
        ) : (
          filteredWorkers.map(worker => (
            <div key={worker.uid} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex gap-4 items-start active:bg-gray-50 transition-colors">
              <img 
                src={worker.fullName ? `https://picsum.photos/seed/${worker.uid}/200` : 'https://picsum.photos/200'} 
                className="w-20 h-20 rounded-xl object-cover"
                alt={worker.fullName}
              />
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-lg text-gray-900">{worker.fullName}</h3>
                  <div className="flex items-center gap-1 bg-green-50 text-green-700 px-2 py-0.5 rounded-lg text-xs font-bold">
                    <Star size={12} fill="currentColor" />
                    {worker.rating}
                  </div>
                </div>
                <p className="text-orange-600 font-semibold text-sm">{worker.category}</p>
                <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 font-medium">
                  <span className="flex items-center gap-1"><Clock size={12}/> {worker.experience}+ {t('years')}</span>
                  <span>₹{worker.chargesPerDay}/{t('day')}</span>
                </div>
                <div className="mt-3 flex gap-2">
                  <button className="flex-1 bg-orange-100 text-orange-600 py-2 rounded-xl text-sm font-bold">{t('details')}</button>
                  <button className="flex-1 bg-orange-500 text-white py-2 rounded-xl text-sm font-bold shadow-sm">{t('bookNow')}</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ConsumerDashboard;
