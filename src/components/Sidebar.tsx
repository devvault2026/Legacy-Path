import { Book as BookIcon, Clock, MessageSquare, Plus, FileText, Cpu, Trash2, X, Check, Sparkles, Library, User } from 'lucide-react';
import { cn } from '../lib/utils';
import { Chapter, Thread, ORModel, Book } from '../types';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserButton } from "@clerk/react";

interface SidebarProps {
  chapters: Chapter[];
  threads: Thread[];
  books: Book[];
  activeBookId: number | null;
  models: ORModel[];
  selectedModel: string;
  activeChapterId: number | null;
  activeThreadId: number | null;
  onSelectChapter: (id: number) => void;
  onSelectThread: (id: number) => void;
  onSelectBook: (id: number) => void;
  onNewBook: (title: string, description: string) => void;
  onNewThread: () => void;
  onDeleteThread: (id: number) => void;
  onOpenModelModal: () => void;
}

export function Sidebar({
  chapters,
  threads,
  books,
  activeBookId,
  models,
  selectedModel,
  activeChapterId,
  activeThreadId,
  onSelectChapter,
  onSelectThread,
  onSelectBook,
  onNewBook,
  onNewThread,
  onDeleteThread,
  onOpenModelModal
}: SidebarProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [isCreatingBook, setIsCreatingBook] = useState(false);
  const [newBookTitle, setNewBookTitle] = useState('');

  const currentModel = models.find(m => m.id === selectedModel);
  const filteredChapters = chapters.filter(c => !activeBookId || c.book_id === activeBookId);

  const handleCreateBook = () => {
    if (newBookTitle.trim()) {
      onNewBook(newBookTitle, '');
      setNewBookTitle('');
      setIsCreatingBook(false);
    }
  };

  return (
    <div className="w-80 bg-[#080808] border-r border-white/5 flex flex-col h-full text-zinc-200 select-none relative z-20">
      {/* Brand Header */}
      <div className="p-10 border-b border-white/5">
        <div className="flex items-center gap-4">
          <div className="relative group">
            <div className="absolute inset-0 bg-white/5 blur-xl rounded-full group-hover:bg-white/10 transition-all" />
            <div className="relative w-12 h-12 bg-zinc-900 border border-white/10 rounded-2xl flex items-center justify-center shadow-2xl">
              <BookIcon className="w-6 h-6 text-white" />
            </div>
          </div>
          <div>
            <h1 className="text-xl serif-title text-white">LegacyPath</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="w-1 h-1 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              <span className="caps-label !text-[8px]">Studio Active</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-10 flex flex-col gap-12 scrollbar-hide">
        {/* Books Section */}
        <div className="px-8">
          <div className="flex items-center justify-between mb-8 px-2">
            <h2 className="caps-label flex items-center gap-2.5">
              <Library className="w-3.5 h-3.5 text-zinc-400" />
              Your Collections
            </h2>
            <button 
              onClick={() => setIsCreatingBook(true)}
              className="p-2 bg-zinc-900/50 border border-white/5 rounded-xl text-zinc-500 hover:text-white hover:border-white/10 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <AnimatePresence>
            {isCreatingBook && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-6 px-2"
              >
                <input
                  type="text"
                  value={newBookTitle}
                  onChange={(e) => setNewBookTitle(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateBook()}
                  placeholder="Collection Title..."
                  className="w-full bg-zinc-900/50 border border-white/10 rounded-xl px-4 py-3 text-xs text-zinc-200 focus:border-white/20 focus:outline-none transition-all"
                  autoFocus
                />
                <div className="flex justify-end gap-3 mt-3">
                  <button onClick={() => setIsCreatingBook(false)} className="text-[9px] uppercase tracking-widest text-zinc-600 hover:text-zinc-400 font-bold">Cancel</button>
                  <button onClick={handleCreateBook} className="text-[9px] uppercase tracking-widest text-white hover:text-gold font-bold">Create</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-wrap gap-2.5 px-2">
            {books.map(book => (
              <button
                key={book.id}
                onClick={() => onSelectBook(book.id)}
                className={cn(
                  "px-4 py-2 rounded-full text-[9px] font-bold uppercase tracking-[0.15em] transition-all border",
                  activeBookId === book.id 
                    ? "bg-white text-zinc-950 border-white shadow-2xl shadow-white/10" 
                    : "bg-transparent border-white/5 text-zinc-400 hover:text-zinc-200 hover:border-white/10"
                )}
              >
                {book.title}
              </button>
            ))}
          </div>
        </div>

        {/* Bookshelf Section */}
        <div className="px-8">
          <div className="flex items-center justify-between mb-8 px-2">
            <h2 className="caps-label flex items-center gap-2.5">
              <FileText className="w-3.5 h-3.5 text-zinc-400" />
              Manuscript
            </h2>
            <span className="text-[9px] font-mono text-zinc-600 uppercase tracking-widest">{filteredChapters.length} Chapters</span>
          </div>
          
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {filteredChapters.length === 0 ? (
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-xs text-zinc-500 px-2 italic font-serif"
                >
                  The manuscript is blank...
                </motion.p>
              ) : (
                filteredChapters.map((chapter, idx) => (
                  <motion.button
                    key={chapter.id}
                    layout
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={() => onSelectChapter(chapter.id)}
                    className={cn(
                      "w-full text-left px-5 py-5 rounded-2xl text-sm transition-all duration-500 truncate border relative group overflow-hidden",
                      activeChapterId === chapter.id 
                        ? "bg-white text-zinc-950 font-bold border-white shadow-2xl scale-[1.02] z-10" 
                        : "bg-zinc-900/20 border-white/5 text-zinc-300 hover:text-zinc-100 hover:border-white/10 hover:bg-zinc-900/40",
                    )}
                  >
                    <div className="flex items-center gap-5">
                      <span className={cn(
                        "text-[9px] font-mono transition-opacity",
                        activeChapterId === chapter.id ? "opacity-40" : "opacity-20"
                      )}>
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="flex flex-col truncate">
                        <span className="truncate serif-title !italic-none !text-base tracking-normal">{chapter.title}</span>
                        {chapter.status === 'final' && (
                          <div className="flex items-center gap-1.5 mt-1">
                            <div className="w-1 h-1 rounded-full bg-emerald-500" />
                            <span className="text-[8px] uppercase tracking-[0.2em] text-emerald-600/80 font-bold">Archived</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.button>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Interviews Section */}
        <div className="px-8">
          <div className="flex items-center justify-between mb-8 px-2">
            <h2 className="caps-label flex items-center gap-2.5">
              <MessageSquare className="w-3.5 h-3.5 text-zinc-400" />
              Interview Log
            </h2>
            <button 
              onClick={onNewThread}
              className="p-2 bg-zinc-900/50 border border-white/5 rounded-xl text-zinc-500 hover:text-white hover:border-white/10 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          
          <div className="space-y-3">
            {threads.map(thread => (
              <div key={thread.id} className="group relative">
                <button
                  onClick={() => onSelectThread(thread.id)}
                  className={cn(
                    "w-full text-left px-5 py-4 rounded-2xl text-xs transition-all duration-500 truncate pr-12 border",
                    activeThreadId === thread.id 
                      ? "bg-zinc-900 border-white/10 text-white font-medium shadow-xl" 
                      : "bg-transparent border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/30"
                  )}
                >
                  {thread.title}
                </button>
                
                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center">
                  {confirmDeleteId === thread.id ? (
                    <div className="flex items-center bg-zinc-950 rounded-xl border border-white/10 overflow-hidden shadow-2xl">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteThread(thread.id);
                          setConfirmDeleteId(null);
                        }}
                        className="p-2 text-emerald-500 hover:bg-zinc-900"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmDeleteId(null);
                        }}
                        className="p-2 text-zinc-600 hover:bg-zinc-900"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmDeleteId(thread.id);
                      }}
                      className="p-2 text-zinc-800 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline Visualization */}
        <div className="px-8 pb-10">
          <h2 className="caps-label mb-8 px-2 flex items-center gap-2.5">
            <Clock className="w-3.5 h-3.5 text-zinc-400" />
            Chronology
          </h2>
          <div className="px-2 space-y-8 relative">
            <div className="absolute left-[7px] top-2 bottom-2 w-px bg-zinc-900" />
            {chapters.slice(0, 5).map(chapter => (
              <div key={chapter.id} className="relative pl-8 group cursor-pointer" onClick={() => onSelectChapter(chapter.id)}>
                <div className={cn(
                  "absolute left-0 top-1.5 w-3.5 h-3.5 rounded-full border-2 transition-all duration-700",
                  activeChapterId === chapter.id 
                    ? "bg-white border-white scale-125 shadow-[0_0_15px_rgba(255,255,255,0.4)]" 
                    : "bg-zinc-950 border-zinc-800 group-hover:border-zinc-600"
                )} />
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">
                    {chapter.event_date || 'Undated'}
                  </span>
                  <span className={cn(
                    "text-[12px] truncate transition-colors serif-title !italic-none",
                    activeChapterId === chapter.id ? "text-white font-medium" : "text-zinc-400 group-hover:text-zinc-200"
                  )}>
                    {chapter.title}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* User Profile & Model Selector Footer */}
      <div className="p-8 border-t border-white/5 bg-[#080808]/80 backdrop-blur-xl space-y-6">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-4">
            <UserButton 
              appearance={{
                elements: {
                  userButtonAvatarBox: "w-10 h-10 rounded-xl border border-white/10",
                  userButtonTrigger: "focus:shadow-none focus:outline-none"
                }
              }}
            />
            <div className="flex flex-col">
              <span className="caps-label !text-[8px]">Session</span>
              <span className="text-sm font-medium text-zinc-100">Biographer</span>
            </div>
          </div>
        </div>

        <button
          onClick={onOpenModelModal}
          className="w-full bg-zinc-900/30 border border-white/5 hover:border-white/10 rounded-2xl px-5 py-5 text-left transition-all group"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-zinc-900 flex items-center justify-center border border-white/5 group-hover:border-white/10 transition-colors">
                <Cpu className="w-5 h-5 text-zinc-400 group-hover:text-white transition-colors" />
              </div>
              <div className="flex flex-col">
                <span className="caps-label !text-[8px]">Intelligence</span>
                <span className="text-xs font-medium text-zinc-100 truncate max-w-[130px]">
                  {currentModel?.name || selectedModel.split('/').pop()}
                </span>
              </div>
            </div>
            <Sparkles className="w-4 h-4 text-zinc-600 group-hover:text-white transition-all" />
          </div>
        </button>
      </div>
    </div>
  );
}
