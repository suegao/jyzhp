"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { TransformComponent, TransformWrapper, type ReactZoomPanPinchRef } from "react-zoom-pan-pinch";
import { SCENES, type SceneDefinition } from "@/constants/scenes";
import { useUiStore } from "@/store/useUiStore";
import { cn } from "@/lib/cn";
import AtmosphereCanvas from "./AtmosphereCanvas";
import TownArtwork from "./TownArtwork";

export default function TownMap() {
  const transformRef = useRef<ReactZoomPanPinchRef>(null);
  const theme = useUiStore((state) => state.theme);
  const activeScene = useUiStore((state) => state.activeScene);
  const openScene = useUiStore((state) => state.openScene);

  const handleLandmark = (scene: SceneDefinition) => {
    const node = document.getElementById(`landmark-${scene.key}`);
    if (node && transformRef.current) {
      transformRef.current.zoomToElement(node, 1.04, 380, "easeOut");
    }
    openScene(scene.key);
  };

  const active = activeScene ? SCENES.find((scene) => scene.key === activeScene) : null;

  return (
    <div className="absolute inset-0 overflow-hidden bg-night-900">
      <TransformWrapper
        ref={transformRef}
        initialScale={0.74}
        minScale={0.48}
        maxScale={1.9}
        centerOnInit
        limitToBounds={false}
        wheel={{ step: 0.08 }}
        doubleClick={{ disabled: true }}
        panning={{ velocityDisabled: true }}
      >
        <TransformComponent
          wrapperStyle={{ width: "100%", height: "100%" }}
          contentStyle={{ width: "1400px", height: "860px" }}
        >
          <div className="relative h-[860px] w-[1400px] select-none">
            <TownArtwork />
            <AtmosphereCanvas theme={theme} />

            {active ? (
              <motion.div
                aria-hidden
                className="pointer-events-none absolute left-0 top-0 z-[3]"
                initial={false}
                animate={{ x: active.x - 22, y: active.y - 122 }}
                transition={{ type: "spring", stiffness: 120, damping: 20 }}
              >
                <div className="relative flex h-16 w-11 flex-col items-center">
                  <div className="absolute -inset-7 rounded-full bg-lamp/25 blur-2xl" />
                  <div className="relative h-3 w-3 rounded-full bg-lamp shadow-[0_0_18px_rgba(245,158,11,0.95)]" />
                  <div className="mt-1 h-9 w-7 rounded-b-full rounded-t-sm border border-lamp/70 bg-lamp/20 shadow-[inset_0_0_14px_rgba(245,158,11,0.45)]">
                    <div className="mx-auto mt-2 h-4 w-2.5 rounded-full bg-lamp-glow/80" />
                  </div>
                </div>
              </motion.div>
            ) : null}

            {SCENES.map((scene) => {
              const Icon = scene.icon;
              const selected = activeScene === scene.key;
              return (
                <button
                  key={scene.key}
                  id={`landmark-${scene.key}`}
                  type="button"
                  onClick={() => handleLandmark(scene)}
                  aria-label={`${scene.label}：${scene.subtitle}`}
                  className="group absolute z-[4] -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                  style={{ left: `${(scene.x / 1400) * 100}%`, top: `${(scene.y / 860) * 100}%` }}
                >
                  <span
                    className={cn(
                      "flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs tracking-wider shadow-xl backdrop-blur-md transition duration-200",
                      selected
                        ? "border-lamp/70 bg-lamp/20 text-lamp-glow"
                        : "border-line bg-night-900/70 text-main hover:border-lamp/60 hover:text-lamp-glow",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-6 items-center justify-center rounded-full transition",
                        selected ? "bg-lamp text-wood-deep" : "bg-white/8 text-lamp-glow group-hover:bg-lamp/20",
                      )}
                    >
                      <Icon className="size-3.5" aria-hidden />
                    </span>
                    <span className="font-serif">{scene.shortLabel}</span>
                  </span>
                  <span
                    className={cn(
                      "mt-2 block whitespace-nowrap text-center font-serif text-[11px] tracking-[0.22em] text-washi/70 transition",
                      selected ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
                    )}
                  >
                    {scene.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
        </TransformComponent>
      </TransformWrapper>

      <div className="pointer-events-none absolute inset-x-0 bottom-24 z-10 flex justify-center px-4">
        <p className="rounded-full border border-line bg-night-900/45 px-3 py-1 text-[10px] tracking-[0.18em] text-faint backdrop-blur-sm">
          拖动画面 · 滚轮缩放 · 点击地标
        </p>
      </div>
      <div className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(4,7,14,0.45)_100%)]" />
    </div>
  );
}
