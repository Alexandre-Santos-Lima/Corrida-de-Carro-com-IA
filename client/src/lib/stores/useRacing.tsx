import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import * as THREE from "three";

interface RacePosition {
  racerId: number; // 0 = player, 1-3 = bots
  position: THREE.Vector3;
  lapCount: number;
  lastLapTime: number;
  totalTime: number;
}

interface RacingState {
  positions: RacePosition[];
  playerPosition: THREE.Vector3 | null;
  lapTimes: number[];
  currentLap: number;
  totalLaps: number;
  raceStartTime: number;
  raceTime: number;
  raceFinished: boolean;
  lastCheckpoint: { [racerId: number]: number };
  
  // Actions
  updatePlayerPosition: (position: THREE.Vector3) => void;
  updateBotPosition: (botId: number, position: THREE.Vector3) => void;
  checkLapCompletion: (racerId: number, position: THREE.Vector3) => void;
  resetRace: () => void;
  updateRaceTime: (time: number) => void;
}

const FINISH_LINE_X = 25; // X coordinate of finish line
const FINISH_LINE_THRESHOLD = 3; // Distance threshold for finish line detection
const CHECKPOINT_ANGLES = [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2]; // 4 checkpoints around the track

export const useRacing = create<RacingState>()(
  subscribeWithSelector((set, get) => ({
    positions: [
      { racerId: 0, position: new THREE.Vector3(25, 0.5, 0), lapCount: 0, lastLapTime: 0, totalTime: 0 },
      { racerId: 1, position: new THREE.Vector3(23, 0.5, -2), lapCount: 0, lastLapTime: 0, totalTime: 0 },
      { racerId: 2, position: new THREE.Vector3(27, 0.5, -2), lapCount: 0, lastLapTime: 0, totalTime: 0 },
      { racerId: 3, position: new THREE.Vector3(25, 0.5, -4), lapCount: 0, lastLapTime: 0, totalTime: 0 },
    ],
    playerPosition: null,
    lapTimes: [],
    currentLap: 1,
    totalLaps: 3,
    raceStartTime: Date.now(),
    raceTime: 0,
    raceFinished: false,
    lastCheckpoint: { 0: -1, 1: -1, 2: -1, 3: -1 },
    
    updatePlayerPosition: (position) => {
      set((state) => {
        const newPositions = [...state.positions];
        const playerIndex = newPositions.findIndex(p => p.racerId === 0);
        if (playerIndex !== -1) {
          newPositions[playerIndex].position = position.clone();
        }
        
        // Sort positions by progress (simplified by distance to finish line and lap count)
        newPositions.sort((a, b) => {
          if (a.lapCount !== b.lapCount) {
            return b.lapCount - a.lapCount; // Higher lap count = better position
          }
          // Same lap, check distance to finish line
          const aDistance = a.position.distanceTo(new THREE.Vector3(FINISH_LINE_X, 0, 0));
          const bDistance = b.position.distanceTo(new THREE.Vector3(FINISH_LINE_X, 0, 0));
          return aDistance - bDistance;
        });
        
        return {
          positions: newPositions,
          playerPosition: position.clone(),
        };
      });
    },
    
    updateBotPosition: (botId, position) => {
      set((state) => {
        const newPositions = [...state.positions];
        const botIndex = newPositions.findIndex(p => p.racerId === botId);
        if (botIndex !== -1) {
          newPositions[botIndex].position = position.clone();
        }
        
        // Sort positions
        newPositions.sort((a, b) => {
          if (a.lapCount !== b.lapCount) {
            return b.lapCount - a.lapCount;
          }
          const aDistance = a.position.distanceTo(new THREE.Vector3(FINISH_LINE_X, 0, 0));
          const bDistance = b.position.distanceTo(new THREE.Vector3(FINISH_LINE_X, 0, 0));
          return aDistance - bDistance;
        });
        
        return { positions: newPositions };
      });
    },
    
    checkLapCompletion: (racerId, position) => {
      const state = get();
      const currentTime = Date.now();
      
      // Check if racer crossed finish line
      const distanceToFinish = Math.abs(position.x - FINISH_LINE_X);
      const nearFinishLine = distanceToFinish < FINISH_LINE_THRESHOLD && Math.abs(position.z) < 5;
      
      if (nearFinishLine) {
        // Check if this is a valid lap completion (must have passed checkpoints)
        const lastCheckpoint = state.lastCheckpoint[racerId] || -1;
        
        if (lastCheckpoint >= 2) { // Must have passed at least half the track
          set((state) => {
            const newPositions = [...state.positions];
            const racerIndex = newPositions.findIndex(p => p.racerId === racerId);
            
            if (racerIndex !== -1) {
              const racer = newPositions[racerIndex];
              const lapTime = currentTime - (state.raceStartTime + racer.totalTime);
              
              racer.lapCount++;
              racer.lastLapTime = lapTime;
              racer.totalTime = currentTime - state.raceStartTime;
              
              // Reset checkpoint for next lap
              const newCheckpoints = { ...state.lastCheckpoint };
              newCheckpoints[racerId] = -1;
              
              // Update player-specific states
              if (racerId === 0) {
                const newLapTimes = [...state.lapTimes, lapTime];
                const newCurrentLap = Math.min(racer.lapCount + 1, state.totalLaps);
                const raceFinished = racer.lapCount >= state.totalLaps;
                
                return {
                  positions: newPositions,
                  lapTimes: newLapTimes,
                  currentLap: newCurrentLap,
                  raceFinished: raceFinished || state.raceFinished,
                  lastCheckpoint: newCheckpoints,
                };
              }
              
              return {
                positions: newPositions,
                lastCheckpoint: newCheckpoints,
                raceFinished: state.raceFinished || racer.lapCount >= state.totalLaps,
              };
            }
            
            return state;
          });
        }
      } else {
        // Check checkpoint progression
        const angle = Math.atan2(position.z, position.x);
        const normalizedAngle = angle < 0 ? angle + 2 * Math.PI : angle;
        
        for (let i = 0; i < CHECKPOINT_ANGLES.length; i++) {
          const checkpointAngle = CHECKPOINT_ANGLES[i];
          const angleDiff = Math.abs(normalizedAngle - checkpointAngle);
          
          if (angleDiff < 0.3 && i > (state.lastCheckpoint[racerId] || -1)) {
            set((state) => ({
              lastCheckpoint: {
                ...state.lastCheckpoint,
                [racerId]: i
              }
            }));
            break;
          }
        }
      }
    },
    
    resetRace: () => {
      set(() => ({
        positions: [
          { racerId: 0, position: new THREE.Vector3(25, 0.5, 0), lapCount: 0, lastLapTime: 0, totalTime: 0 },
          { racerId: 1, position: new THREE.Vector3(23, 0.5, -2), lapCount: 0, lastLapTime: 0, totalTime: 0 },
          { racerId: 2, position: new THREE.Vector3(27, 0.5, -2), lapCount: 0, lastLapTime: 0, totalTime: 0 },
          { racerId: 3, position: new THREE.Vector3(25, 0.5, -4), lapCount: 0, lastLapTime: 0, totalTime: 0 },
        ],
        playerPosition: null,
        lapTimes: [],
        currentLap: 1,
        raceStartTime: Date.now(),
        raceTime: 0,
        raceFinished: false,
        lastCheckpoint: { 0: -1, 1: -1, 2: -1, 3: -1 },
      }));
    },
    
    updateRaceTime: (time) => {
      set({ raceTime: time });
    },
  }))
);

// Auto-update race time
setInterval(() => {
  const state = useRacing.getState();
  if (!state.raceFinished) {
    state.updateRaceTime(Date.now() - state.raceStartTime);
  }
}, 100);