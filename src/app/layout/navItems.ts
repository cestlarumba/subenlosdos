import { ROUTES } from '@/config/routes';
import { copy } from '@/copy/es';
import { BookIcon, DiceIcon, HomeIcon, PodiumIcon } from '@/ui/icons';
import type { TabBarItem } from '@/ui/TabBar';

/** The bottom tabs, in order (docs/design.md §Layout). */
export const NAV_ITEMS: readonly TabBarItem[] = [
  { to: ROUTES.home, label: copy.nav.home, icon: HomeIcon, end: true },
  { to: ROUTES.draw, label: copy.nav.draw, icon: DiceIcon },
  { to: ROUTES.matches, label: copy.nav.matches, icon: BookIcon, end: true },
  { to: ROUTES.standings, label: copy.nav.standings, icon: PodiumIcon },
];
