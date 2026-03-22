import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Search, Zap, Code, BookOpen, Star, 
  Coins, Cpu, Info, CheckCircle2, Sparkles,
  Flame, Shield, Globe
} from 'lucide-react';
import { ORModel } from '../types';
import { cn } from '../lib/utils';

interface ModelSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  models: ORModel[];
  selectedModel: string;
  onSelect: (id: string) => void;
}

type Category = 'all' | 'free' | 'writing' | 'coding' | 'most-used';

export function ModelSelectorModal({ isOpen, onClose, models, selectedModel, onSelect }: ModelSelectorModalProps) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category>('most-used');

  const categories = [
    { id: 'most-used', name: 'Most Used', icon: Flame },
    { id: 'free', name: 'Free Models', icon: Coins },
    { id: 'writing', name: 'Best for Writing', icon: BookOpen },
    { id: 'coding', name: 'Best for Coding', icon: Code },
    { id: 'all', name: 'All Models', icon: Globe },
  ];

  const filteredModels = useMemo(() => {
    let result = models;

    // Filter by category
    if (activeCategory === 'free') {
      result = result.filter(m => m.pricing?.prompt === "0" || m.id.includes('free'));
    } else if (activeCategory === 'writing') {
      const writingKeywords = ['claude-3.5-sonnet', 'gpt-4o', 'claude-3-opus', 'gemini-pro-1.5'];
      result = result.filter(m => writingKeywords.some(kw => m.id.toLowerCase().includes(kw)));
    } else if (activeCategory === 'coding') {
      const codingKeywords = ['claude-3.5-sonnet', 'deepseek-coder', 'gpt-4o', 'codellama'];
      result = result.filter(m => codingKeywords.some(kw => m.id.toLowerCase().includes(kw)));
    } else if (activeCategory === 'most-used') {
      const popularIds = [
        'anthropic/claude-3.5-sonnet',
        'openai/gpt-4o',
        'openai/gpt-4o-mini',
        'google/gemini-pro-1.5',
        'meta-llama/llama-3.1-70b-instruct',
        'deepseek/deepseek-chat'
      ];
      result = result.filter(m => popularIds.includes(m.id));
    }

    // Filter by search
    if (search) {
      result = result.filter(m => 
        m.name.toLowerCase().includes(search.toLowerCase()) || 
        m.id.toLowerCase().includes(search.toLowerCase())
      );
    }

    return result;
  }, [models, activeCategory, search]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        />

        {/* Modal Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-4xl h-[80vh] bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-serif font-bold text-zinc-100 flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-indigo-400" />
                Select Intelligence
              </h2>
              <p className="text-sm text-zinc-500 mt-1">Choose the brain for your biographer</p>
            </div>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-zinc-800 rounded-full text-zinc-400 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex flex-1 overflow-hidden">
            {/* Sidebar Categories */}
            <div className="w-64 border-r border-zinc-800 bg-zinc-950/50 p-4 flex flex-col gap-2">
              {categories.map(cat => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id as Category)}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                      activeCategory === cat.id 
                        ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20" 
                        : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {cat.name}
                  </button>
                );
              })}
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col bg-zinc-900/50">
              {/* Search Bar */}
              <div className="p-4 border-b border-zinc-800">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input 
                    type="text"
                    placeholder="Search models by name or provider..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-2.5 pl-10 pr-4 text-sm text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                  />
                </div>
              </div>

              {/* Models Grid */}
              <div className="flex-1 overflow-y-auto p-4">
                <div className="grid grid-cols-1 gap-3">
                  {filteredModels.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-zinc-500">
                      <Search className="w-12 h-12 mb-4 opacity-20" />
                      <p>No models found matching your criteria</p>
                    </div>
                  ) : (
                    filteredModels.map(model => {
                      const isSelected = selectedModel === model.id;
                      const isFree = model.pricing?.prompt === "0" || model.id.includes('free');
                      
                      return (
                        <button
                          key={model.id}
                          onClick={() => {
                            onSelect(model.id);
                            onClose();
                          }}
                          className={cn(
                            "group relative flex flex-col p-4 rounded-xl border transition-all text-left",
                            isSelected 
                              ? "bg-indigo-500/10 border-indigo-500/50 ring-1 ring-indigo-500/50" 
                              : "bg-zinc-950/50 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/50"
                          )}
                        >
                          <div className="flex items-start justify-between mb-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-zinc-100">{model.name}</h3>
                              {isFree && (
                                <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                                  Free
                                </span>
                              )}
                            </div>
                            {isSelected && (
                              <CheckCircle2 className="w-5 h-5 text-indigo-400" />
                            )}
                          </div>
                          
                          <p className="text-xs text-zinc-500 line-clamp-2 mb-3">
                            {model.description || "A powerful language model available via OpenRouter."}
                          </p>

                          <div className="flex items-center gap-4 mt-auto">
                            <div className="flex items-center gap-1.5 text-[10px] text-zinc-400 font-mono">
                              <Cpu className="w-3 h-3" />
                              {model.context_length ? `${(model.context_length / 1024).toFixed(0)}k context` : 'Unknown context'}
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] text-zinc-400 font-mono">
                              <Info className="w-3 h-3" />
                              {model.id.split('/')[0]}
                            </div>
                          </div>

                          {/* Hover Glow */}
                          <div className="absolute inset-0 rounded-xl bg-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-zinc-800 bg-zinc-950/50 flex items-center justify-between text-[10px] text-zinc-500 uppercase tracking-widest">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                {models.length} Models Available
              </span>
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-indigo-500" />
                Powered by OpenRouter
              </span>
            </div>
            <div>
              LegacyPath v1.0
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
