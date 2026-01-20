import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { MessageCircle, User, ChevronRight } from 'lucide-react';

interface Props {
  onOpenChat: (chatId: string) => void;
}

const ChatList: React.FC<Props> = ({ onOpenChat }) => {
  const { user } = useAuth();
  const [chats, setChats] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    // Listening for active chat documents
    const q = query(collection(db, 'chats'), where('participants', 'array-contains', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setChats(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      setError(null);
    }, (err) => {
      console.error(err);
      setError("Failed to load messages.");
    });
    return () => unsubscribe();
  }, [user]);

  return (
    <div className="min-h-screen bg-slate-50 p-6 animate-fade-in">
      <h1 className="text-3xl font-black text-slate-900 mb-8 tracking-tight">MESSAGES</h1>
      
      {error && (
        <div className="bg-red-50 border border-red-100 p-4 rounded-2xl text-red-600 text-sm font-bold mb-4">
          {error}
        </div>
      )}

      {chats.length === 0 ? (
        <div className="bg-white p-12 rounded-[40px] text-center space-y-4 border border-slate-100">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-200">
            <MessageCircle size={36} />
          </div>
          <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">No active conversations.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {chats.map(chat => (
            <button 
              key={chat.id} 
              onClick={() => onOpenChat(chat.id)}
              className="w-full bg-white p-6 rounded-[32px] border border-slate-100 flex items-center justify-between group active:scale-[0.98] transition-transform shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-colors shadow-inner">
                  <User size={28} />
                </div>
                <div className="text-left">
                  <h4 className="font-black text-slate-900 truncate w-40">Partner Chat</h4>
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest truncate w-40">{chat.lastMessage || 'Open conversation'}</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-slate-200 group-hover:text-slate-900 transition-colors" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChatList;