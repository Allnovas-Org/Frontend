import { Navigate, type RouteObject } from 'react-router-dom'
import type { RegistrationRole } from './shared/context/sessionRoleContext'

export function communityRoute(role: RegistrationRole): RouteObject {
  return {
    path: 'community',
    lazy: async () => {
      const { CommunityLayout } = await import('./pages/dashboard/community/CommunityLayout.tsx')
      return { Component: () => <CommunityLayout key={role} role={role} /> }
    },
    children: [
      { index: true, element: <Navigate to="feed" replace /> },
      {
        path: 'feed',
        lazy: async () => ({ Component: (await import('./pages/dashboard/community/feed/index.tsx')).CommunityFeedPage }),
      },
      {
        path: 'trending',
        lazy: async () => ({ Component: (await import('./pages/dashboard/community/trending/index.tsx')).CommunityTrendingPage }),
      },
      {
        path: 'opportunities',
        lazy: async () => ({ Component: (await import('./pages/dashboard/community/opportunities/index.tsx')).CommunityOpportunitiesPage }),
      },
      {
        path: 'showcase',
        lazy: async () => ({ Component: (await import('./pages/dashboard/community/showcase/index.tsx')).CommunityShowcasePage }),
      },
      {
        path: 'saved',
        lazy: async () => ({ Component: (await import('./pages/dashboard/community/saved/index.tsx')).CommunitySavedPage }),
      },
      {
        path: 'events',
        lazy: async () => ({ Component: (await import('./pages/dashboard/community/events/index.tsx')).CommunityEventsPage }),
      },
      {
        path: 'mentorship',
        lazy: async () => ({ Component: (await import('./pages/dashboard/community/mentorship/index.tsx')).CommunityMentorshipPage }),
      },
    ],
  }
}
