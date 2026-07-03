import { create } from 'zustand';

export interface TranscriptMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export type CallStatus = 'idle' | 'connecting' | 'connected' | 'error';

interface CallState {
  status: CallStatus;
  isMuted: boolean;
  volumeLevel: number;
  transcriptBuffer: TranscriptMessage[];
  activeBookId: string | null;
  conversationId: string | null; // Track DB conversation ID
  setStatus: (status: CallStatus) => void;
  setMuted: (isMuted: boolean) => void;
  setVolumeLevel: (level: number) => void;
  addTranscriptMessage: (role: 'user' | 'assistant', content: string) => void;
  setTranscriptBuffer: (messages: TranscriptMessage[]) => void;
  clearTranscript: () => void;
  setActiveBookId: (bookId: string | null) => void;
  setConversationId: (id: string | null) => void;
}

export const useCallStore = create<CallState>((set) => ({
  status: 'idle',
  isMuted: false,
  volumeLevel: 0,
  transcriptBuffer: [],
  activeBookId: null,
  conversationId: null,

  setStatus: (status) => set({ status }),
  setMuted: (isMuted) => set({ isMuted }),
  setVolumeLevel: (volumeLevel) => set({ volumeLevel }),
  addTranscriptMessage: (role, content) =>
    set((state) => ({
      transcriptBuffer: [
        ...state.transcriptBuffer,
        {
          id: Math.random().toString(36).substring(7),
          role,
          content,
          timestamp: new Date(),
        },
      ],
    })),
  setTranscriptBuffer: (transcriptBuffer) => set({ transcriptBuffer }),
  clearTranscript: () => set({ transcriptBuffer: [] }),
  setActiveBookId: (activeBookId) => set({ activeBookId }),
  setConversationId: (conversationId) => set({ conversationId }),
}));
