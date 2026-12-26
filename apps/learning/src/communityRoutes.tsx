import { Navigate, type RouteObject } from 'react-router-dom';
import type { RegistrationRole } from './shared/context/sessionRoleContext';

export function communityRoute(role: RegistrationRole): RouteObject {
  return {
    path: 'community',
    children: [
      { index: true, element: <Navigate to="feed" replace /> },
      {
        path: 'mentorship/:requestId',
        lazy: async () => {
          const { MentorshipWorkspace } = await import(
            './pages/dashboard/community/MentorshipWorkspace'
          );
          return { Component: MentorshipWorkspace };
        },
      },
      {
        path: 'member/:memberId',
        lazy: async () => {
          const { CommunityMemberProfile } = await import(
            './pages/dashboard/community/CommunityMemberProfile'
          );
          return { Component: CommunityMemberProfile };
        },
      },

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
