import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import RoleSelect from './pages/RoleSelect';
import WorkerSetup from './pages/WorkerSetup';
import ConsumerDashboard from './pages/ConsumerDashboard';
import WorkerDashboard from './pages/WorkerDashboard';
import Profile from './pages/Profile';
import Bookings from './pages/Bookings';
import ChatList from './pages/ChatList';
import ChatRoom from './pages/ChatRoom';
import Loader from './components/Loader';
import Navbar from './components/Layout/Navbar';
import EmailVerification from './components/EmailVerification';
import { auth } from './firebase';

const AppContent: React.FC = () => {
  const { user, profile, loading } = useAuth();
  const [initialTimer, setInitialTimer] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  useEffect(() => {
    // Initial branding splash
    const timer = setTimeout(() => setInitialTimer(false), 3500); 
    return () => clearTimeout(timer);
  }, []);

  // Effect to reload user on visibility change to catch email verification
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && auth.currentUser) {
        auth.currentUser.reload();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  if (loading || initialTimer) {
    return <Loader />;
  }

  if (!user) {
    return <Login />;
  }

  // Mandatory Email Verification Check
  if (!user.emailVerified) {
    return <EmailVerification />;
  }

  // Step 1: Force Role Selection
  if (!profile || !profile.role) {
    return <RoleSelect />;
  }

  // Step 2: Force Worker Profile Completion
  if (profile.role === 'worker' && !profile.setupComplete) {
    return <WorkerSetup />;
  }

  // Handle specialized Chat view
  if (activeChatId) {
    return <ChatRoom chatId={activeChatId} onBack={() => setActiveChatId(null)} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return profile.role === 'consumer' 
          ? <ConsumerDashboard onOpenChat={setActiveChatId} /> 
          : <WorkerDashboard />;
      case 'bookings':
        return <Bookings />;
      case 'chats':
        return <ChatList onOpenChat={setActiveChatId} />;
      case 'profile':
        return <Profile />;
      default:
        return <ConsumerDashboard onOpenChat={setActiveChatId} />;
    }
  };

  return (
    <div className="min-h-screen pb-20 max-w-md mx-auto bg-white shadow-2xl relative overflow-x-hidden">
      {renderContent()}
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;