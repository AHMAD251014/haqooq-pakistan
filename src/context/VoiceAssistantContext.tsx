import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { VoiceOpenOptions } from '../types/voice';

interface VoiceAssistantContextValue {
  isOpen: boolean;
  openOptions: VoiceOpenOptions;
  openVoiceAssistant: (options?: VoiceOpenOptions) => void;
  closeVoiceAssistant: () => void;
}

const VoiceAssistantContext = createContext<VoiceAssistantContextValue | null>(null);

export function VoiceAssistantProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [openOptions, setOpenOptions] = useState<VoiceOpenOptions>({});

  const openVoiceAssistant = useCallback((options: VoiceOpenOptions = {}) => {
    setOpenOptions(options);
    setIsOpen(true);
  }, []);

  const closeVoiceAssistant = useCallback(() => {
    setIsOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      isOpen,
      openOptions,
      openVoiceAssistant,
      closeVoiceAssistant,
    }),
    [isOpen, openOptions, openVoiceAssistant, closeVoiceAssistant]
  );

  return (
    <VoiceAssistantContext.Provider value={value}>
      {children}
    </VoiceAssistantContext.Provider>
  );
}

export function useVoiceAssistant(): VoiceAssistantContextValue {
  const ctx = useContext(VoiceAssistantContext);
  if (!ctx) {
    throw new Error('useVoiceAssistant must be used inside VoiceAssistantProvider');
  }
  return ctx;
}
