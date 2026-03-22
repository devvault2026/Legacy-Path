import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ClerkProvider } from '@clerk/react';
import App from './App.tsx';
import './index.css';
import { ErrorBoundary } from './components/ErrorBoundary';

const PUBLISHABLE_KEY = (import.meta as any).env.VITE_CLERK_PUBLISHABLE_KEY;

if (!PUBLISHABLE_KEY) {
  console.error("Missing Clerk Publishable Key in environment variables");
}

const clerkAppearance = {
  layout: {
    hideAttribution: true,
    logoPlacement: 'none' as const,
    showOptionalFields: false,
  },
  variables: {
    colorPrimary: '#ffffff',
    colorText: '#ffffff',
    colorBackground: '#050505',
    colorInputBackground: '#0a0a0a',
    colorInputText: '#ffffff',
    colorTextSecondary: '#71717a',
    borderRadius: '1.5rem',
    fontFamily: 'Inter, sans-serif',
    colorDanger: '#ef4444',
    colorSuccess: '#22c55e',
    colorWarning: '#f59e0b',
  },
  elements: {
    card: 'bg-[#050505] border border-white/5 shadow-[0_0_100px_rgba(0,0,0,1)] p-12 w-full max-w-[480px] mx-auto rounded-[2.5rem]',
    headerTitle: 'font-serif italic text-5xl tracking-tighter text-white mb-4 text-center leading-none',
    headerSubtitle: 'text-zinc-500 text-[14px] font-medium mb-10 leading-relaxed text-center max-w-[340px] mx-auto',
    socialButtonsBlockButton: 'bg-zinc-950 border border-white/5 hover:bg-zinc-900 text-white h-14 transition-all rounded-2xl shadow-inner',
    socialButtonsBlockButtonText: 'font-bold tracking-widest text-[11px] uppercase',
    formButtonPrimary: 'bg-white text-black hover:bg-zinc-200 transition-all font-black uppercase tracking-[0.3em] text-[11px] h-14 mt-8 shadow-[0_20px_40px_rgba(255,255,255,0.1)] rounded-2xl w-full border-none',
    dividerLine: 'bg-zinc-900',
    dividerText: 'text-zinc-700 uppercase text-[10px] tracking-[0.4em] font-black mx-8',
    formFieldLabel: 'text-zinc-400 text-[11px] font-black mb-3 block uppercase tracking-[0.25em]',
    formFieldInput: 'bg-zinc-950 border border-white/5 focus:border-white/10 focus:ring-0 text-white h-14 rounded-2xl transition-all px-6 text-base placeholder:text-zinc-800 w-full font-light',
    identityPreviewText: 'text-white font-bold text-base tracking-tight',
    identityPreviewEditButtonIcon: 'text-zinc-400 w-4 h-4 hover:text-white transition-colors',
    formResendCodeLink: 'text-white hover:text-zinc-300 font-black text-[11px] uppercase tracking-widest',
    otpCodeFieldInput: 'bg-zinc-950 border border-white/5 text-white text-3xl h-20 rounded-2xl focus:border-white/10 text-center font-serif italic',
    formFieldAction: 'text-zinc-600 hover:text-white transition-all text-[11px] font-black uppercase tracking-widest',
    formFieldSuccessText: 'text-emerald-500 text-[11px] font-bold mt-2 uppercase tracking-wider',
    formFieldErrorText: 'text-rose-500 text-[11px] font-bold mt-2 uppercase tracking-wider',
    alert: 'bg-rose-500/5 border border-rose-500/10 text-rose-200 rounded-2xl p-5 mb-6 backdrop-blur-xl',
    alertText: 'text-[13px] font-medium leading-relaxed',
  }
};

const MissingKeyFallback = () => (
  <div className="min-h-screen bg-[#050505] flex items-center justify-center p-8 text-center">
    <div className="max-w-md space-y-6">
      <div className="w-16 h-16 bg-rose-500/10 text-rose-500 rounded-2xl flex items-center justify-center mx-auto mb-8">
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <h1 className="text-3xl font-serif italic text-white">Missing Configuration</h1>
      <p className="text-zinc-400 leading-relaxed">
        The application requires a Clerk Publishable Key to handle authentication. Please add <code className="bg-zinc-900 px-2 py-1 rounded text-zinc-300">VITE_CLERK_PUBLISHABLE_KEY</code> to your environment variables.
      </p>
    </div>
  </div>
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      {PUBLISHABLE_KEY ? (
        <ClerkProvider 
          publishableKey={PUBLISHABLE_KEY} 
          afterSignOutUrl="/"
        >
          <App />
        </ClerkProvider>
      ) : (
        <MissingKeyFallback />
      )}
    </ErrorBoundary>
  </StrictMode>,
);
