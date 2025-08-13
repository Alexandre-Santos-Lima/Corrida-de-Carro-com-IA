import { create } from "zustand";

interface GameState {
  gamePhase: 'ready' | 'playing' | 'ended';
  
  // Actions
  startGame: () => void;
  endGame: () => void;
  restart: () => void;
}

export const useGame = create<GameState>()((set) => ({
  gamePhase: 'playing',
  
  startGame: () => {
    set({ gamePhase: 'playing' });
  },
  
  endGame: () => {
    set({ gamePhase: 'ended' });
  },
  
  restart: () => {
    set({ gamePhase: 'playing' });
  },
}));