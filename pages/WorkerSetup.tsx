import React, { useState } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { SkillCategory } from '../types';
import { User, MapPin, Briefcase, Clock, FileText, ShieldCheck, CheckCircle, Camera } from 'lucide-react';
import Button from '../components/Shared/Button';

const WorkerSetup: React.FC = () => {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [selectedSkills, setSelectedSkills] = useState<string[]>(profile?.skills || []);
  const [formData, setFormData] = useState({
    fullName: profile?.fullName || '',
    city: profile?.city || '',
    experience: profile?.experience || 1,
    description: profile?.description || '',
    documentType: 'Aadhaar'
  });

  const skills = Object.values(SkillCategory);

  const toggleSkill = (skill: string) => {
    setSelectedSkills(prev => 
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    );
  };

  const isProfileComplete = formData.fullName.trim() && formData.city.trim() && selectedSkills.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isProfileComplete) return;

    setLoading(true);
    try {
      await setDoc(doc(db, 'users', user.uid), {
        ...formData,
        skills: selectedSkills,
        setupComplete: true,
        verificationStatus: profile?.verificationStatus || 'not_submitted',
        onDuty: false,
        updatedAt: Date.now()
      }, { merge: true });
    } catch (err) {
      alert("Error saving profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white p-6 pb-12 animate-fade-in">
      <div className="max-w-md mx-auto space-y-8">
        <header className="text-center space-y-2">
          <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Briefcase size={32} />
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Worker Setup</h1>
          <p className="text-slate-500 font-medium">Create a professional profile</p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-5">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <User size={14} /> Full Name *
              </label>
              <input 
                required
                value={formData.fullName}
                onChange={e => setFormData({...formData, fullName: e.target.value})}
                className="w-full bg-slate-50 border-2 border-transparent focus:border-orange-500 focus:bg-white px-4 py-3 rounded-2xl outline-none transition-all text-slate-900 placeholder:text-slate-400 font-bold"
                placeholder="Name as per ID"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <MapPin size={14} /> City / Area *
              </label>
              <input 
                required
                value={formData.city}
                onChange={e => setFormData({...formData, city: e.target.value})}
                className="w-full bg-slate-50 border-2 border-transparent focus:border-orange-500 focus:bg-white px-4 py-3 rounded-2xl outline-none transition-all text-slate-900 placeholder:text-slate-400 font-bold"
                placeholder="e.g. South Delhi"
              />
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <Briefcase size={14} /> Select Your Skills *
              </label>
              <div className="flex flex-wrap gap-2">
                {skills.map(skill => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border-2 transition-all ${
                      selectedSkills.includes(skill) 
                      ? 'bg-orange-500 border-orange-500 text-white shadow-md' 
                      : 'bg-white border-slate-100 text-slate-500'
                    }`}
                  >
                    {skill}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <Clock size={14} /> Experience (Years)
              </label>
              <input 
                type="number"
                value={formData.experience}
                onChange={e => setFormData({...formData, experience: Number(e.target.value)})}
                className="w-full bg-slate-50 border-2 border-transparent focus:border-orange-500 focus:bg-white px-4 py-3 rounded-2xl outline-none transition-all text-slate-900 font-bold"
                min="0"
              />
            </div>

            <div className="p-5 bg-blue-50 rounded-[28px] border border-blue-100 space-y-3">
              <div className="flex items-center gap-2 text-blue-900 font-bold text-xs uppercase tracking-widest">
                <ShieldCheck size={18} /> Document Verification
              </div>
              <p className="text-[10px] text-blue-600 font-medium leading-relaxed">
                Verification is required to go On Duty. Upload ID proof later in profile.
              </p>
              <select 
                className="w-full bg-white px-4 py-2 rounded-xl text-xs font-bold border-none outline-none text-blue-900"
                value={formData.documentType}
                onChange={e => setFormData({...formData, documentType: e.target.value})}
              >
                <option value="Aadhaar">Aadhaar Card</option>
                <option value="VoterID">Voter ID</option>
                <option value="DL">Driving License</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !isProfileComplete}
            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-lg shadow-xl active:scale-95 transition-all disabled:opacity-30 flex items-center justify-center gap-3"
          >
            {loading ? 'Saving...' : <><CheckCircle size={22} /> Save & Continue</>}
          </button>
        </form>
      </div>
    </div>
  );
};

export default WorkerSetup;