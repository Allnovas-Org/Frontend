import { Navigate, type RouteObject } from 'react-router-dom';
import type { RegistrationRole } from './shared/context/sessionRoleContext';

export function communityRoute(role: RegistrationRole): RouteObject {
  return {
    path: 'community',
    children: [
      { index: true, element: <Navigate to="feed" replace /> },
      {
        path: ':section',
        lazy: async () => {
          const { PremiumCommunity } = await import(
            './pages/dashboard/community/PremiumCommunity'
          );
          return {
            Component: () => <PremiumCommunity key={role} role={role} />,
          };
        },
      },
    ],
  };
}
