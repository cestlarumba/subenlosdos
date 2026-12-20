import type { RouteObject } from 'react-router';
import { Navigate } from 'react-router';
import { ROUTES } from '@/config/routes';
import { DrawPage } from '@/features/draw/DrawPage';
import { HomePage } from '@/features/home/HomePage';
import { LoginPage } from '@/features/login/LoginPage';
import { NewMatchPage } from '@/features/match-entry/NewMatchPage';
import { EditMatchPage } from '@/features/match-entry/EditMatchPage';
import { MatchesPage } from '@/features/matches/MatchesPage';
import { StandingsPage } from '@/features/standings/StandingsPage';
import { RequireAdmin, RequireAuth } from './guards';
import { StackLayout } from './layout/StackLayout';
import { TabLayout } from './layout/TabLayout';

/** The route tree. Exported (not just a router) so tests can mount it in memory. */
export const appRoutes: RouteObject[] = [
  { path: ROUTES.login, element: <LoginPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <TabLayout />,
        children: [
          { path: ROUTES.home, element: <HomePage /> },
          { path: ROUTES.draw, element: <DrawPage /> },
          { path: ROUTES.matches, element: <MatchesPage /> },
          { path: ROUTES.standings, element: <StandingsPage /> },
        ],
      },
      {
        element: <RequireAdmin />,
        children: [
          {
            element: <StackLayout />,
            children: [
              { path: ROUTES.newMatch, element: <NewMatchPage /> },
              { path: ROUTES.editMatch, element: <EditMatchPage /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to={ROUTES.home} replace /> },
];
