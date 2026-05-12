import type { ComponentType } from 'react';
import type { SvgProps } from 'react-native-svg';

import BronzeMedal from './bronze.svg';
import ChampionMedal from './champion.svg';
import DiamondMedal from './diamond.svg';
import EmeraldMedal from './emerald.svg';
import GoldMedal from './gold.svg';
import GrandMasterMedal from './grand_master.svg';
import LegendMedal from './legend.svg';
import MasterMedal from './master.svg';
import PlatinumMedal from './platinum.svg';
import SilverMedal from './silver.svg';
import WelcomeMedal from './welcome.svg';

export const medalSvgFileNames: Record<string, string> = {
  'Welcome Medal': 'welcome.svg',
  Bronze: 'bronze.svg',
  Silver: 'silver.svg',
  Gold: 'gold.svg',
  Platinum: 'platinum.svg',
  Emerald: 'emerald.svg',
  Diamond: 'diamond.svg',
  Master: 'master.svg',
  'Grand Master': 'grand_master.svg',
  Champion: 'champion.svg',
  Legend: 'legend.svg',
};

const medalSvgComponents: Record<string, ComponentType<SvgProps>> = {
  'Welcome Medal': WelcomeMedal,
  Bronze: BronzeMedal,
  Silver: SilverMedal,
  Gold: GoldMedal,
  Platinum: PlatinumMedal,
  Emerald: EmeraldMedal,
  Diamond: DiamondMedal,
  Master: MasterMedal,
  'Grand Master': GrandMasterMedal,
  Champion: ChampionMedal,
  Legend: LegendMedal,
};

export function getMedalSvgComponent(medalName: string): ComponentType<SvgProps> | null {
  return medalSvgComponents[medalName] ?? null;
}
