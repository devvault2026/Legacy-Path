import { Chapter, Book } from '../types';
import Markdown from 'react-markdown';
import { Calendar, Save, Edit3, X, Maximize2, Minimize2, ChevronLeft, ChevronRight, Type, CheckCircle2, Library } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface DraftProps {
  chapter: Chapter | null;
  chapters: Chapter[];
  books: Book[];
  onSave: (id: number, title: string, content: string, eventDate: string, status?: 'draft' | 'final', bookId?: number) => Promise<void>;
  onSelectChapter: (id: number) => void;
}

export function Draft({ chapter, chapters, books, onSave, onSelectChapter }: DraftProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [selectedBookId, setSelectedBookId] = useState<number | undefined>(undefined);
  const [isSaving, setIsSaving] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);

  useEffect(() => {
    if (chapter) {
      setTitle(chapter.title);
      setContent(chapter.content);
      setEventDate(chapter.event_date || '');
      setSelectedBookId(chapter.book_id || undefined);
      setIsEditing(false);
    }
  }, [chapter]);

  if (!chapter) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-zinc-600 bg-zinc-950 p-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md"
        >
          <div className="w-24 h-24 bg-zinc-900/50 rounded-full flex items-center justify-center mx-auto mb-8 border border-zinc-800/50">
            <Edit3 className="w-10 h-10 text-zinc-700" />
          </div>
          <h2 className="text-2xl font-serif font-light text-zinc-200 mb-4 tracking-tight">The Writer's Studio</h2>
          <p className="text-sm leading-relaxed text-zinc-300 font-light">
            Your life story begins here. Select a chapter from your bookshelf or continue your conversation with the biographer to generate a new draft.
          </p>
        </motion.div>
      </div>
    );
  }

  const handleSave = async (status: 'draft' | 'final' = 'draft') => {
    setIsSaving(true);
    await onSave(chapter.id, title, content, eventDate, status, selectedBookId);
    setIsSaving(false);
    setIsEditing(false);
  };

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const currentIndex = chapters.findIndex(c => c.id === chapter.id);
  const prevChapter = chapters[currentIndex - 1];
  const nextChapter = chapters[currentIndex + 1];

  return (
    <div className={`h-full flex flex-col bg-[#050505] text-zinc-200 transition-all duration-700 ${isFocusMode ? 'fixed inset-0 z-50' : 'relative'}`}>
      {/* Header */}
      <div className="px-10 py-8 border-b border-white/5 flex items-center justify-between bg-[#050505]/80 backdrop-blur-2xl sticky top-0 z-30">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => prevChapter && onSelectChapter(prevChapter.id)}
              disabled={!prevChapter}
              className="p-2.5 text-zinc-600 hover:text-white disabled:opacity-10 transition-all bg-zinc-900/50 border border-white/5 rounded-xl"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button 
              onClick={() => nextChapter && onSelectChapter(nextChapter.id)}
              disabled={!nextChapter}
              className="p-2.5 text-zinc-600 hover:text-white disabled:opacity-10 transition-all bg-zinc-900/50 border border-white/5 rounded-xl"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          
          <div className="h-10 w-px bg-white/5" />

          {isEditing ? (
            <div className="flex flex-col gap-1 min-w-[350px]">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-transparent border-none p-0 text-3xl serif-title focus:ring-0 placeholder:text-zinc-800 text-white"
                placeholder="Untitled Chapter"
              />
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                  <input
                    type="text"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="bg-transparent border-none p-0 text-[10px] font-mono text-zinc-300 focus:ring-0 placeholder:text-zinc-800 uppercase tracking-widest"
                    placeholder="Period (e.g. 1995)"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Library className="w-3.5 h-3.5 text-zinc-400" />
                  <select
                    value={selectedBookId || ''}
                    onChange={(e) => setSelectedBookId(e.target.value ? Number(e.target.value) : undefined)}
                    className="bg-transparent border-none p-0 text-[10px] font-mono text-zinc-300 focus:ring-0 cursor-pointer uppercase tracking-widest"
                  >
                    <option value="" className="bg-zinc-950">No Collection</option>
                    {books.map(book => (
                      <option key={book.id} value={book.id} className="bg-zinc-950">{book.title}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-4">
                <h1 className="text-3xl serif-title text-white">{chapter.title}</h1>
                {chapter.status === 'final' && (
                  <span className="flex items-center gap-2 px-3 py-1 bg-emerald-500/5 border border-emerald-500/10 rounded-full text-[8px] uppercase tracking-[0.2em] text-emerald-500 font-bold">
                    <CheckCircle2 className="w-3 h-3" />
                    Archived
                  </span>
                )}
              </div>
              <div className="flex items-center gap-6 mt-2">
                <span className="caps-label !text-[8px]">Chapter {currentIndex + 1}</span>
                {chapter.event_date && (
                  <span className="caps-label !text-[8px] flex items-center gap-2">
                    <Calendar className="w-3 h-3 text-zinc-400" />
                    {chapter.event_date}
                  </span>
                )}
                {chapter.book_id && (
                  <span className="caps-label !text-[8px] flex items-center gap-2">
                    <Library className="w-3 h-3 text-zinc-400" />
                    {books.find(b => b.id === chapter.book_id)?.title}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden lg:flex items-center gap-3 mr-6 caps-label !text-[9px]">
            <Type className="w-3.5 h-3.5 text-zinc-400" />
            {wordCount} Words
          </div>

          <button
            onClick={() => setIsFocusMode(!isFocusMode)}
            className="p-3 text-zinc-400 hover:text-white bg-zinc-900/50 border border-white/5 rounded-xl transition-all"
            title={isFocusMode ? "Exit Focus Mode" : "Focus Mode"}
          >
            {isFocusMode ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>

          <div className="h-8 w-px bg-white/5" />

          {isEditing ? (
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsEditing(false)}
                className="px-6 py-3 text-[10px] uppercase tracking-[0.2em] text-zinc-500 hover:text-white transition-all font-bold"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSave('draft')}
                disabled={isSaving}
                className="px-8 py-3 bg-zinc-900 border border-white/10 hover:border-white/20 text-zinc-300 rounded-2xl text-[10px] uppercase tracking-[0.2em] font-bold transition-all disabled:opacity-50 active:scale-95"
              >
                Save Draft
              </button>
              <button
                onClick={() => handleSave('final')}
                disabled={isSaving}
                className="px-10 py-3 bg-white hover:bg-zinc-100 text-zinc-950 rounded-2xl text-[10px] uppercase tracking-[0.2em] font-bold transition-all disabled:opacity-50 shadow-2xl shadow-white/5 flex items-center gap-3 active:scale-95"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isSaving ? 'Archiving...' : 'Archive Manuscript'}
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="px-10 py-3 bg-zinc-900 border border-white/10 hover:border-white/20 text-white rounded-2xl text-[10px] uppercase tracking-[0.2em] font-bold transition-all active:scale-95"
            >
              Edit Manuscript
            </button>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto bg-[#050505] selection:bg-zinc-100 selection:text-zinc-950 scrollbar-hide">
        <div className={`max-w-3xl mx-auto px-10 py-24 lg:py-40 transition-all duration-1000 ${isFocusMode ? 'max-w-4xl' : ''}`}>
          <AnimatePresence mode="wait">
            {isEditing ? (
              <motion.div
                key="edit"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              >
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full min-h-[70vh] bg-transparent border-none p-0 text-zinc-100 font-serif italic text-2xl leading-[1.8] focus:ring-0 resize-none placeholder:text-zinc-800"
                  placeholder="The story begins..."
                  autoFocus
                />
              </motion.div>
            ) : (
              <motion.div
                key="view"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                className="prose prose-invert prose-zinc prose-2xl font-serif max-w-none 
                  prose-p:leading-[2] prose-p:text-zinc-200 prose-p:mb-12 prose-p:italic prose-p:font-light
                  prose-headings:font-serif prose-headings:italic prose-headings:tracking-tight prose-headings:text-white
                  prose-strong:text-white prose-em:text-zinc-200
                  prose-blockquote:border-white/10 prose-blockquote:text-zinc-300 prose-blockquote:italic prose-blockquote:font-light"
              >
                <Markdown>{chapter.content}</Markdown>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Footer / Status */}
      {!isFocusMode && (
        <div className="px-10 py-6 border-t border-white/5 bg-[#050505]/80 backdrop-blur-2xl flex items-center justify-between sticky bottom-0 z-30">
          <div className="caps-label !text-[8px]">
            LegacyPath Studio — Volume {currentIndex + 1}
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/50 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.3)]" />
              <span className="caps-label !text-[8px]">Synchronized</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
