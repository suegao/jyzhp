"use client";

import { useCallback, useEffect } from "react";
import { playSound, setAmbientRain, setMasterMuted, unlockAudio } from "@/lib/soundManager";
import { useUiStore } from "@/store/useUiStore";

type PlayableSound = "door" | "paper" | "seal" | "chime";

export function useSound() {
  const soundEnabled = useUiStore((state) => state.soundEnabled);
  const rainEnabled = useUiStore((state) => state.rainEnabled);

  useEffect(() => {
    setMasterMuted(!soundEnabled);
    setAmbientRain(soundEnabled && rainEnabled);
  }, [soundEnabled, rainEnabled]);

  useEffect(() => {
    const unlock = () => {
      void unlockAudio();
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  const play = useCallback((name: PlayableSound) => {
    if (useUiStore.getState().soundEnabled) {
      void playSound(name);
    }
  }, []);

  return { play };
}
