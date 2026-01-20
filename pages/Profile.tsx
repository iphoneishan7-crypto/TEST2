import React, { useState } from 'react';
import { signOut } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { 
  LogOut, User, MapPin, CheckCircle, ShieldCheck, 
  Camera, ShieldAlert, FileText, Mail, Shield, AlertCircle,
  RefreshCw
} from 'lucide-react';

const Profile: React.FC = () => {
  const { profile, user } = useAuth();
  const [name, setName] = useState(profile?.fullName || '');
  const [city, setCity] = useState(profile?.city || '');
  const [loading, setLoading] = useState(false);

  const isVerified = profile?.verificationStatus === 'verified';
  const isPending = profile?.verificationStatus === 'pending';

  const handleUpdate = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        fullName: name,
        city: city,
        updatedAt: Date.now()
      });
      alert('Profile updated successfully!');
    } catch (err) {
      alert('Failed to update. Please check connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!user) return;
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      // In a real app, upload to Firebase Storage
      // Here we simulate document submission metadata update
      await updateDoc(doc(db, 'users', user.uid), {
        verificationStatus: 'pending',
        documentUploaded: true,
        documentUploadedAt: Date.now()
      });
      alert('ID Document submitted for review!');
    } catch (err) {
      alert('Upload failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 pb-24 animate-fade-in font-['Poppins']">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">PROFILE</h1>
        <button 
          onClick={() => signOut(auth)} 
          className="text-red-500 font-black text-[10px] uppercase tracking-widest bg-white px-4 py-2 rounded-xl shadow-sm flex items-center gap-2"
        >
          <LogOut size={14} /> Logout
        </button>
      </header>

      {/* Main Profile Info */}
      <div className="bg-white rounded-[40px] p-8 shadow-sm border border-slate-100 space-y-8 mb-6">
        <div className="flex flex-col items-center">
          <div className="relative">
            <div className="w-28 h-28 bg-slate-100 rounded-[36px] overflow-hidden border-4 border-white shadow-xl flex items-center justify-center">
              {profile?.profilePhoto ? (
                <img src={profile.profilePhoto} className="w-full h-full object-cover" alt="Profile" />
              ) : (
                <User size={48} className="text-slate-300" />
              )}
            </div>
            <div className="absolute -bottom-2 -right-2">
              {isVerified ? (
                <div className="bg-green-500 text-white p-2.5 rounded-2xl shadow-lg border-4 border-white">
                  <ShieldCheck size={18} />
                </div>
              ) : (
                <div className="bg-orange-500 text-white p-2.5 rounded-2xl shadow-lg border-4 border-white">
                  <Shield size={18} />
                </div>
              )}
            </div>
          </div>
          
          <div className="text-center mt-5 space-y-1">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">{profile?.fullName || 'User'}</h2>
            <div className="flex items-center justify-center gap-2">
              {isVerified ? (
                <span className="text-green-600 text-[10px] font-black uppercase tracking-widest bg-green-50 px-3 py-1 rounded-full border border-green-100">Verified Partner</span>
              ) : isPending ? (
                <span className="text-blue-600 text-[10px] font-black uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-100">Review in Progress</span>
              ) : (
                <span className="text-red-600 text-[10px] font-black uppercase tracking-widest bg-red-50 px-3 py-1 rounded-full border border-red-100">Unverified</span>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 flex items-center gap-2">
              <User size={12} /> Full Name
            </label>
            <input 
              value={name} 
              onChange={e => setName(e.target.value)}
              className="w-full bg-slate-50 px-5 py-4 rounded-2xl font-bold text-sm text-slate-900 outline-none focus:bg-white border-2 border-transparent focus:border-slate-900 transition-all placeholder:text-slate-400"
              placeholder="Your Name"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 flex items-center gap-2">
              <MapPin size={12} /> City / Area
            </label>
            <input 
              value={city} 
              onChange={e => setCity(e.target.value)}
              className="w-full bg-slate-50 px-5 py-4 rounded-2xl font-bold text-sm text-slate-900 outline-none focus:bg-white border-2 border-transparent focus:border-slate-900 transition-all placeholder:text-slate-400"
              placeholder="e.g. South Delhi"
            />
          </div>
          <div className="space-y-1 opacity-60">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 flex items-center gap-2">
              <Mail size={12} /> Verified Email (Read Only)
            </label>
            <div className="w-full bg-slate-100 px-5 py-4 rounded-2xl font-bold text-xs text-slate-500 overflow-hidden truncate">
              {profile?.email}
            </div>
          </div>
        </div>

        <button 
          onClick={handleUpdate}
          disabled={loading}
          className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-slate-100 active:scale-95 transition-all disabled:opacity-30"
        >
          {loading ? 'Updating...' : 'Save Changes'}
        </button>
      </div>

      {/* Worker Verification Section */}
      {profile?.role === 'worker' && (
        <div className="bg-white rounded-[40px] p-8 border border-slate-100 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center shadow-lg">
              <FileText size={20} />
            </div>
            <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest">Worker Verification</h3>
          </div>

          {!isVerified ? (
            <div className="space-y-6">
              <div className="p-5 bg-orange-50 rounded-3xl border border-orange-100 flex gap-4">
                <AlertCircle className="text-orange-600 shrink-0" />
                <p className="text-[11px] text-orange-700 font-bold leading-relaxed uppercase tracking-wider">
                  You must upload a Government ID to go On Duty.
                </p>
              </div>

              <label className="w-full py-10 rounded-[32px] border-2 border-dashed border-slate-200 text-slate-400 font-black text-xs uppercase tracking-widest flex flex-col items-center justify-center gap-3 cursor-pointer hover:bg-slate-50 transition-colors">
                <Camera size={32} />
                {isPending ? 'ID Uploaded (Update?)' : 'Upload Aadhaar / DL'}
                <input type="file" className="hidden" accept="image/*" onChange={handleDocUpload} />
              </label>

              {isPending && (
                <div className="flex items-center gap-2 text-blue-600 font-black text-[10px] uppercase tracking-widest justify-center">
                  <RefreshCw className="animate-spin" size={12} /> Pending Manual Approval
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 bg-green-50 rounded-[32px] border border-green-100 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="bg-green-100 text-green-600 p-3 rounded-2xl">
                  <CheckCircle size={24} />
                </div>
                <div>
                  <p className="text-xs font-black text-green-900 uppercase tracking-widest">Identity Verified</p>
                  <p className="text-[10px] text-green-600 font-bold">You can now accept jobs</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Profile;