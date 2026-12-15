type SoundName = "rain" | "door" | "paper" | "seal" | "chime";

const SOUND_FILES: Record<SoundName, string> = {
  rain: "/sounds/rain-loop.mp3",
  door: "/sounds/door-open.mp3",
  paper: "/sounds/paper-rustle.mp3",
  seal: "/sounds/seal-stamp.mp3",
  chime: "/sounds/chime.mp3",
};

type HowlerModule = typeof import("howler");
type HowlInstance = InstanceType<HowlerModule["Howl"]>;

let howlerModule: HowlerModule | null = null;
let howlerLoading: Promise<HowlerModule> | null = null;
let muted = false;
let rainEnabled = false;
let unlocked = false;
const howls = new Map<SoundName, HowlInstance>();

async function loadHowler(): Promise<HowlerModule> {
  if (howlerModule) {
    return howlerModule;
  }
  if (!howlerLoading) {
    howlerLoading = import("howler").then((howler) => {
      howlerModule = howler;
      howler.Howler.mute(muted);
      return howler;
    });
  }
  return howlerLoading;
}

function getHowl(howler: HowlerModule, name: SoundName): HowlInstance {
  const existing = howls.get(name);
  if (existing) {
    return existing;
  }
  const howl = new howler.Howl({
    src: [SOUND_FILES[name]],
    loop: name === "rain",
    volume: name === "rain" ? 0.28 : 0.55,
    preload: false,
    html5: false,
    onloaderror: () => undefined,
    onplayerror: () => undefined,
  });
  howls.set(name, howl);
  return howl;
}

export async function unlockAudio(): Promise<void> {
  if (typeof window === "undefined") {
    return;
  }
  try {
    const howler = await loadHowler();
    const context = howler.Howler.ctx;
    if (context && context.state === "suspended") {
      await context.resume();
    }
    unlocked = true;
    if (rainEnabled && !muted) {
      const rain = getHowl(howler, "rain");
      if (!rain.playing()) {
        rain.play();
      }
    }
  } catch {
    // 音频不可用时静默降级，不影响核心流程。
  }
}

export function setMasterMuted(value: boolean): void {
  muted = value;
  if (howlerModule) {
    howlerModule.Howler.mute(value);
  }
  if (value && howlerModule) {
    const rain = howls.get("rain");
    if (rain?.playing()) {
      rain.pause();
    }
  } else if (!value && rainEnabled && unlocked && howlerModule) {
    const rain = getHowl(howlerModule, "rain");
    if (!rain.playing()) {
      rain.play();
    }
  }
}

export function setAmbientRain(enabled: boolean): void {
  rainEnabled = enabled;
  if (typeof window === "undefined") {
    return;
  }
  if (enabled && (!unlocked || muted)) {
    return;
  }
  void (async () => {
    try {
      const howler = await loadHowler();
      const rain = getHowl(howler, "rain");
      if (enabled && !muted) {
        if (!rain.playing()) {
          rain.volume(0);
          rain.play();
          rain.fade(0, 0.28, 800);
        }
      } else if (rain.playing()) {
        rain.fade(rain.volume(), 0, 350);
        window.setTimeout(() => {
          if (!rainEnabled) {
            rain.stop();
          }
        }, 380);
      }
    } catch {
      // 忽略音频加载失败。
    }
  })();
}

export async function playSound(name: Exclude<SoundName, "rain">): Promise<void> {
  if (muted || typeof window === "undefined") {
    return;
  }
  try {
    const howler = await loadHowler();
    getHowl(howler, name).play();
  } catch {
    // 忽略音频加载失败。
  }
}
