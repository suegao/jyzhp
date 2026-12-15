"use client";

import { useEffect, useRef, useState } from "react";
import AuthDialog from "@/components/hud/AuthDialog";
import BottomDock from "@/components/hud/BottomDock";
import TopHud from "@/components/hud/TopHud";
import TownMap from "@/components/map/TownMap";
import BackDoorScene from "@/components/scenes/BackDoorScene";
import EchoWallScene from "@/components/scenes/EchoWallScene";
import MilkBoxScene from "@/components/scenes/MilkBoxScene";
import PostSlotScene from "@/components/scenes/PostSlotScene";
import Toaster from "@/components/ui/Toaster";
import { SCENE_MAP, isSceneKey, type SceneKey } from "@/constants/scenes";
import { useSound } from "@/hooks/useSound";
import { useAuthStore } from "@/store/useAuthStore";
import { useUiStore } from "@/store/useUiStore";

function readSceneFromUrl(): SceneKey | null {
  if (typeof window === "undefined") {
    return null;
  }
  const scene = new URLSearchParams(window.location.search).get("scene");
  return isSceneKey(scene) ? scene : null;
}

export default function TownExperience() {
  const theme = useUiStore((state) => state.theme);
  const activeScene = useUiStore((state) => state.activeScene);
  const openScene = useUiStore((state) => state.openScene);
  const closeScene = useUiStore((state) => state.closeScene);
  const status = useAuthStore((state) => state.status);
  const [authOpen, setAuthOpen] = useState(false);
  const urlReady = useRef(false);
  useSound();

  useEffect(() => {
    void useUiStore.persist.rehydrate();
    void useAuthStore.getState().initialize();
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const initial = readSceneFromUrl();
    if (initial) {
      openScene(initial);
    }
    urlReady.current = true;

    const onPopState = () => {
      const scene = readSceneFromUrl();
      if (scene) {
        openScene(scene);
      } else {
        closeScene();
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [openScene, closeScene]);

  useEffect(() => {
    if (!urlReady.current) {
      return;
    }
    const target = activeScene ? `/?scene=${activeScene}` : "/";
    if (`${window.location.pathname}${window.location.search}` !== target) {
      window.history.pushState(null, "", target);
    }
  }, [activeScene]);

  useEffect(() => {
    if (status !== "authenticated") {
      return;
    }
    const refresh = () => {
      void useAuthStore.getState().refreshMe();
    };
    refresh();
    const timer = window.setInterval(refresh, 30_000);
    const onVisibility = () => {
      if (!document.hidden) {
        refresh();
      }
    };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [status]);

  const protectedScene = activeScene ? SCENE_MAP[activeScene].protected : false;
  const sceneNeedsAuth = protectedScene && status === "guest";
  const showAuth = authOpen || sceneNeedsAuth;
  const sceneOpen = (key: SceneKey) =>
    activeScene === key && (!SCENE_MAP[key].protected || status === "authenticated");

  const handleAuthClose = () => {
    setAuthOpen(false);
    const currentScene = useUiStore.getState().activeScene;
    const currentStatus = useAuthStore.getState().status;
    if (currentScene && SCENE_MAP[currentScene].protected && currentStatus !== "authenticated") {
      closeScene();
    }
  };

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-night-900 text-main">
      <TownMap />
      <TopHud onOpenAuth={() => setAuthOpen(true)} />
      <BottomDock />

      <PostSlotScene open={sceneOpen("shutter")} />
      <BackDoorScene open={sceneOpen("backdoor")} />
      <MilkBoxScene open={sceneOpen("milkbox")} />
      <EchoWallScene open={sceneOpen("echo")} />

      {protectedScene && status === "loading" ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-night-900/55 backdrop-blur-sm">
          <p className="rounded-full border border-line bg-night-800/85 px-4 py-2 text-xs tracking-widest text-muted">
            正在确认你的灯牌…
          </p>
        </div>
      ) : null}

      <AuthDialog open={showAuth} onClose={handleAuthClose} />
      <Toaster />
    </main>
  );
}
