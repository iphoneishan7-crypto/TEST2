import React, { useState } from 'react';
import { signOut } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { LogOut, Briefcase, Power, ShieldAlert, CheckCircle, TrendingUp, Users, Star, MapPin } from 'lucide-react';

const WorkerDashboard: React.FC = () => {
  const { user, profile } = useAuth();
  const [updating, setUpdating] = useState(false);

  const isVerified = profile?.verificationStatus === 'verified';

  const toggleDuty = async () => {
    if (!user || !profile) return;
    
    if (!isVerified) {
      alert("Verification Required: Please upload your ID proof in Profile and wait for admin approval.");
      return;
    }

    setUpdating(true);
    const nextStatus = !profile.onDuty;

    try {
      if (nextStatus) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            await updateDoc(doc(db, 'users', user.uid), {
              onDuty: true,
              location: { 
                lat: position.coords.latitude, 
                lng: position.coords.longitude,
                address: profile.city // Fallback to city
              },
              lastActiveAt: Date.now()
            });
            setUpdating(false);
          },
          () => {
            alert("Location permission required to go On Duty.");
            setUpdating(false);
          }
        );
      } else {
        await updateDoc(doc(db, 'users', user.uid), { onDuty: false });
        setUpdating(false);
      }
    } catch (err) {
      alert("Update failed.");
      setUpdating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-24 animate-fade-in">
      <header className="bg-white px-6 py-5 flex justify-between items-center shadow-sm sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white">
            <Briefcase size={20} />
          </div>
          <h1 className="text-lg font-black text-slate-900 tracking-tight uppercase">Worker Panel</h1>
        </div>
        <button onClick={() => signOut(auth)} className="text-slate-400 hover:text-red-500 transition-colors p-2">
          <LogOut size={22} />
        </button>
      </header>

      <main className="p-6 space-y-6">
        {/* Verification Status Banner */}
        {!isVerified && (
          <div className={`p-5 rounded-[28px] flex gap-4 items-start border ${
            profile?.verificationStatus === 'pending' ? 'bg-blue-50 border-blue-100' : 'bg-red-50 border-red-100'
          }`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              profile?.verificationStatus === 'pending' ? 'bg-blue-100 text-blue-600' : 'bg-red-100 text-red-600'
            }`}>
              {profile?.verificationStatus === 'pending' ? <TrendingUp size={22} /> : <ShieldAlert size={22} />}
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">
                {profile?.verificationStatus === 'pending' ? 'Verification Pending' : 'Account Restricted'}
              </h3>
              <p className="text-[11px] text-slate-500 font-medium leading-relaxed mt-1">
                {profile?.verificationStatus === 'pending' 
                  ? 'Our team is reviewing your documents. You will be notified once verified.' 
                  : 'Please go to Profile and upload your ID document to start working.'}
              </p>
            </div>
          </div>
        )}

        {/* Duty Toggle Card */}
        <div className={`p-8 rounded-[40px] border transition-all duration-500 relative overflow-hidden ${
          profile?.onDuty ? 'bg-green-600 border-green-400 shadow-2xl text-white' : 'bg-white border-slate-100 shadow-sm'
        }`}>
          <div className="flex justify-between items-center relative z-10">
            <div>
              <h2 className="text-2xl font-black tracking-tight">{profile?.onDuty ? 'Active & On Duty' : 'Currently Offline'}</h2>
              <p className={`text-[10px] font-black uppercase tracking-widest mt-1 ${profile?.onDuty ? 'text-green-100' : 'text-slate-400'}`}>
                {profile?.onDuty ? 'Nearby customers can see you' : 'Switch on to receive work calls'}
              </p>
            </div>
            <button 
              onClick={toggleDuty}
              disabled={updating || (!isVerified && !profile?.onDuty)}
              className={`w-16 h-16 rounded-[24px] flex items-center justify-center transition-all shadow-xl active:scale-90 ${
                profile?.onDuty ? 'bg-white text-green-600' : 'bg-slate-100 text-slate-300'
              } ${updating ? 'animate-pulse' : ''} ${!isVerified && !profile?.onDuty ? 'opacity-20 cursor-not-allowed' : ''}`}
            >
              <Power size={32} />
            </button>
          </div>
          {profile?.onDuty && (
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <MapPin size={100} />
            </div>
          )}
        </div>

        {/* Worker Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm">
            <div className="flex items-center gap-2 text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">
              <Star size={12} className="text-orange-400" /> Success Rate
            </div>
            <p className="text-2xl font-black text-slate-900">{profile?.rating ? `${profile.rating}/5` : 'N/A'}</p>
          </div>
          <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm">
            <div className="flex items-center gap-2 text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">
              <Users size={12} className="text-blue-400" /> Reach
            </div>
            <p className="text-2xl font-black text-slate-900">0 km</p>
          </div>
        </div>

        {/* Jobs Section */}
        <div className="space-y-4">
          <h3 className="font-black text-slate-900 px-1 uppercase text-xs tracking-widest">Ongoing Work</h3>
          <div className="bg-white p-12 rounded-[40px] border border-dashed border-slate-200 text-center space-y-3">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-200">
              <Briefcase size={32} />
            </div>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">No active bookings</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default WorkerDashboard;