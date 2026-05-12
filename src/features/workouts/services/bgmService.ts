import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

import { getBgmTracksForLibrary, type BgmLibraryAccess, type BgmTrack } from '../audio/bgmTracks';

const DEFAULT_BGM_VOLUME = 0.3;
const BGM_LOAD_TIMEOUT_MS = 3000;
const BGM_FADE_IN_MS = 900;
const BGM_FADE_OUT_MS = 500;
const BGM_FADE_STEPS = 10;

const bgmAssetSources: Partial<Record<string, number>> = {
  'gentle_bgm_1.mp3': require('../../../../assets/audio/gentle_bgm_1.mp3') as number,
  'gentle_bgm_2.mp3': require('../../../../assets/audio/gentle_bgm_2.mp3') as number,
  'gentle_bgm_3.mp3': require('../../../../assets/audio/gentle_bgm_3.mp3') as number,
  'gentle_bgm_4.mp3': require('../../../../assets/audio/gentle_bgm_4.mp3') as number,
  'gentle_bgm_5.mp3': require('../../../../assets/audio/gentle_bgm_5.mp3') as number,
};

let bgmPlayer: AudioPlayer | null = null;
let currentSource: number | null = null;
let selectedTrack: BgmTrack | null = null;
let currentVolume = DEFAULT_BGM_VOLUME;
let testStopTimeout: ReturnType<typeof setTimeout> | null = null;
let fadeInterval: ReturnType<typeof setInterval> | null = null;
let loadPromise: Promise<boolean> | null = null;

function bgmLog(label: string, details?: Record<string, unknown>) {
  if (details) {
    console.log(`[BGM] ${label}`, { time: new Date().toISOString(), ...details });
    return;
  }

  console.log(`[BGM] ${label}`, { time: new Date().toISOString() });
}

function clearFade() {
  if (fadeInterval) {
    clearInterval(fadeInterval);
    fadeInterval = null;
  }
}

function isTrackAllowedForLibrary(track: BgmTrack, libraryAccess: BgmLibraryAccess) {
  return libraryAccess === 'full' || track.freeIncluded;
}

function selectRandomEnabledTrack(libraryAccess: BgmLibraryAccess) {
  const tracks = getBgmTracksForLibrary(libraryAccess);

  if (tracks.length === 0) {
    selectedTrack = null;
    return null;
  }

  selectedTrack = tracks[Math.floor(Math.random() * tracks.length)];
  return selectedTrack;
}

export function getEnabledBgmTrack({
  libraryAccess = 'basic',
}: { libraryAccess?: BgmLibraryAccess } = {}): BgmTrack | null {
  if (selectedTrack && isTrackAllowedForLibrary(selectedTrack, libraryAccess)) {
    return selectedTrack;
  }

  return selectRandomEnabledTrack(libraryAccess);
}

function getEnabledBgmSource(track = getEnabledBgmTrack()) {

  if (!track) {
    console.warn('[BGM] No enabled BGM track is configured.');
    return null;
  }

  const source = bgmAssetSources[track.localFileName] ?? null;

  if (!source) {
    console.warn(`[BGM] No local audio asset is mapped for ${track.localFileName}.`);
  }

  return source;
}

function logSelectedTrack(track: BgmTrack | null, source: number | null) {
  bgmLog('selected track', {
    fadeDurationMs: BGM_FADE_IN_MS,
    fileFound: Boolean(source),
    localFileName: track?.localFileName ?? null,
    targetVolume: currentVolume,
    trackId: track?.id ?? null,
  });
}

function fadeVolume({
  completeLabel,
  durationMs,
  from,
  onComplete,
  startLabel,
  to,
}: {
  completeLabel: string;
  durationMs: number;
  from: number;
  onComplete?: () => void;
  startLabel: string;
  to: number;
}) {
  const player = bgmPlayer;

  if (!player) {
    return;
  }

  clearFade();
  bgmLog(startLabel, {
    durationMs,
    from,
    targetVolume: to,
  });

  let step = 0;
  player.volume = from;
  fadeInterval = setInterval(() => {
    step += 1;
    const progress = Math.min(step / BGM_FADE_STEPS, 1);
    player.volume = from + (to - from) * progress;

    if (progress >= 1) {
      clearFade();
      bgmLog(completeLabel, {
        durationMs,
        targetVolume: to,
      });
      onComplete?.();
    }
  }, durationMs / BGM_FADE_STEPS);
}

async function waitForPlayerLoaded(player: AudioPlayer) {
  const startedAt = Date.now();

  while (!player.isLoaded && Date.now() - startedAt < BGM_LOAD_TIMEOUT_MS) {
    await new Promise((resolve) => {
      setTimeout(resolve, 100);
    });
  }

  return player.isLoaded;
}

