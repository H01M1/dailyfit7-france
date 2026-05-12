export type BgmTrack = {
  id: string;
  title: string;
  creator: string;
  sourceName: string;
  sourceUrl: string;
  licenseNote: string;
  creditRequired: boolean;
  localFileName: string;
  enabled: boolean;
  freeIncluded: boolean;
};

export type BgmLibraryAccess = 'basic' | 'full';

const SHAROU_LICENSE_NOTE =
  'Manually added after license check. Confirm final license before production release.';

export const bgmTracks: BgmTrack[] = [
  {
    id: 'gentle_bgm_1',
    title: 'To be confirmed',
    creator: 'Sharou / しゃろう',
    sourceName: 'To be confirmed',
    sourceUrl: '',
    licenseNote: SHAROU_LICENSE_NOTE,
    creditRequired: false,
    localFileName: 'gentle_bgm_1.mp3',
    enabled: true,
    freeIncluded: true,
  },
  {
    id: 'gentle_bgm_2',
    title: 'To be confirmed',
    creator: 'Sharou / しゃろう',
    sourceName: 'To be confirmed',
    sourceUrl: '',
    licenseNote: SHAROU_LICENSE_NOTE,
    creditRequired: false,
    localFileName: 'gentle_bgm_2.mp3',
    enabled: true,
    freeIncluded: false,
  },
  {
    id: 'gentle_bgm_3',
    title: 'You and Me',
    creator: 'Sharou / しゃろう',
    sourceName: 'To be confirmed',
    sourceUrl: '',
    licenseNote: SHAROU_LICENSE_NOTE,
    creditRequired: false,
    localFileName: 'gentle_bgm_3.mp3',
    enabled: true,
    freeIncluded: false,
  },
  {
    id: 'gentle_bgm_4',
    title: 'さみしいおばけと東京の月',
    creator: 'Sharou / しゃろう',
    sourceName: 'To be confirmed',
    sourceUrl: '',
    licenseNote: SHAROU_LICENSE_NOTE,
    creditRequired: false,
    localFileName: 'gentle_bgm_4.mp3',
    enabled: true,
    freeIncluded: false,
  },
  {
    id: 'gentle_bgm_5',
    title: 'サンタは中央線でやってくる',
    creator: 'Sharou / しゃろう',
    sourceName: 'To be confirmed',
    sourceUrl: '',
    licenseNote: SHAROU_LICENSE_NOTE,
    creditRequired: false,
    localFileName: 'gentle_bgm_5.mp3',
    enabled: true,
    freeIncluded: false,
  },
];

export function hasRealBgmMetadata(track: BgmTrack) {
  return track.enabled && track.creator !== 'To be confirmed';
}

export function getEnabledBgmTracks() {
  return bgmTracks.filter(hasRealBgmMetadata);
}

export function getBgmTracksForLibrary(libraryAccess: BgmLibraryAccess) {
  return getEnabledBgmTracks().filter((track) => libraryAccess === 'full' || track.freeIncluded);
}
