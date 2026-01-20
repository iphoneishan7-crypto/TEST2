
import React from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, HardHat, MapPin } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Logout error', err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-['Poppins']">
      <header className="bg-white border-b px-6 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-2">
          <div className="bg-[#003366] p-2 rounded-xl text-white">
            <HardHat size={24} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">KAMGAAR</h1>
        </div>
        <button 
          onClick={handleLogout}
          className="flex items-center gap-2 text-red-500 font-semibold hover:bg-red-50 px-4 py-2 rounded-xl transition-all"
        >
          <LogOut size={20} />
          Logout
        </button>
      </header>

      <main className="flex-1 p-6 max-w-4xl mx-auto w-full space-y-8">
        <section className="bg-white p-8 rounded-3xl border shadow-sm space-y-6">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center text-[#003366]">
              <User size={40} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-900">Welcome Back!</h2>
              <p className="text-gray-500 font-medium">{user?.email}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-orange-50 border border-orange-100 rounded-2xl space-y-1">
              <p className="text-xs font-bold text-orange-600 uppercase tracking-widest">Account Type</p>
              <p className="text-lg font-bold text-gray-800">New User</p>
            </div>
            <div className="p-4 bg-green-50 border border-green-100 rounded-2xl space-y-1">
              <p className="text-xs font-bold text-green-600 uppercase tracking-widest">Status</p>
              <p className="text-lg font-bold text-gray-800">Verified ✅</p>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <MapPin size={20} className="text-[#003366]" />
            Your Activity
          </h3>
          <div className="bg-white p-10 rounded-3xl border border-dashed border-gray-300 text-center space-y-4">
            <p className="text-gray-400 font-medium">No recent work orders or hires found.</p>
            <button className="bg-[#003366] text-white px-8 py-3 rounded-2xl font-bold shadow-lg hover:opacity-90 transition-opacity">
              Find Workers
            </button>
          </div>
        </section>
      </main>

      <footer className="p-6 text-center text-gray-400 text-sm">
        © 2024 KAMGAAR – Workers at Your Doorstep
      </footer>
    </div>
  );
};

export default Dashboard;
