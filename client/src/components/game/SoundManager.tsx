import { useEffect } from "react";
import { useAudio } from "../../lib/stores/useAudio";

export function SoundManager() {
  const { setBackgroundMusic, setHitSound, setSuccessSound } = useAudio();
  
  useEffect(() => {
    // Create simple audio objects for now without actual files
    const bgMusic = new Audio();
    bgMusic.loop = true;
    bgMusic.volume = 0.3;
    setBackgroundMusic(bgMusic);
    
    const hitSound = new Audio();
    hitSound.volume = 0.5;
    setHitSound(hitSound);
    
    const successSound = new Audio();
    successSound.volume = 0.7;
    setSuccessSound(successSound);
    
    return () => {
      bgMusic.pause();
    };
  }, [setBackgroundMusic, setHitSound, setSuccessSound]);
  
  return null;
}