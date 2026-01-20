import React, { useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail
} from 'firebase/auth';
import { auth, db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';
import { HardHat, Mail, Lock, User, MapPin, Camera, Loader2, ArrowRight, ShieldCheck, Info } from 'lucide-react';

const Login: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [city, setCity] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPhotoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        // Validation for Signup
        if (!fullName || !city || !photoPreview) {
          throw new Error("All fields including profile photo are required.");
        }

        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Send Email Verification
        await sendEmailVerification(user);

        // Create Firestore Profile
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          email: user.email,
          fullName,
          city,
          profilePhoto: photoPreview, // Base64 for immediate use, usually Storage is better
          verificationStatus: 'unverified',
          setupComplete: false,
          role: null,
          createdAt: Date.now(),
          onDuty: false
        });
      }
    } catch (err: any) {
      console.error("Auth Error:", err);
      let message = err.message || "An error occurred. Please try again.";
      if (err.code === 'auth/invalid-credential') message = "Invalid email or password.";
      else if (err.code === 'auth/email-already-in-use') message = "Email already registered.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 font-['Poppins']">
      <div className="w-full max-w-sm space-y-8 animate-fade-in py-10">
        {/* Branding */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-900 text-white rounded-[24px] shadow-2xl mb-2">
            <HardHat size={32} />
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight uppercase">KAMGAAR</h1>
          <p className="text-slate-400 font-medium text-sm">Professional Workers Platform</p>
        </div>

        <div className="bg-white p-8 rounded-[40px] shadow-xl shadow-slate-200/60 border border-slate-100 relative overflow-hidden">
          {loading && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-50 flex items-center justify-center">
              <Loader2 className="w-10 h-10 text-slate-900 animate-spin" />
            </div>
          )}

          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                {isLogin ? 'Welcome Back' : 'Create Account'}
              </h2>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">
                {isLogin ? 'Access your dashboard' : 'Join as Worker or Hire Help'}
              </p>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-[11px] font-bold text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <>
                  <div className="flex justify-center mb-6">
                    <label className="relative cursor-pointer group">
                      <div className="w-24 h-24 bg-slate-50 rounded-[32px] border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden transition-all group-hover:border-slate-900">
                        {photoPreview ? (
                          <img src={photoPreview} className="w-full h-full object-cover" alt="Profile Preview" />
                        ) : (
                          <Camera size={32} className="text-slate-300" />
                        )}
                      </div>
                      <div className="absolute -bottom-2 -right-2 bg-slate-900 text-white p-2 rounded-xl shadow-lg">
                        <Camera size={14} />
                      </div>
                      <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                    </label>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <User size={12} /> Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-slate-50 px-5 py-4 rounded-2xl outline-none font-bold text-sm text-slate-900 placeholder:text-slate-400"
                      placeholder="e.g. Rahul Sharma"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <MapPin size={12} /> City / Area
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full bg-slate-50 px-5 py-4 rounded-2xl outline-none font-bold text-sm text-slate-900 placeholder:text-slate-400"
                      placeholder="e.g. South Delhi"
                    />
                  </div>
                </>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Mail size={12} /> Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 px-5 py-4 rounded-2xl outline-none font-bold text-sm text-slate-900 placeholder:text-slate-400"
                  placeholder="name@email.com"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Lock size={12} /> Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 px-5 py-4 rounded-2xl outline-none font-bold text-sm text-slate-900 placeholder:text-slate-400"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-lg active:scale-[0.98] transition-all flex items-center justify-center gap-3 shadow-xl"
              >
                {isLogin ? 'Login' : 'Sign Up'} <ArrowRight size={20} />
              </button>
            </form>

            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="w-full text-[11px] font-bold text-slate-500 uppercase tracking-widest"
            >
              {isLogin ? "New to Kamgaar? " : "Have an account? "}
              <span className="text-slate-900 underline underline-offset-4 decoration-2">
                {isLogin ? 'Create Account' : 'Login Now'}
              </span>
            </button>
          </div>
        </div>

        {!isLogin && (
          <div className="flex items-center gap-3 p-4 bg-orange-50 rounded-2xl border border-orange-100">
            <Info size={18} className="text-orange-600 shrink-0" />
            <p className="text-[10px] text-orange-700 font-bold leading-tight uppercase tracking-wider">
              Verification email will be sent after signup.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;