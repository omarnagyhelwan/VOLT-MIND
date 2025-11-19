import React, { useState, useEffect } from 'react';
import { Maximize2, Minimize2, RefreshCw } from 'lucide-react';

interface HtmlPreviewProps {
  code: string;
}

const HtmlPreview: React.FC<HtmlPreviewProps> = ({ code }) => {
  const [expanded, setExpanded] = useState(false);
  const [key, setKey] = useState(0); // Force re-render of iframe

  const toggleExpand = () => setExpanded(!expanded);
  const refresh = () => setKey(prev => prev + 1);

  return (
    <div className={`mt-4 border border-slate-700 rounded-lg overflow-hidden bg-white ${expanded ? 'fixed inset-4 z-50 shadow-2xl' : 'relative'}`}>
      <div className="bg-slate-100 border-b border-slate-200 px-4 py-2 flex justify-between items-center">
        <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          Interactive Artifact Preview
        </h3>
        <div className="flex gap-2">
          <button onClick={refresh} className="p-1 hover:bg-slate-200 rounded text-slate-600" title="Reload">
            <RefreshCw size={16} />
          </button>
          <button onClick={toggleExpand} className="p-1 hover:bg-slate-200 rounded text-slate-600" title={expanded ? "Minimize" : "Maximize"}>
            {expanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </div>
      </div>
      <div className={`w-full bg-white ${expanded ? 'h-[calc(100%-40px)]' : 'h-96'}`}>
        <iframe
          key={key}
          srcDoc={code}
          title="Generated Preview"
          className="w-full h-full border-none"
          sandbox="allow-scripts allow-popups allow-modals allow-forms allow-same-origin"
        />
      </div>
    </div>
  );
};

export default HtmlPreview;
