
import React from 'react';
import { useApp } from '../context/AppContext';
import Button from '../components/Shared/Button';
import { UserSearch, HardHat, Languages } from 'lucide-react';

const Onboarding: React.FC = () => {
  const { setRole, t, language, setLanguage } = useApp();

  return (
    <div className="min-h-screen flex flex-col p-6 bg-gradient-to-b from-orange-50 to-white">
      <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8">
        <div className="w-24 h-24 bg-orange-500 rounded-3xl flex items-center justify-center shadow-lg transform rotate-6">
          <HardHat size={48} className="text-white" />
        </div>
        
        <div>
          <h1 className="text-4xl font-black text-gray-900 mb-2">Kamgaar</h1>
          <p className="text-gray-600 text-lg">{t('welcome')}</p>
        </div>

        <div className="w-full space-y-4">
          <h2 className="text-xl font-bold text-gray-800">{t('selectRole')}</h2>
          
          <button 
            onClick={() => setRole('consumer')}
            className="w-full p-6 bg-white border-2 border-gray-100 rounded-2xl shadow-sm hover:border-orange-500 transition-all flex items-center gap-4 group"
          >
            <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <UserSearch size={32} />
            </div>
            <div className="text-left">
              <p className="text-xl font-bold">{t('iNeedWorker')}</p>
              <p className="text-sm text-gray-500">I want to hire skilled labour</p>
            </div>
          </button>

          <button 
            onClick={() => setRole('worker')}
            className="w-full p-6 bg-white border-2 border-gray-100 rounded-2xl shadow-sm hover:border-orange-500 transition-all flex items-center gap-4 group"
          >
            <div className="w-16 h-16 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600 group-hover:bg-orange-600 group-hover:text-white transition-colors">
              <HardHat size={32} />
            </div>
            <div className="text-left">
              <p className="text-xl font-bold">{t('iAmWorker')}</p>
              <p className="text-sm text-gray-500">I am looking for work jobs</p>
            </div>
          </button>
        </div>
      </div>

      <div className="mt-8 flex justify-center">
        <button 
          onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 text-gray-700 font-semibold"
        >
          <Languages size={20} />
          {language === 'en' ? 'हिन्दी (Hindi)' : 'English'}
        </button>
      </div>
    </div>
  );
};

export default Onboarding;
