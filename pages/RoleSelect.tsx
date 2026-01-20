import React, { useState } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { UserSearch, HardHat, ChevronRight } from 'lucide-react';
import Button from '../components/Shared/Button';

const RoleSelect: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const selectRole = async (role: 'consumer' | 'worker') => {
    if (!user) return;
    setLoading(true);
    try {
      // Build update object dynamically to avoid 'undefined' field values
      const updateData: any = {
        uid: user.uid,
        role: role,
        createdAt: Date.now()
      };

      // Phone Auth users usually have null email, but dev-bypass users might have it as undefined
      if (user.email !== undefined) {
        updateData.email = user.email;
      }

      if (user.phoneNumber) {
        updateData.phoneNumber = user.phoneNumber;
      }

      await setDoc(doc(db, 'users', user.uid), updateData, { merge: true });
    } catch (err) {
      console.error("Role Selection Error:", err);
      alert("Failed to save role. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col p-6 font-['Poppins']">
      <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto w-full space-y-12">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Welcome to KAMGAAR</h1>
          <p className="text-gray-500 font-medium">How would you like to use the app?</p>
        </div>

        <div className="w-full space-y-4">
          <button 
            disabled={loading}
            onClick={() => selectRole('consumer')}
            className="w-full p-6 bg-white border-2 border-transparent hover:border-blue-600 rounded-[32px] shadow-sm transition-all flex items-center gap-5 group text-left active:scale-[0.98]"
          >
            <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <UserSearch size={28} />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900">I need a Worker</h3>
              <p className="text-sm text-gray-500">I want to hire skilled help</p>
            </div>
            <ChevronRight className="text-gray-300 group-hover:text-blue-600" />
          </button>

          <button 
            disabled={loading}
            onClick={() => selectRole('worker')}
            className="w-full p-6 bg-white border-2 border-transparent hover:border-orange-500 rounded-[32px] shadow-sm transition-all flex items-center gap-5 group text-left active:scale-[0.98]"
          >
            <div className="w-14 h-14 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center group-hover:bg-orange-500 group-hover:text-white transition-colors">
              <HardHat size={28} />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900">I am a Worker</h3>
              <p className="text-sm text-gray-500">I am looking for work jobs</p>
            </div>
            <ChevronRight className="text-gray-300 group-hover:text-orange-500" />
          </button>
        </div>
      </div>
      
      <p className="text-center text-gray-400 text-xs py-4 font-medium uppercase tracking-widest">
        You can change your role later in settings.
      </p>
    </div>
  );
};

export default RoleSelect;