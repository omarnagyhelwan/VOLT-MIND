import React, { useState, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import MessageList from './components/MessageList';
import InputArea from './components/InputArea';
import VoltMaster from './components/VoltMaster';
import { AppMode, Message, Role, NavView } from './types';
import { sendMessageToGemini } from './services/geminiService';
import { Menu, X, Bot, LayoutDashboard } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<NavView>(NavView.AI_CORE);
  
  // AI Core State
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: Role.MODEL,
      text: "# Welcome to Volt-Mind\n\nI am your specialized Electrical Engineering Assistant powered by **Gemini 3.0 Deep Think**. \n\nUse the **VoltMaster** tab for interactive engineering tools, or stay here for deep theoretical analysis.",
      timestamp: Date.now(),
      modeUsed: AppMode.DEEP_THINK
    }
  ]);
  const [currentMode, setCurrentMode] = useState<AppMode>(AppMode.DEEP_THINK);
  const [isLoading, setIsLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSendMessage = useCallback(async (text: string, image?: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      text,
      timestamp: Date.now(),
      image
    };

    setMessages((prev) => [...prev, newMessage]);
    setIsLoading(true);

    let effectiveMode = currentMode;
    if (image && currentMode !== AppMode.VISION) {
      effectiveMode = AppMode.VISION;
      setCurrentMode(AppMode.VISION); 
    }

    const loadingId = 'loading-' + Date.now();
    
    try {
      const responseText = await sendMessageToGemini({
        history: messages,
        currentMessage: text,
        mode: effectiveMode,
        image
      });

      const botMessage: Message = {
        id: loadingId,
        role: Role.MODEL,
        text: responseText,
        timestamp: Date.now(),
        modeUsed: effectiveMode
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: Date.now().toString(),
        role: Role.MODEL,
        text: "System Error: Unable to process request. Please try again.",
        timestamp: Date.now(),
        modeUsed: effectiveMode
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [messages, currentMode]);

  return (
    <div className="flex h-full bg-slate-950 text-slate-200 font-sans selection:bg-blue-500/30">
      {/* Main Navigation Rail (Leftmost) */}
      <div className="w-16 bg-slate-900 border-r border-slate-800 flex flex-col items-center py-4 gap-4 z-50">
         <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-400 flex items-center justify-center shadow-lg mb-4">
           <span className="font-bold text-white">V</span>
         </div>
         <button 
           onClick={() => setView(NavView.AI_CORE)}
           className={`p-3 rounded-xl transition-all ${view === NavView.AI_CORE ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-800'}`}
           title="AI Assistant"
         >
           <Bot size={24} />
         </button>
         <button 
           onClick={() => setView(NavView.VOLT_MASTER)}
           className={`p-3 rounded-xl transition-all ${view === NavView.VOLT_MASTER ? 'bg-cyan-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-800'}`}
           title="VoltMaster Suite"
         >
           <LayoutDashboard size={24} />
         </button>
      </div>

      {/* View Content */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* VIEW: AI CORE */}
        {view === NavView.AI_CORE && (
          <div className="flex w-full h-full">
             {/* Mobile Menu Overlay */}
             {mobileMenuOpen && (
                <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setMobileMenuOpen(false)} />
              )}
              
              {/* Sidebar (Desktop & Mobile) */}
              <div className={`fixed md:relative z-40 h-full transition-transform duration-300 transform ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
                <Sidebar 
                  currentMode={currentMode} 
                  onModeChange={(mode) => {
                    setCurrentMode(mode);
                    setMobileMenuOpen(false);
                  }} 
                />
              </div>

              {/* Chat Area */}
              <div className="flex-1 flex flex-col h-full relative">
                <div className="md:hidden h-14 bg-slate-900 border-b border-slate-800 flex items-center px-4 justify-between">
                  <span className="font-bold text-white">Volt-Mind AI</span>
                  <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-slate-300">
                    {mobileMenuOpen ? <X /> : <Menu />}
                  </button>
                </div>
                <MessageList messages={messages} isTyping={isLoading} />
                <InputArea 
                  onSend={handleSendMessage} 
                  isLoading={isLoading} 
                  currentMode={currentMode}
                />
              </div>
          </div>
        )}

        {/* VIEW: VOLT MASTER */}
        {view === NavView.VOLT_MASTER && (
          <div className="w-full h-full">
            <VoltMaster />
          </div>
        )}

      </div>
    </div>
  );
};

export default App;
