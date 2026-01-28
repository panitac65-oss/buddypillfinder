import React, { useState } from 'react';
import { AppView, PillData } from './types';
import CameraView from './components/CameraView';
import ManualSearch from './components/ManualSearch';
import ResultDashboard from './components/ResultDashboard';
import AIChat from './components/AIChat';
import { CameraIcon, SearchIcon, MessageSquareIcon, PillIcon } from './components/Icons';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('home');
  const [currentPill, setCurrentPill] = useState<PillData | null>(null);

  const handlePillIdentified = (data: PillData) => {
    setCurrentPill(data);
    setView('dashboard');
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-white shadow-2xl relative overflow-hidden">
      
      {/* Content Area */}
      <div className="flex-1 overflow-hidden relative">
        {view === 'home' && (
          <div className="h-full flex flex-col p-6 bg-slate-50">
            <div className="mt-8 mb-8">
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-4 text-[#0284c7]">
                <PillIcon className="w-10 h-10" />
              </div>
              <h1 className="text-3xl font-bold text-slate-900 leading-tight">Buddy Pill<br/>Finder</h1>
              <p className="text-slate-500 mt-2">Clinical identification & dosing support system.</p>
            </div>

            <div className="space-y-4 flex-1">
              <button 
                onClick={() => setView('camera')}
                className="w-full bg-[#0284c7] hover:bg-sky-700 text-white p-5 rounded-2xl shadow-lg shadow-blue-200/50 flex items-center justify-between transition-all group"
              >
                <div className="flex flex-col items-start">
                  <span className="font-bold text-lg">Visual Identifier</span>
                  <span className="text-blue-100 text-sm">Scan pill with camera</span>
                </div>
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30">
                   <CameraIcon className="w-6 h-6" />
                </div>
              </button>

              <button 
                onClick={() => setView('manual')}
                className="w-full bg-white hover:bg-slate-50 text-slate-800 border border-gray-200 p-5 rounded-2xl shadow-sm flex items-center justify-between transition-all"
              >
                <div className="flex flex-col items-start">
                  <span className="font-bold text-lg">Manual Search</span>
                  <span className="text-slate-400 text-sm">Input shape, color, imprint</span>
                </div>
                <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
                   <SearchIcon className="w-6 h-6 text-slate-600" />
                </div>
              </button>
            </div>
          </div>
        )}

        {view === 'camera' && (
          <CameraView 
            onCapture={handlePillIdentified} 
            onClose={() => setView('home')} 
          />
        )}

        {view === 'manual' && (
          <ManualSearch 
            onResult={handlePillIdentified} 
            onBack={() => setView('home')} 
          />
        )}

        {view === 'dashboard' && currentPill && (
          <ResultDashboard 
            pillData={currentPill} 
            onBack={() => setView('home')} 
          />
        )}

        {view === 'chat' && (
            <AIChat onBack={() => setView('home')} />
        )}
      </div>

      {/* Persistent Bottom Nav (Hidden in Camera Mode) */}
      {view !== 'camera' && (
        <div className="bg-white border-t border-gray-200 pb-safe pt-2 px-6 flex justify-between items-center h-20">
          <button 
            onClick={() => setView('home')}
            className={`flex flex-col items-center gap-1 ${view === 'home' ? 'text-[#0284c7]' : 'text-gray-400'}`}
          >
            <PillIcon className="w-6 h-6" />
            <span className="text-[10px] font-medium">Home</span>
          </button>

          {/* Emergency / Quick Scan Button */}
          <button 
            onClick={() => setView('camera')}
            className="mb-8 bg-red-600 text-white rounded-full p-4 shadow-xl border-4 border-white active:scale-95 transition-transform"
            aria-label="Emergency Scan"
          >
            <CameraIcon className="w-7 h-7" />
          </button>

          <button 
            onClick={() => setView('chat')}
            className={`flex flex-col items-center gap-1 ${view === 'chat' ? 'text-[#0284c7]' : 'text-gray-400'}`}
          >
            <MessageSquareIcon className="w-6 h-6" />
            <span className="text-[10px] font-medium">Assistant</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default App;