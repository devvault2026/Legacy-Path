import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, Sparkles, Shield, Clock } from 'lucide-react';

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title, subtitle }) => {
  return (
    <div className="min-h-screen bg-[#050505] flex flex-col lg:flex-row overflow-hidden">
      {/* Left Side: Marketing / Branding */}
      <div className="lg:w-1/2 relative flex flex-col justify-center px-12 lg:px-24 py-20 bg-zinc-950 border-r border-white/5 overflow-hidden">
        {/* Background Accents */}
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-white/5 blur-[120px] rounded-full" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-white/2 blur-[80px] rounded-full" />
        </div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10"
        >
          <div className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-2xl shadow-white/20">
              <BookOpen className="w-6 h-6 text-black" />
            </div>
            <span className="text-2xl font-serif italic text-white tracking-tight">Legacy Path</span>
          </div>

          <h1 className="text-6xl lg:text-7xl font-serif italic text-white leading-[1.1] mb-8 tracking-tight">
            {title}
          </h1>
          
          <p className="text-xl text-zinc-300 font-light leading-relaxed mb-12 max-w-lg">
            {subtitle}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-white">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <span className="font-serif italic text-xl">AI Biographer</span>
              </div>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Our intelligent scribe listens to your voice and weaves your memories into a professional-grade narrative.
              </p>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-white">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <span className="font-serif italic text-xl">Private & Secure</span>
              </div>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Your legacy is yours alone. We use end-to-end encryption to ensure your stories remain strictly confidential.
              </p>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-white">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <span className="font-serif italic text-xl">Generational Gift</span>
              </div>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Create a living document that your children and grandchildren will cherish as their most valuable inheritance.
              </p>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-white">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <span className="font-serif italic text-xl">Elegant Design</span>
              </div>
              <p className="text-sm text-zinc-400 leading-relaxed">
                A reading experience as refined as a first-edition classic, automatically formatted for digital and print.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Floating Quote */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="mt-20 pt-12 border-t border-white/5"
        >
          <p className="text-zinc-500 italic font-serif text-lg leading-relaxed">
            "The stories we leave behind are the only immortality we truly possess."
          </p>
        </motion.div>
      </div>

      {/* Right Side: Auth Form */}
      <div className="lg:w-1/2 flex items-center justify-center p-8 lg:p-12 bg-[#050505]">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md"
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
};

export default AuthLayout;
