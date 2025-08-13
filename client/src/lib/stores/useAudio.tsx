import { create } from "zustand";

interface AudioState {
  isMuted: boolean;
  backgroundMusic: HTMLAudioElement | null;
  hitSound: HTMLAudioElement | null;
  successSound: HTMLAudioElement | null;
  
  // Actions
  toggleMute: () => void;
  setBackgroundMusic: (audio: HTMLAudioElement) => void;
  setHitSound: (audio: HTMLAudioElement) => void;
  setSuccessSound: (audio: HTMLAudioElement) => void;
  playHit: () => void;
  playSuccess: () => void;
  playBackgroundMusic: () => void;
  stopBackgroundMusic: () => void;
}

export const useAudio = create<AudioState>()((set, get) => ({
  isMuted: true, // Start muted by default
  backgroundMusic: null,
  hitSound: null,
  successSound: null,
  
  toggleMute: () => {
    set((state) => {
      const newMuted = !state.isMuted;
      
      // Update all audio volumes
      if (state.backgroundMusic) {
        state.backgroundMusic.muted = newMuted;
        if (!newMuted) {
          state.backgroundMusic.play().catch(() => {});
        } else {
          state.backgroundMusic.pause();
        }
      }
      
      return { isMuted: newMuted };
    });
  },
  
  setBackgroundMusic: (audio) => {
    set({ backgroundMusic: audio });
  },
  
  setHitSound: (audio) => {
    set({ hitSound: audio });
  },
  
  setSuccessSound: (audio) => {
    set({ successSound: audio });
  },
  
  playHit: () => {
    const state = get();
    if (!state.isMuted && state.hitSound) {
      state.hitSound.currentTime = 0;
      state.hitSound.play().catch(() => {});
    }
  },
  
  playSuccess: () => {
    const state = get();
    if (!state.isMuted && state.successSound) {
      state.successSound.currentTime = 0;
      state.successSound.play().catch(() => {});
    }
  },
  
  playBackgroundMusic: () => {
    const state = get();
    if (!state.isMuted && state.backgroundMusic) {
      state.backgroundMusic.play().catch(() => {});
    }
  },
  
  stopBackgroundMusic: () => {
    const state = get();
    if (state.backgroundMusic) {
      state.backgroundMusic.pause();
    }
  },
}));