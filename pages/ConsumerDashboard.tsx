import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { Search, MapPin, User, Star, Phone, MessageSquare, ShieldCheck } from 'lucide-react';

interface Props {
  onOpenChat: (chatId: string) => void;
}

const ConsumerDashboard: React.FC<Props> = ({ onOpenChat }) => {
  const { user, profile } = useAuth();
  const [workers, setWorkers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'users'), 
      where('role', '==', 'worker'), 
      where('onDuty', '==', true),
      where('verificationStatus', '==', 'verified')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setWorkers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    }, (err) => {
      console.error(err);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  const handleStartChat = (workerId: string) => {
    if (!user) return;
    // Simple deterministic chatId: smaller_uid + _ + larger_uid
    const ids = [user.uid, workerId].sort();
    onOpenChat(`${ids[0]}_${ids[1]}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-24 animate-fade-in font-['Poppins']">
      <header className="bg-white px-6 py-6 flex justify-between items-center shadow-sm sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-100">
            <Search size={22} />
          </div>
          <div>
            <h1 className="text-lg font-black text-slate-900 tracking-tight leading-none uppercase">Kamgaar</h1>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Marketplace</p>
          </div>
        </div>
        <div className="w-10 h-10 rounded-xl overflow-hidden border-2 border-white shadow-md">
          {profile?.profilePhoto ? (
            <img src={profile.profilePhoto} className="w-full h-full object-cover" alt="Me" />
          ) : (
            <User className="w-full h-full p-2 bg-slate-100 text-slate-400" />
          )}
        </div>
      </header>

      <main className="p-6 space-y-6">
        <section className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">Finding help is <br/>now secure.</h2>
            <div className="mt-4 flex items-center gap-2 text-blue-600 font-black text-[9px] uppercase tracking-[0.2em] bg-blue-50 px-3 py-1.5 rounded-full w-fit border border-blue-100">
              <MapPin size={10} /> Live Location Active
            </div>
          </div>
          <div className="absolute -bottom-4 -right-4 opacity-5 pointer-events-none">
            <ShieldCheck size={120} />
          </div>
        </section>

        <section className="space-y-5">
          <div className="flex justify-between items-center px-1">
            <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest">Verified Partners Near You</h3>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2].map(i => <div key={i} className="h-44 bg-slate-200 animate-pulse rounded-[40px]" />)}
            </div>
          ) : workers.length === 0 ? (
            <div className="bg-white p-16 rounded-[40px] border border-dashed border-slate-200 text-center space-y-4">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-200">
                <Search size={40} />
              </div>
              <p className="text-slate-400 font-black text-xs uppercase tracking-widest leading-loose">No verified workers <br/>On Duty right now</p>
            </div>
          ) : (
            <div className="space-y-4">
              {workers.map(worker => (
                <div key={worker.id} className="bg-white p-6 rounded-[40px] border border-slate-100 shadow-sm space-y-5 hover:shadow-md transition-shadow">
                  <div className="flex justify-between">
                    <div className="flex gap-4">
                      <div className="w-16 h-16 bg-slate-100 rounded-[24px] overflow-hidden shrink-0 shadow-inner">
                        {worker.profilePhoto ? (
                          <img src={worker.profilePhoto} className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-full h-full p-4 text-slate-300" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-black text-slate-900 truncate">{worker.fullName}</h4>
                          <ShieldCheck size={16} className="text-green-500 fill-green-50" />
                        </div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate mt-1">
                          {worker.skills?.join(' • ') || 'Expert Partner'}
                        </p>
                        <div className="flex items-center gap-4 mt-2">
                          <div className="flex items-center gap-1 text-[10px] font-black text-orange-500 bg-orange-50 px-2 py-0.5 rounded-lg">
                            <Star size={10} fill="currentColor" /> {worker.rating || '5.0'}
                          </div>
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{worker.experience || 0} Yrs Exp</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <a 
                      href={`tel:${worker.phoneNumber}`}
                      className="flex-1 bg-slate-900 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95 transition-all shadow-xl shadow-slate-100"
                    >
                      <Phone size={14} /> Call Partner
                    </a>
                    <button 
                      onClick={() => handleStartChat(worker.id)}
                      className="w-14 h-14 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center active:bg-slate-100 transition-colors shadow-sm"
                    >
                      <MessageSquare size={20} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default ConsumerDashboard;