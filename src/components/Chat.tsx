import { useState, useRef, useEffect } from 'react';
import { Send, Loader2, User, Bot, Edit3, Sparkles } from 'lucide-react';
import { Message } from '../types';
import { cn } from '../lib/utils';
import Markdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';

interface ChatProps {
  messages: Message[];
  onSendMessage: (content: string) => Promise<void>;
  isLoading: boolean;
}

export function Chat({ messages, onSendMessage, isLoading }: ChatProps) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    
    const content = input;
    setInput('');
    await onSendMessage(content);
  };

  return (
    <div className="flex flex-col h-full bg-[#050505] border-r border-white/5 relative">
      {/* Chat Header */}
      <div className="px-6 py-5 border-b border-white/5 bg-[#050505]/50 backdrop-blur-2xl flex items-center justify-between sticky top-0 z-30">
        <div>
          <div className="flex items-center gap-3">
            <Sparkles className="w-4 h-4 text-white" />
            <h2 className="text-sm serif-title text-white !italic-none uppercase tracking-[0.2em]">
              Interview Session
            </h2>
          </div>
          <p className="caps-label !text-[8px] mt-2">Recording your legacy in real-time</p>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-8 space-y-8 scrollbar-hide">
        <AnimatePresence initial={false}>
          {messages.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full flex flex-col items-center justify-center text-zinc-400 space-y-8 text-center px-12"
            >
              <div className="relative group">
                <div className="absolute inset-0 bg-white/5 blur-2xl rounded-full group-hover:bg-white/10 transition-all" />
                <div className="relative w-20 h-20 bg-zinc-900 border border-white/5 rounded-[2.5rem] flex items-center justify-center shadow-2xl">
                  <Bot className="w-10 h-10 text-zinc-500" />
                </div>
              </div>
              <div className="space-y-4">
                <p className="text-2xl font-serif text-zinc-200 italic font-light">"Every life is a story worth telling."</p>
                <p className="caps-label !text-[10px] max-w-xs leading-relaxed opacity-40">
                  Share a memory, a feeling, or a milestone. I am here to listen and transcribe your journey.
                </p>
              </div>
            </motion.div>
          ) : (
            messages.map((msg, i) => (
              <motion.div 
                key={msg.id || i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  "flex gap-8 group",
                  msg.role === 'user' ? "flex-row-reverse" : ""
                )}
              >
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border transition-all duration-700",
                  msg.role === 'user' 
                    ? "bg-zinc-100 border-white text-zinc-950 shadow-2xl shadow-white/10" 
                    : "bg-zinc-900 border-white/5 text-zinc-300"
                )}>
                  {msg.role === 'user' ? <User className="w-6 h-6" /> : <Bot className="w-6 h-6" />}
                </div>
                
                <div className={cn(
                  "flex flex-col gap-3 max-w-[75%]",
                  msg.role === 'user' ? "items-end" : "items-start"
                )}>
                  <div className={cn(
                    "rounded-[2rem] px-8 py-6 text-lg leading-relaxed font-light transition-all duration-500",
                    msg.role === 'user' 
                      ? "bg-zinc-900/40 text-zinc-100 border border-white/5 rounded-tr-none" 
                      : "bg-zinc-900/20 text-zinc-200 border border-white/5 rounded-tl-none prose prose-invert prose-zinc max-w-none prose-p:leading-relaxed prose-p:font-serif prose-p:italic prose-p:text-xl"
                  )}>
                    {msg.role === 'user' ? (
                      <p className="whitespace-pre-wrap font-serif italic text-white">{msg.content}</p>
                    ) : (
                      <>
                        {(() => {
                          const suggestionsRegex = /```(?:json\s+)?suggestions\n([\s\S]*?)```/g;
                          const unclosedSuggestionsRegex = /```(?:json\s+)?suggestions\n([\s\S]*)$/;
                          
                          let cleanContent = msg.content;
                          let suggestions = null;

                          let match;
                          while ((match = suggestionsRegex.exec(msg.content)) !== null) {
                            cleanContent = cleanContent.replace(match[0], '');
                            try {
                              suggestions = JSON.parse(match[1]);
                            } catch (e) {
                              console.error("Failed to parse suggestions", e);
                            }
                          }

                          const unclosedMatch = msg.content.match(unclosedSuggestionsRegex);
                          if (unclosedMatch) {
                            cleanContent = cleanContent.replace(unclosedMatch[0], '');
                          }

                          return (
                            <>
                              <Markdown>{cleanContent}</Markdown>
                              {suggestions && Array.isArray(suggestions) && (
                                <div className="flex flex-wrap gap-2 mt-6 pt-6 border-t border-white/5">
                                  {suggestions.map((s: any, i: number) => (
                                    <button
                                      key={i}
                                      onClick={() => onSendMessage(s.prompt)}
                                      className="flex items-center gap-2 px-4 py-2 bg-zinc-900/50 hover:bg-zinc-800 text-zinc-300 text-[10px] uppercase tracking-[0.1em] rounded-full transition-all border border-white/5 hover:border-white/20 font-bold shadow-lg shadow-black/20 group/btn"
                                    >
                                      <Sparkles className="w-3 h-3 text-zinc-500 group-hover/btn:text-white transition-colors" />
                                      {s.label}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </>
                          );
                        })()}
                        {(msg.content.includes('*(I have created a new chapter') || msg.content.includes('*(I have updated the chapter')) && (
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="mt-8 pt-8 border-t border-white/5 flex justify-end"
                          >
                            <button 
                              onClick={() => {
                                const event = new CustomEvent('focus-draft');
                                window.dispatchEvent(event);
                              }}
                              className="flex items-center gap-4 px-8 py-4 bg-white text-zinc-950 rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-zinc-100 transition-all shadow-2xl shadow-white/5 group/btn active:scale-95"
                            >
                              <Edit3 className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                              Review Manuscript
                            </button>
                          </motion.div>
                        )}
                      </>
                    )}
                  </div>
                  <span className="caps-label !text-[8px] px-2 opacity-30">
                    {new Date(msg.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
        
        {isLoading && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-8"
          >
            <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-white/5 flex items-center justify-center shrink-0">
              <Loader2 className="w-6 h-6 animate-spin text-zinc-500" />
            </div>
            <div className="bg-zinc-900/20 border border-white/5 rounded-[2rem] rounded-tl-none px-8 py-6 flex items-center gap-4">
              <div className="flex gap-1.5">
                <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" />
              </div>
              <span className="caps-label !text-[9px]">Biographer is reflecting</span>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-6 bg-[#050505]/80 backdrop-blur-2xl border-t border-white/5 sticky bottom-0 z-30">
        <div className="flex flex-wrap gap-2 mb-4">
          {[
            { label: 'Write Prologue', prompt: 'Officially write the prologue for my book now.' },
            { label: 'Write Introduction', prompt: 'Officially write the introduction for my book now.' },
            { label: 'Write Next Chapter', prompt: 'Officially write the next chapter based on our recent discussion.' },
            { label: 'Write Index/Chapters', prompt: 'Officially write the Table of Contents / Index for my book.' },
          ].map((action) => (
            <button
              key={action.label}
              type="button"
              onClick={() => onSendMessage(action.prompt)}
              disabled={isLoading}
              className="px-3 py-1.5 bg-zinc-900/50 border border-white/5 rounded-full text-[9px] uppercase tracking-[0.2em] text-zinc-500 hover:text-white hover:border-white/10 transition-all disabled:opacity-50 font-bold"
            >
              {action.label}
            </button>
          ))}
        </div>
        <form onSubmit={handleSubmit} className="relative group flex items-end gap-3 bg-zinc-900/30 border border-white/5 rounded-[1.5rem] p-2 focus-within:border-white/10 transition-all">
          <textarea
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              e.target.style.height = 'auto';
              e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
            }}
            placeholder="Share a memory or tell a story..."
            className="w-full bg-transparent pl-4 pr-2 py-3 text-base text-white placeholder:text-zinc-700 focus:outline-none resize-none min-h-[48px] max-h-[200px] scrollbar-hide font-serif italic font-light leading-relaxed"
            rows={1}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
                setTimeout(() => {
                  if (e.target instanceof HTMLTextAreaElement) {
                    e.target.style.height = 'auto';
                  }
                }, 0);
              }
            }}
          />
          <div className="flex items-center gap-3 shrink-0 pr-1 pb-1">
            <span className="caps-label !text-[8px] opacity-0 group-focus-within:opacity-40 transition-opacity hidden sm:block">
              Return to send
            </span>
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="p-2.5 bg-white hover:bg-zinc-100 disabled:bg-zinc-900 disabled:text-zinc-800 text-zinc-950 rounded-xl transition-all shadow-xl shadow-white/5 active:scale-95"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
