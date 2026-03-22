import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ClerkProvider } from '@clerk/react';
import App from './App.tsx';
import './index.css';

const PUBLISHABLE_KEY = (import.meta as any).env.VITE_CLERK_PUBLISHABLE_KEY;

console.log("Clerk Publishable Key present:", !!PUBLISHABLE_KEY);

if (!PUBLISHABLE_KEY) {
  console.error("Missing Clerk Publishable Key in environment variables");
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ClerkProvider 
      publishableKey={PUBLISHABLE_KEY} 
      afterSignOutUrl="/"
      appearance={{
        layout: {
          hideAttribution: true,
          logoPlacement: 'none',
        },
        variables: {
          colorPrimary: '#ffffff',
          colorText: '#ffffff',
          colorBackground: '#0a0a0a',
          colorInputBackground: '#141414',
          colorInputText: '#ffffff',
          colorTextSecondary: '#a1a1aa',
          borderRadius: '1rem',
          fontFamily: 'Inter, sans-serif',
        },
        elements: {
          card: 'bg-[#0a0a0a] border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.8)] p-10',
          headerTitle: 'font-serif italic text-5xl tracking-tight text-white mb-3',
          headerSubtitle: 'text-zinc-300 text-[13px] font-medium mb-8 leading-relaxed',
          socialButtonsBlockButton: 'bg-zinc-900 border-zinc-800 hover:bg-zinc-800 text-white h-14 transition-all rounded-2xl',
          socialButtonsBlockButtonText: 'font-semibold tracking-wide text-sm',
          formButtonPrimary: 'bg-white text-black hover:bg-zinc-200 transition-all font-bold uppercase tracking-[0.2em] text-[12px] h-14 mt-6 shadow-2xl shadow-white/10 rounded-2xl',
          footerActionLink: 'text-white hover:underline transition-all font-bold text-sm',
          footerActionText: 'text-zinc-400 font-medium text-sm',
          dividerLine: 'bg-zinc-800',
          dividerText: 'text-zinc-500 uppercase text-[11px] tracking-[0.2em] font-bold mx-4',
          formFieldLabel: 'text-zinc-200 text-[13px] font-semibold mb-3 block',
          formFieldInput: 'bg-zinc-900 border-zinc-800 focus:border-white/40 focus:ring-0 text-white h-14 rounded-2xl transition-all px-6 text-lg',
          identityPreviewText: 'text-white font-semibold text-base',
          identityPreviewEditButtonIcon: 'text-white w-5 h-5',
          formResendCodeLink: 'text-white hover:underline font-bold text-sm',
          otpCodeFieldInput: 'bg-zinc-900 border-zinc-800 text-white text-2xl h-16 rounded-2xl focus:border-white/40',
        }
      }}
    >
      <App />
    </ClerkProvider>
  </StrictMode>,
);
