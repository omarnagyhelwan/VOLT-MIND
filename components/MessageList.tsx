import React, { useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Message, Role, AppMode } from '../types';
import { Bot, User, Cpu, Eye, Terminal, LayoutTemplate } from 'lucide-react';
import HtmlPreview from './HtmlPreview';

interface MessageListProps {
  messages: Message[];
  isTyping: boolean;
}

const ModeIcon = ({ mode }: { mode?: AppMode }) => {
  if (!mode) return <Bot size={20} />;
  switch (mode) {
    case AppMode.DEEP_THINK: return <Cpu size={20} className="text-purple-400" />;
    case AppMode.AGENTIC_CODING: return <Terminal size={20} className="text-emerald-400" />;
    case AppMode.VISION: return <Eye size={20} className="text-blue-400" />;
    case AppMode.GENERATIVE_UI: return <LayoutTemplate size={20} className="text-orange-400" />;
    default: return <Bot size={20} />;
  }
};

const MessageList: React.FC<MessageListProps> = ({ messages, isTyping }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-6">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`flex gap-4 ${msg.role === Role.USER ? 'justify-end' : 'justify-start'}`}
        >
          {msg.role === Role.MODEL && (
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center flex-shrink-0 border border-slate-700 shadow-lg">
              <ModeIcon mode={msg.modeUsed} />
            </div>
          )}

          <div
            className={`max-w-[85%] lg:max-w-[75%] rounded-2xl p-5 shadow-md ${
              msg.role === Role.USER
                ? 'bg-blue-600 text-white rounded-tr-sm'
                : 'bg-slate-800/80 text-slate-100 border border-slate-700 rounded-tl-sm backdrop-blur-sm'
            }`}
          >
            {msg.image && (
              <div className="mb-4">
                <img 
                  src={msg.image} 
                  alt="User Upload" 
                  className="max-h-64 rounded-lg border border-slate-600 shadow-sm" 
                />
              </div>
            )}

            <div className="prose prose-invert prose-p:leading-relaxed prose-pre:bg-[#1e1e1e] max-w-none">
              <ReactMarkdown
                remarkPlugins={[remarkMath]}
                rehypePlugins={[rehypeKatex]}
                components={{
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || '');
                    const codeString = String(children).replace(/\n$/, '');
                    const isHtml = match && match[1] === 'html';
                    
                    if (!inline && match) {
                      return (
                        <div className="not-prose">
                           <SyntaxHighlighter
                            style={vscDarkPlus}
                            language={match[1]}
                            PreTag="div"
                            className="rounded-md text-sm my-2 border border-slate-700"
                            {...props}
                          >
                            {codeString}
                          </SyntaxHighlighter>
                          {/* If generated HTML in GenUI mode, show preview */}
                          {isHtml && (
                            <HtmlPreview code={codeString} />
                          )}
                        </div>
                      );
                    }
                    return (
                      <code className="bg-slate-700 text-slate-200 px-1.5 py-0.5 rounded text-sm font-mono" {...props}>
                        {children}
                      </code>
                    );
                  }
                }}
              >
                {msg.text}
              </ReactMarkdown>
            </div>
          </div>

          {msg.role === Role.USER && (
            <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 shadow-lg">
              <User size={20} />
            </div>
          )}
        </div>
      ))}
      
      {isTyping && (
        <div className="flex gap-4 justify-start animate-pulse">
          <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
            <Bot size={20} className="text-slate-400" />
          </div>
          <div className="bg-slate-800/50 px-4 py-3 rounded-2xl rounded-tl-sm border border-slate-700 flex items-center gap-1">
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms'}}></span>
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms'}}></span>
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms'}}></span>
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
};

export default MessageList;
