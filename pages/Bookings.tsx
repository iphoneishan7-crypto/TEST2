
import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { ClipboardList, Clock, CheckCircle, XCircle, MapPin } from 'lucide-react';

const Bookings: React.FC = () => {
  const { profile, user } = useAuth();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !profile) return;
    const field = profile.role === 'consumer' ? 'consumerId' : 'workerId';
    const q = query(collection(db, 'bookings'), where(field, '==', user.uid));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setJobs(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
      setError(null);
    }, (err) => {
      console.error("Bookings Snapshot Error:", err);
      setError("Failed to load jobs. Please try again later.");
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user, profile]);

  const updateStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'bookings', id), { status });
    } catch (e) {
      alert('Error updating status');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <h1 className="text-2xl font-black text-slate-900 mb-6">Your Jobs</h1>
      
      {error && (
        <div className="bg-red-50 border border-red-100 p-4 rounded-2xl text-red-600 text-sm font-medium mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map(i => <div key={i} className="h-40 bg-slate-200 animate-pulse rounded-[32px]" />)}
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-white p-12 rounded-[32px] text-center space-y-4 border border-slate-100">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300">
            <ClipboardList size={32} />
          </div>
          <p className="text-slate-400 font-bold">No jobs booked yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map(job => (
            <div key={job.id} className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-slate-900">{job.category} Service</h3>
                  <p className="text-xs text-slate-500 font-medium">With {profile?.role === 'consumer' ? job.workerName : job.consumerName}</p>
                </div>
                <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                  job.status === 'accepted' ? 'bg-green-100 text-green-700' : 
                  job.status === 'pending' ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-500'
                }`}>
                  {job.status}
                </div>
              </div>

              <div className="flex items-center gap-2 text-slate-400 text-xs font-bold">
                <MapPin size={14} /> Local Area Task
              </div>

              {profile?.role === 'worker' && job.status === 'pending' && (
                <div className="flex gap-2">
                  <button 
                    onClick={() => updateStatus(job.id, 'accepted')}
                    className="flex-1 bg-green-500 text-white py-3 rounded-2xl font-bold flex items-center justify-center gap-2"
                  >
                    <CheckCircle size={18} /> Accept
                  </button>
                  <button 
                    onClick={() => updateStatus(job.id, 'rejected')}
                    className="flex-1 bg-slate-100 text-slate-500 py-3 rounded-2xl font-bold flex items-center justify-center gap-2"
                  >
                    <XCircle size={18} /> Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Bookings;
