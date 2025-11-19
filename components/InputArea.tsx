import React, { useState, useRef } from 'react';
import { Send, Paperclip, X, Image as ImageIcon } from 'lucide-react';
import { AppMode } from '../types';

interface InputAreaProps {
  onSend: (text: string, image?: string) => void;
  isLoading: boolean;
  currentMode: AppMode;
}

const InputArea: React.FC<InputAreaProps> = ({ onSend, isLoading, currentMode }) => {
  const [text, setText] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = () => {
    if ((!text.trim() && !imagePreview) || isLoading) return;
    onSend(text, imagePreview || undefined);
    setText('');
    setImagePreview(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const removeImage = () => {
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const isVisionMode = currentMode === AppMode.VISION;

  return (
    <div className="p-4 bg-slate-900 border-t border-slate-800">
      <div className="max-w-4xl mx-auto relative">
        {imagePreview && (
          <div className="absolute bottom-full left-0 mb-2 bg-slate-800 p-2 rounded-lg border border-slate-700 shadow-xl flex items-start gap-2">
            <img src={imagePreview} alt="Preview" className="h-24 rounded" />
            <button 
              onClick={removeImage}
              className="bg-slate-950 text-slate-400 hover:text-red-400 rounded-full p-1"
            >
              <X size={16} />
            </button>
          </div>
        )}
        
        <div className="flex items-end gap-2 bg-slate-950 p-2 rounded-xl border border-slate-700 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 transition-all">
          <button
            onClick={triggerFileUpload}
            disabled={isLoading}
            className={`p-2 rounded-lg transition-colors ${
              isLoading 
                ? 'text-slate-600 cursor-not-allowed' 
                : isVisionMode 
                  ? 'text-blue-400 hover:bg-blue-900/20' 
                  : 'text-slate-400 hover:bg-slate-800'
            }`}
            title="Upload Image (Best with Vision Mode)"
          >
            <Paperclip size={20} />
          </button>
          
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              currentMode === AppMode.DEEP_THINK ? "Ask for a derivation or proof..." :
              currentMode === AppMode.AGENTIC_CODING ? "Describe the simulation you need..." :
              currentMode === AppMode.VISION ? "Upload a schematic and ask to analyze..." :
              "Ask Volt-Mind..."
            }
            className="flex-1 bg-transparent text-slate-100 placeholder-slate-500 resize-none py-2 px-2 outline-none max-h-32 min-h-[2.5rem]"
            rows={1}
            style={{ height: 'auto', minHeight: '44px' }}
          />

          <button
            onClick={handleSend}
            disabled={(!text.trim() && !imagePreview) || isLoading}
            className={`p-2 rounded-lg transition-all ${
              (!text.trim() && !imagePreview) || isLoading
                ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-500 shadow-[0_0_15px_rgba(37,99,235,0.3)]'
            }`}
          >
            <Send size={20} />
          </button>
        </div>
        <div className="text-xs text-slate-500 mt-2 text-center">
          Volt-Mind can make mistakes. Always verify engineering calculations. High Voltage Safety Protocols Apply.
        </div>
      </div>
    </div>
  );
};

export default InputArea;
