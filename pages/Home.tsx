import React from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from '../context/AuthContext';

const Home: React.FC = () => {
  // Fix: Property 'currentUser' does not exist on type 'AuthContextType'. Use 'user' as defined in AuthContext.
  const { user } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Logout error', err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-sm border border-gray-100 text-center space-y-8">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-10 h-10 text-green-600">
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-3xl font-black text-gray-900">Login Successful!</h1>
          <p className="text-gray-500 font-medium">Welcome back to the application.</p>
        </div>

        <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
          <p className="text-xs text-gray-400 uppercase font-bold tracking-widest mb-1">Logged in as</p>
          {/* Fix: Property 'currentUser' does not exist on type 'AuthContextType'. Using 'user'. */}
          <p className="text-xl font-black text-gray-800">{user?.phoneNumber}</p>
        </div>

        <button
          onClick={handleLogout}
          className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black text-lg active:scale-95 transition-all hover:bg-black"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default Home;