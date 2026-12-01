import {
  BarChart3, Bot, Boxes, Globe2, LayoutDashboard, ListChecks, Map, Microscope, Orbit, Rocket, Settings,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem { path: string; label: string; icon: LucideIcon; group: 'core' | 'system' }

/** Demo day navigation: only the bodies → flight → research story is visible. */
export const DEMO_NAV_PATHS = ['/', '/koinot', '/sayyoralar', '/tadqiqotlar', '/sozlamalar'];

export const NAV_ITEMS: NavItem[] = [
  { path: '/', label: 'Boshqaruv paneli', icon: LayoutDashboard, group: 'core' },
  { path: '/koinot', label: 'Koinot', icon: Orbit, group: 'core' },
  { path: '/sayyoralar', label: 'Sayyoralar', icon: Globe2, group: 'core' },
  { path: '/kema', label: 'Kosmik kema', icon: Rocket, group: 'core' },
  { path: '/missiyalar', label: 'Missiyalar', icon: ListChecks, group: 'core' },
  { path: '/xarita', label: 'Xarita', icon: Map, group: 'core' },
  { path: '/tadqiqotlar', label: 'Tadqiqotlar', icon: Microscope, group: 'core' },
  { path: '/astroguide', label: 'AI AstroGuide', icon: Bot, group: 'core' },
  { path: '/modullar', label: 'Modullar', icon: Boxes, group: 'system' },
  { path: '/statistikalar', label: 'Statistikalar', icon: BarChart3, group: 'system' },
  { path: '/sozlamalar', label: 'Sozlamalar', icon: Settings, group: 'system' },
];
