import React, { useState } from 'react';
import { sendEmailVerification, signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { Mail, RefreshCw, LogOut, CheckCircle } from 'lucide-react';

const EmailVerification: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const resendEmail = async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    try {
      await sendEmailVerification(auth.currentUser);
      setSent(true);
      setTimeout(() => setSent(false), 5000);
    } catch (e) {
      alert("Error sending email. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const checkStatus = () => window.location.reload();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-8 text-center font-['Poppins']">
      <div className="w-20 h-20 bg-blue-600 text-white rounded-[32px] flex items-center justify-center shadow-xl shadow-blue-100 mb-8 animate-bounce">
        <Mail size={36} />
      </div>

      <div className="space-y-4 max-w-xs">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Verify Email</h1>
        <p className="text-slate-500 font-medium text-sm leading-relaxed">
          We've sent a verification link to <span className="text-slate-900 font-bold">{auth.currentUser?.email}</span>. Please verify to continue.
        </p>
      </div>

      <div className="w-full max-w-xs mt-10 space-y-3">
        <button 
          onClick={checkStatus}
          className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-lg shadow-xl active:scale-95 transition-all"
        >
          I've Verified
        </button>

        <button 
          disabled={loading || sent}
          onClick={resendEmail}
          className="w-full bg-white border-2 border-slate-100 text-slate-900 py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 active:bg-slate-50 transition-all"
        >
          {loading ? <RefreshCw className="animate-spin" size={16} /> : <RefreshCw size={16} />}
          {sent ? 'Link Sent!' : 'Resend Email'}
        </button>

        <button 
          onClick={() => signOut(auth)}
          className="w-full text-red-500 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2"
        >
          <LogOut size={14} /> Use Different Email
        </button>
      </div>
      
      <div className="mt-12 p-4 bg-blue-50 border border-blue-100 rounded-2xl flex items-center gap-3">
        <CheckCircle size={18} className="text-blue-600 shrink-0" />
        <p className="text-[10px] text-blue-700 font-bold text-left leading-tight">
          Security measure: Only verified emails can access the Kamgaar marketplace.
        </p>
      </div>
    </div>
  );
};

export default EmailVerification;