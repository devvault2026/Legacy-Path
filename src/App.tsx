import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Chat } from './components/Chat';
import { Draft } from './components/Draft';
import { ModelSelectorModal } from './components/ModelSelectorModal';
import { Chapter, Message, Thread, ORModel, Book } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { useAuth } from "@clerk/react";
import { Book as BookIcon, Sparkles, ArrowRight } from 'lucide-react';
import SignInPage from './pages/SignInPage';
import SignUpPage from './pages/SignUpPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/sign-in/*" element={<SignInPage />} />
        <Route path="/sign-up/*" element={<SignUpPage />} />
        <Route path="/*" element={<MainApp />} />
      </Routes>
    </BrowserRouter>
  );
}

function MainApp() {
  const { isLoaded, isSignedIn, userId } = useAuth();
  
  console.log("Auth State:", { isLoaded, isSignedIn, userId });

  const [threads, setThreads] = useState<Thread[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [activeBookId, setActiveBookId] = useState<number | null>(null);
  const [models, setModels] = useState<ORModel[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('deepseek/deepseek-chat');
  const [isModelModalOpen, setIsModelModalOpen] = useState(false);
  const [activeThreadId, setActiveThreadId] = useState<number | null>(null);
  const [activeChapterId, setActiveChapterId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  useEffect(() => {
    if (isSignedIn) {
      fetchThreads();
      fetchChapters();
      fetchBooks();
      fetchModels();
    }
  }, [isSignedIn]);

  const [activeView, setActiveView] = useState<'chat' | 'draft'>('chat');

  useEffect(() => {
    const handleFocusDraft = () => {
      // Find the most recent chapter and select it if nothing is active
      if (!activeChapterId && chapters.length > 0) {
        setActiveChapterId(chapters[chapters.length - 1].id);
      }
      setActiveView('draft');
    };
    window.addEventListener('focus-draft', handleFocusDraft);
    return () => window.removeEventListener('focus-draft', handleFocusDraft);
  }, [activeChapterId, chapters]);

  const handleSelectChapter = (id: number) => {
    setActiveChapterId(id);
    setActiveView('draft');
  };

  const handleSelectThread = (id: number) => {
    setActiveThreadId(id);
    setActiveView('chat');
  };

  const fetchModels = async () => {
    try {
      const res = await fetch('/api/models');
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const data = await res.json();
      if (Array.isArray(data)) {
        data.sort((a: ORModel, b: ORModel) => (a.name || a.id).localeCompare(b.name || b.id));
        setModels(data);
      } else {
        console.error('Expected array of models, got:', data);
        setModels([]);
      }
    } catch (e) {
      console.error('Failed to fetch models', e);
      setModels([]);
    }
  };

  useEffect(() => {
    if (activeThreadId) {
      fetchMessages(activeThreadId);
    } else {
      setMessages([]);
    }
  }, [activeThreadId]);

  const fetchThreads = async () => {
    try {
      const res = await fetch('/api/threads');
      const data = await res.json();
      if (Array.isArray(data)) {
        setThreads(data);
        if (data.length > 0 && !activeThreadId) {
          setActiveThreadId(data[0].id);
        } else if (data.length === 0) {
          handleNewThread();
        }
      } else {
        console.error('Expected array of threads, got:', data);
        setThreads([]);
      }
    } catch (e) {
      console.error('Failed to fetch threads', e);
      setThreads([]);
    }
  };

  const fetchBooks = async () => {
    try {
      const res = await fetch('/api/books');
      const data = await res.json();
      if (Array.isArray(data)) {
        setBooks(data);
        if (data.length > 0 && !activeBookId) {
          setActiveBookId(data[0].id);
        }
      }
    } catch (e) {
      console.error('Failed to fetch books', e);
    }
  };

  const fetchChapters = async () => {
    try {
      const res = await fetch('/api/chapters');
      const data = await res.json();
      if (Array.isArray(data)) {
        setChapters(data);
      } else {
        console.error('Expected array of chapters, got:', data);
        setChapters([]);
      }
    } catch (e) {
      console.error('Failed to fetch chapters', e);
      setChapters([]);
    }
  };

  const fetchMessages = async (threadId: number) => {
    try {
      const res = await fetch(`/api/threads/${threadId}/messages`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setMessages(data);
      } else {
        console.error('Expected array of messages, got:', data);
        setMessages([]);
      }
    } catch (e) {
      console.error('Failed to fetch messages', e);
      setMessages([]);
    }
  };

  const handleNewThread = async () => {
    try {
      const res = await fetch('/api/threads', { method: 'POST' });
      const newThread = await res.json();
      if (newThread && !newThread.error) {
        setThreads(prev => [newThread, ...prev]);
        setActiveThreadId(newThread.id);
      } else {
        console.error('Failed to create new thread:', newThread);
      }
    } catch (e) {
      console.error('Failed to create new thread', e);
    }
  };

  const handleNewBook = async (title: string, description: string) => {
    try {
      const res = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description })
      });
      const newBook = await res.json();
      if (newBook && !newBook.error) {
        setBooks(prev => [newBook, ...prev]);
        setActiveBookId(newBook.id);
      }
    } catch (e) {
      console.error('Failed to create new book', e);
    }
  };

  const handleDeleteThread = async (id: number) => {
    try {
      const res = await fetch(`/api/threads/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setThreads(prev => prev.filter(t => t.id !== id));
        if (activeThreadId === id) {
          setActiveThreadId(null);
        }
      }
    } catch (e) {
      console.error('Failed to delete thread', e);
    }
  };

  const handleSendMessage = async (content: string) => {
    if (!activeThreadId) return;

    // Optimistically add user message
    const userMsg: Message = {
      id: Date.now(),
      thread_id: activeThreadId,
      role: 'user',
      content,
      created_at: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMsg]);
    setIsChatLoading(true);

    // Create a placeholder for the AI response
    const aiMsgId = Date.now() + 1;
    const aiMsgPlaceholder: Message = {
      id: aiMsgId,
      thread_id: activeThreadId,
      role: 'assistant',
      content: '',
      created_at: new Date().toISOString()
    };
    setMessages(prev => [...prev, aiMsgPlaceholder]);

    try {
      const res = await fetch(`/api/threads/${activeThreadId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          content,
          currentChapterId: activeChapterId,
          currentBookId: activeBookId,
          model: selectedModel
        })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to send message');
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error('No reader available');

      const decoder = new TextDecoder();
      let accumulatedContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6).trim();
            if (dataStr === '[DONE]') continue;
            
            try {
              const data = JSON.parse(dataStr);
              if (data.content) {
                accumulatedContent += data.content;
                setMessages(prev => prev.map(m => 
                  m.id === aiMsgId ? { ...m, content: accumulatedContent } : m
                ));
              }
              if (data.threadTitle) {
                setThreads(prev => prev.map(t => 
                  t.id === activeThreadId ? { ...t, title: data.threadTitle } : t
                ));
              }
              if (data.activeChapterId) {
                setActiveChapterId(data.activeChapterId);
                setActiveView('draft'); // Automatically switch to draft view to show the new content
              }
              if (data.error) {
                throw new Error(data.error);
              }
            } catch (e) {
              console.error('Error parsing stream chunk:', e);
            }
          }
        }
      }

      // Refresh chapters in case the AI created/updated one
      fetchChapters();
    } catch (error: any) {
      console.error(error);
      // Removed alert() as it is blocked in iframes
      // Remove the empty AI message if it failed
      setMessages(prev => prev.filter(m => m.id !== aiMsgId));
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleSaveChapter = async (id: number, title: string, content: string, eventDate: string, status?: 'draft' | 'final', bookId?: number) => {
    await fetch(`/api/chapters/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, content, event_date: eventDate, status, book_id: bookId })
    });
    fetchChapters();
  };

  const activeChapter = Array.isArray(chapters) 
    ? chapters.find(c => c.id === activeChapterId) || null 
    : null;

  if (!isLoaded) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#050505] text-zinc-500">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-zinc-800 border-t-zinc-200 rounded-full animate-spin" />
          <p className="caps-label animate-pulse">Initializing Studio</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-[#050505] overflow-hidden font-sans text-zinc-300 relative">
      <div className="noise-overlay" />
      
      {!isSignedIn ? (
        <div className="flex-1 flex flex-col items-center justify-center relative z-10 p-8">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-md w-full text-center space-y-16"
          >
            <div className="flex flex-col items-center gap-8">
              <div className="relative">
                <div className="absolute inset-0 bg-white/5 blur-3xl rounded-full" />
                <div className="relative w-24 h-24 bg-zinc-900 border border-white/10 rounded-[2.5rem] flex items-center justify-center shadow-2xl">
                  <BookIcon className="w-10 h-10 text-white" />
                </div>
              </div>
              
              <div className="space-y-4">
                <h1 className="text-6xl serif-title text-white">LegacyPath</h1>
                <p className="caps-label">The Biographer's Studio</p>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-zinc-400 font-serif italic text-lg">"Your story is the greatest legacy you can leave behind."</p>
              <p className="text-zinc-600 text-[11px] uppercase tracking-widest leading-relaxed max-w-[280px] mx-auto opacity-60">
                An AI-powered sanctuary for capturing your life's milestones, memories, and wisdom.
              </p>
            </div>

            <div className="space-y-4 pt-8">
              <Link to="/sign-in" className="block w-full">
                <button className="w-full py-5 bg-zinc-100 text-zinc-950 rounded-2xl font-bold uppercase tracking-[0.2em] text-[10px] hover:bg-white transition-all shadow-2xl shadow-white/5 active:scale-[0.98] flex items-center justify-center gap-2">
                  Begin Your Session
                  <ArrowRight className="w-3 h-3" />
                </button>
              </Link>
              <Link to="/sign-up" className="block w-full">
                <button className="w-full py-5 bg-transparent border border-white/10 text-zinc-500 rounded-2xl font-bold uppercase tracking-[0.2em] text-[10px] hover:text-white hover:border-white/20 transition-all active:scale-[0.98]">
                  Create New Account
                </button>
              </Link>
            </div>

            <div className="pt-16 flex items-center justify-center gap-3 text-zinc-800">
              <div className="h-px w-8 bg-zinc-900" />
              <Sparkles className="w-3 h-3" />
              <span className="text-[9px] uppercase tracking-[0.3em] font-bold">Powered by Advanced Biographer AI</span>
              <div className="h-px w-8 bg-zinc-900" />
            </div>
          </motion.div>
        </div>
      ) : (
        <>
          <Sidebar 
            chapters={chapters}
            threads={threads}
            books={books}
            activeBookId={activeBookId}
            onSelectBook={setActiveBookId}
            onNewBook={handleNewBook}
            models={models}
            selectedModel={selectedModel}
            activeChapterId={activeChapterId}
            activeThreadId={activeThreadId}
            onSelectChapter={handleSelectChapter}
            onSelectThread={handleSelectThread}
            onNewThread={handleNewThread}
            onDeleteThread={handleDeleteThread}
            onOpenModelModal={() => setIsModelModalOpen(true)}
          />
          
          <main className="flex-1 flex flex-col h-full relative z-10">
            {/* Mode Switcher */}
            <div className="absolute top-8 left-1/2 -translate-x-1/2 z-50 flex items-center bg-zinc-900/40 backdrop-blur-2xl border border-white/5 rounded-full p-1.5 shadow-2xl">
              <button
                onClick={() => setActiveView('chat')}
                className={cn(
                  "px-8 py-2.5 rounded-full text-[9px] font-bold uppercase tracking-[0.2em] transition-all duration-500",
                  activeView === 'chat' 
                    ? "bg-white text-zinc-950 shadow-xl" 
                    : "text-zinc-500 hover:text-zinc-300"
                )}
              >
                Interview
              </button>
              <button
                onClick={() => setActiveView('draft')}
                className={cn(
                  "px-8 py-2.5 rounded-full text-[9px] font-bold uppercase tracking-[0.2em] transition-all duration-500",
                  activeView === 'draft' 
                    ? "bg-white text-zinc-950 shadow-xl" 
                    : "text-zinc-500 hover:text-zinc-300"
                )}
              >
                Manuscript
              </button>
            </div>

            <AnimatePresence mode="wait">
              {activeView === 'chat' ? (
                <motion.div 
                  key="chat"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="flex-1 h-full"
                >
                  <Chat 
                    messages={messages}
                    onSendMessage={handleSendMessage}
                    isLoading={isChatLoading}
                  />
                </motion.div>
              ) : (
                <motion.div 
                  key="draft"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="flex-1 h-full"
                >
                  <Draft 
                    chapter={activeChapter}
                    chapters={chapters}
                    books={books}
                    onSave={handleSaveChapter}
                    onSelectChapter={setActiveChapterId}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          <ModelSelectorModal 
            isOpen={isModelModalOpen}
            onClose={() => setIsModelModalOpen(false)}
            models={models}
            selectedModel={selectedModel}
            onSelect={setSelectedModel}
          />
        </>
      )}
    </div>
  );
}
