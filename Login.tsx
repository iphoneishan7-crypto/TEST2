import React, { useState, useEffect } from 'react';
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from 'firebase/auth';
import { auth } from './firebase';

const Login: React.FC = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Initialize RecaptchaVerifier - required by SDK even if testing is disabled
    if (!(window as any).recaptchaVerifier) {
      (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible'
      });
    }
  }, []);

  const onSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneNumber.length !== 10) {
      alert('Please enter a valid 10-digit number');
      return;
    }

    setLoading(true);
    try {
      const appVerifier = (window as any).recaptchaVerifier;
      const formattedPhone = `+91${phoneNumber}`;
      const result = await signInWithPhoneNumber(auth, formattedPhone, appVerifier);
      setConfirmationResult(result);
      setStep('otp');
    } catch (error: any) {
      console.error(error);
      alert('Error sending OTP: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const onVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmationResult || otp.length !== 6) {
      alert('Please enter a 6-digit OTP');
      return;
    }

    setLoading(true);
    try {
      await confirmationResult.confirm(otp);
      alert('Login Successful');
    } catch (error: any) {
      console.error(error);
      alert('Invalid OTP. Use 123456 for test numbers.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      maxWidth: '400px',
      margin: '100px auto',
      padding: '20px',
      border: '1px solid #ddd',
      borderRadius: '12px',
      textAlign: 'center',
      fontFamily: 'sans-serif'
    }}>
      <div id="recaptcha-container"></div>
      
      <h1>Kamgaar</h1>
      <p>Enter your phone number to login</p>

      {step === 'phone' ? (
        <form onSubmit={onSendOTP}>
          <div style={{ marginBottom: '15px' }}>
            <div style={{ display: 'flex', gap: '5px' }}>
              <span style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '4px', backgroundColor: '#eee' }}>+91</span>
              <input
                type="tel"
                placeholder="10 digit phone number"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                style={{ flex: 1, padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
                disabled={loading}
              />
            </div>
          </div>
          <button 
            type="submit" 
            disabled={loading || phoneNumber.length !== 10}
            style={{ width: '100%', padding: '12px', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            {loading ? 'Sending...' : 'Send OTP'}
          </button>
          <p style={{ fontSize: '12px', color: '#666', marginTop: '15px' }}>
            Try test number: 1234567890
          </p>
        </form>
      ) : (
        <form onSubmit={onVerifyOTP}>
          <div style={{ marginBottom: '15px' }}>
            <input
              type="text"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px', textAlign: 'center', letterSpacing: '4px', fontSize: '18px' }}
              disabled={loading}
              autoFocus
            />
          </div>
          <button 
            type="submit" 
            disabled={loading || otp.length !== 6}
            style={{ width: '100%', padding: '12px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>
          <button 
            type="button" 
            onClick={() => setStep('phone')}
            style={{ background: 'none', border: 'none', color: '#007bff', marginTop: '10px', cursor: 'pointer' }}
          >
            Change Phone Number
          </button>
          <p style={{ fontSize: '12px', color: '#666', marginTop: '15px' }}>
            Test OTP is usually: 123456
          </p>
        </form>
      )}
    </div>
  );
};

export default Login;
