import React from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { VoiceAssistantProvider } from '../../context/VoiceAssistantContext';
import { VoiceAssistantModal } from '../voice/VoiceAssistantModal';

interface MainLayoutProps {
  children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <VoiceAssistantProvider>
      <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-main)] overflow-x-clip">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-50 focus:rounded-lg focus:bg-[var(--accent-primary)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <Header />
        <main id="main-content" className="flex-1 min-w-0">
          {children}
        </main>
        <Footer />
        <VoiceAssistantModal />
      </div>
    </VoiceAssistantProvider>
  );
}
