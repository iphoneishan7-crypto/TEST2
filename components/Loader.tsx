import React from 'react';
import { HardHat } from 'lucide-react';

const Loader: React.FC = () => {
  return (
    <div className="fixed inset-0 bg-white z-[9999] flex flex-col items-center justify-center animate-fade-in">
      <div className="relative mb-8">
        <div className="w-24 h-24 border-4 border-slate-100 border-t-orange-500 rounded-full animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center text-orange-500">
          <HardHat size={40} />
        </div>
      </div>
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">KAMGAAR</h1>
        <p className="text-slate-400 font-medium tracking-wide">Workers at Your Doorstep</p>
      </div>
      <div className="absolute bottom-12 w-full text-center">
        <div className="flex justify-center gap-1">
          <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
          <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
          <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce"></div>
        </div>
      </div>
    </div>
  );
};

export default Loader;