async function loadBgmInternal(track = getEnabledBgmTrack()) {
  const bgmSource = getEnabledBgmSource(track);

  if (!bgmSource) {
    return false;
  }

  try {
    bgmLog('load start', {
      localFileName: track?.localFileName ?? null,
      trackId: track?.id ?? null,
    });

    await setAudioModeAsync({
      allowsRecording: false,
      interruptionMode: 'mixWithOthers',
      playsInSilentMode: true,
      shouldPlayInBackground: false,
      shouldRouteThroughEarpiece: false,
    });

    if (!bgmPlayer || currentSource !== bgmSource) {
      bgmPlayer?.remove();
      bgmPlayer = createAudioPlayer(bgmSource, {
        downloadFirst: true,
        keepAudioSessionActive: true,
        updateInterval: 1000,
      });
      currentSource = bgmSource;
      bgmPlayer.loop = true;
      bgmPlayer.volume = currentVolume;
    }

    const loaded = await waitForPlayerLoaded(bgmPlayer);
    bgmLog('load complete', {
      loaded,
      localFileName: track?.localFileName ?? null,
      trackId: track?.id ?? null,
    });

    if (!loaded) {
      console.warn('[BGM] BGM asset did not finish loading.');
    }

    return loaded;
  } catch (error) {
    console.warn('[BGM] Failed to load BGM audio.', error);
    bgmPlayer = null;
    currentSource = null;
    return false;
  }
}

export async function loadBgm(track = getEnabledBgmTrack()) {
  if (loadPromise) {
    return loadPromise;
  }

  loadPromise = loadBgmInternal(track);

  try {
    return await loadPromise;
  } finally {
    loadPromise = null;
  }
}

export async function playBgm({
  libraryAccess = 'basic',
  randomizeTrack = false,
}: { libraryAccess?: BgmLibraryAccess; randomizeTrack?: boolean } = {}) {
  const track = randomizeTrack ? selectRandomEnabledTrack(libraryAccess) : getEnabledBgmTrack({ libraryAccess });
  const source = getEnabledBgmSource(track);

  bgmLog('start requested', {
    fadeDurationMs: BGM_FADE_IN_MS,
    targetVolume: currentVolume,
  });
  logSelectedTrack(track, source);

  if (!source) {
    return;
  }

  const loaded = await loadBgm(track);

  if (!loaded || !bgmPlayer) {
    return;
  }

  try {
    clearFade();
    bgmPlayer.volume = 0;
    bgmPlayer.loop = true;
    await bgmPlayer.seekTo(0);
    bgmLog('play start', {
      localFileName: track?.localFileName ?? null,
      trackId: track?.id ?? null,
      volume: 0,
    });
    bgmPlayer.play();
    fadeVolume({
      completeLabel: 'fade in complete',
      durationMs: BGM_FADE_IN_MS,
      from: 0,
      startLabel: 'fade in start',
      to: currentVolume,
    });
  } catch (error) {
    console.warn('[BGM] Failed to play BGM audio.', error);
    // BGM is optional. Audio failures should never interrupt a workout.
  }
}

export async function preloadBgm({ libraryAccess = 'basic' }: { libraryAccess?: BgmLibraryAccess } = {}) {
  const track = getEnabledBgmTrack({ libraryAccess });
  const source = getEnabledBgmSource(track);

  logSelectedTrack(track, source);

  if (!source) {
    return false;
  }

  return loadBgm(track);
}

export function pauseBgm() {
  try {
    bgmPlayer?.pause();
  } catch {
    // Optional audio only.
  }
}

export function stopBgm() {
  try {
    if (testStopTimeout) {
      clearTimeout(testStopTimeout);
      testStopTimeout = null;
    }

    if (!bgmPlayer) {
      return;
    }

    const player = bgmPlayer;
    fadeVolume({
      completeLabel: 'fade out complete',
      durationMs: BGM_FADE_OUT_MS,
      from: player.volume,
      onComplete: () => {
        player.pause();
        void player.seekTo(0);
        selectedTrack = null;
      },
      startLabel: 'fade out start',
      to: 0,
    });
  } catch {
    // Optional audio only.
  }
}

export function setBgmVolume(volume: number) {
  currentVolume = Math.max(0, Math.min(1, volume));

  if (bgmPlayer) {
    bgmPlayer.volume = currentVolume;
  }
}

export function isBgmAvailable({ libraryAccess = 'basic' }: { libraryAccess?: BgmLibraryAccess } = {}) {
  return Boolean(getEnabledBgmSource(getEnabledBgmTrack({ libraryAccess })));
}

export async function testBgm({
  durationMs = 5000,
  libraryAccess = 'basic',
}: { durationMs?: number; libraryAccess?: BgmLibraryAccess } = {}) {
  setBgmVolume(DEFAULT_BGM_VOLUME);
  await playBgm({ libraryAccess, randomizeTrack: true });

  if (testStopTimeout) {
    clearTimeout(testStopTimeout);
  }

  testStopTimeout = setTimeout(() => {
    testStopTimeout = null;
    stopBgm();
  }, durationMs);
}
