import { StudentProfileGuard } from './shared/components/StudentProfileGuard'
import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom'
import { DashboardLayout } from './layout/DashboardLayout.tsx'
import { PublicLayout } from './layout/PublicLayout.tsx'
import { TutorLayout } from './tutor/TutorLayout'
import { TutorRouteGuard } from './tutor/TutorRouteGuard'
import { TutorOnboardingGuard } from './tutor/TutorOnboardingGuard'
import { communityRoute } from './communityRoutes'
import { LearningRouteGuard } from './shared/components/LearningRouteGuard'
import { StudentAssessmentGuard } from './shared/components/StudentAssessmentGuard'

export const appRouter = createBrowserRouter([
    {
      path: "/community",
      lazy: async () => ({
        Component: (await import("./pages/public-community/PublicCommunity")).default,
      }),
    },
    {
      path: "/community/posts/:postId",
      lazy: async () => ({
        Component: (await import("./pages/public-community/PublicCommunity")).default,
      }),
    },

  {
    path: '/payment/callback',
    element: (
      <LearningRouteGuard role="student">
        <Outlet />
      </LearningRouteGuard>
    ),
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (
            await import('./pages/PaymentCallbackPage')
          ).PaymentCallbackPage,
        }),
      },
    ],
  },

  {
    path: '/',
    element: <PublicLayout />,
    children: [
      {
        path: 'verify/:verificationId',
        lazy: async () => ({
          Component: (
            await import('./pages/CertificateVerificationPage')
          ).CertificateVerificationPage,
        }),
      },
      {
        index: true,
        lazy: async () => ({
          Component: (await import('./pages/HomePage.tsx')).HomePage,
        }),
      },
      {
        path: 'courses',
        lazy: async () => ({
          Component: (await import('./pages/CoursesPage.tsx')).CoursesPage,
        }),
      },
      {
        path: 'features',
        lazy: async () => ({
          Component: (await import('./pages/FeaturesPage.tsx')).FeaturesPage,
        }),
      },
      {
        path: 'how-it-works',
        lazy: async () => ({
          Component: (await import('./pages/HowItWorksPage.tsx')).HowItWorksPage,
        }),
      },

      {
        path: 'about',
        lazy: async () => ({
          Component: (await import('./pages/AboutPage.tsx')).AboutPage,
        }),
      },
    ],
  },
  {
    path: '/logout',
    lazy: async () => {
      const { LogoutPage } = await import('./pages/LogoutPage')
      return { Component: LogoutPage }
    },
  },
  {
    path: '/signin',
    lazy: async () => ({
      Component: (await import('./pages/SignInPage.tsx')).SignInPage,
    }),
  },
  {
    path: '/signup',
    lazy: async () => ({
      Component: (await import('./pages/SignUpPage.tsx')).SignUpPage,
    }),
  },
  {
    path: '/forgot-password',
    lazy: async () => ({
      Component: (await import('./pages/ForgotPasswordPage.tsx')).ForgotPasswordPage,
    }),
  },
  {
    path: '/email-sent',
    lazy: async () => ({
      Component: (await import('./pages/EmailSentPage.tsx')).EmailSentPage,
    }),
  },
  {
    path: '/create-password',
    lazy: async () => ({
      Component: (await import('./pages/CreatePasswordPage.tsx')).CreatePasswordPage,
    }),
  },
  {
    path: '/dashboard/profile-setup',
    element: (
      <LearningRouteGuard role="student">
        <StudentProfileGuard setupPage>
          <Outlet />
        </StudentProfileGuard>
      </LearningRouteGuard>
    ),
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (
            await import('./pages/onboarding/StudentProfileSetupPage')
          ).StudentProfileSetupPage,
        }),
      },
    ],
  },
  {
    path: '/dashboard/onboarding',
    element: (
      <LearningRouteGuard role="student">
        <StudentProfileGuard>
          <Outlet />
        </StudentProfileGuard>
      </LearningRouteGuard>
    ),
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (
            await import('./pages/onboarding/StudentOnboardingPage')
          ).StudentOnboardingPage,
        }),
      },
    ],
  },
  {
    path: '/dashboard',
    element: (
      <LearningRouteGuard role="student">
        <StudentProfileGuard>
          <StudentAssessmentGuard>
            <DashboardLayout />
          </StudentAssessmentGuard>
        </StudentProfileGuard>
      </LearningRouteGuard>
    ),
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (await import('./pages/dashboard/overview/index.tsx'))
            .DashboardOverviewPage,
        }),
      },
      {
        path: 'career-map',
        lazy: async () => ({
          Component: (await import('./pages/dashboard/career-map/index.tsx'))
            .CareerMapPage,
        }),
      },
      {
        path: 'course',
        lazy: async () => ({
          Component: (await import('./pages/dashboard/course/index.tsx'))
            .CoursePage,
        }),
      },
      {
        path: 'bookmark',
        lazy: async () => ({
          Component: (await import('./pages/dashboard/bookmark/index.tsx'))
            .BookmarkPage,
        }),
      },
      communityRoute('student'),
      {
        path: 'internship',
        lazy: async () => ({
          Component: (await import('./pages/dashboard/internship/index.tsx'))
            .InternshipPage,
        }),
      },
      {
        path: 'internship/all',
        lazy: async () => ({
          Component: (await import('./pages/dashboard/internship/all/index.tsx'))
            .AllInternshipsPage,
        }),
      },
      {
        path: 'earning',
        lazy: async () => ({
          Component: (await import('./pages/dashboard/earning/index.tsx'))
            .EarningPage,
        }),
      },
      {
        path: 'message',
        lazy: async () => ({
          Component: (await import('./pages/dashboard/message/index.tsx'))
            .MessagePage,
        }),
      },
      {
        path: 'profile',
        lazy: async () => ({
          Component: (await import('./pages/dashboard/profile/index.tsx'))
            .ProfilePage,
        }),
      },
      {
        path: 'settings',
        lazy: async () => ({
          Component: (await import('./pages/dashboard/settings/index.tsx'))
            .SettingsPage,
        }),
      },
    ],
  },
  {
    path: '/tutor/onboarding',
    element: (
      <TutorRouteGuard>
        <Outlet />
      </TutorRouteGuard>
    ),
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (await import('./tutor/TutorOnboardingPage'))
            .TutorOnboardingPage,
        }),
      },
    ],
  },
  {
    path: '/tutor',
    element: (
      <TutorRouteGuard>
        <TutorOnboardingGuard>
          <TutorLayout />
        </TutorOnboardingGuard>
      </TutorRouteGuard>
    ),
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      {
        path: 'dashboard',
        lazy: async () => ({
          Component: (await import('./tutor/TutorPages')).TutorDashboardPage,
        }),
      },
      {
        path: 'courses',
        children: [
          {
            index: true,
            lazy: async () => ({
              Component: (await import('./tutor/TutorPages')).TutorCoursesPage,
            }),
          },
          {
            path: 'new',
            lazy: async () => ({
              Component: (await import('./tutor/CourseBuilderPage')).CourseBuilderPage,
            }),
          },
          {
            path: ':courseId/edit',
            lazy: async () => ({
              Component: (await import('./tutor/CourseBuilderPage')).CourseBuilderPage,
            }),
          },
        ],
      },
      {
        path: 'paths',
        children: [
          {
            index: true,
            lazy: async () => ({
              Component: (await import('./tutor/TutorPages')).TutorLearningPathsPage,
            }),
          },
          {
            path: 'new',
            lazy: async () => ({
              Component: (await import('./tutor/LearningPathBuilderPage')).LearningPathBuilderPage,
            }),
          },
        ],
      },
      {
        path: 'students',
        lazy: async () => ({
          Component: (await import('./tutor/TutorPages')).TutorStudentsPage,
        }),
      },
      {
        path: 'assessments',
        lazy: async () => ({
          Component: (await import('./tutor/TutorPages')).TutorAssessmentsPage,
        }),
      },
      {
        path: 'submissions',
        lazy: async () => ({
          Component: (await import('./tutor/TutorPages')).TutorSubmissionsPage,
        }),
      },
      {
        path: 'submissions/:submissionId',
        lazy: async () => ({
          Component: (await import('./tutor/TutorPages')).TutorSubmissionDetailPage,
        }),
      },
      {
        path: 'messages',
        lazy: async () => ({
          Component: (await import('./tutor/TutorPages')).TutorMessagesPage,
        }),
      },
      communityRoute('tutor'),
      {
        path: 'reviews',
        lazy: async () => ({
          Component: (await import('./tutor/TutorPages')).TutorReviewsPage,
        }),
      },
      {
        path: 'earnings',
        lazy: async () => ({
          Component: (await import('./tutor/TutorPages')).TutorEarningsPage,
        }),
      },
      {
        path: 'withdrawals',
        lazy: async () => ({
          Component: (await import('./tutor/TutorPages')).TutorWithdrawalsPage,
        }),
      },
      {
        path: 'profile',
        lazy: async () => ({
          Component: (await import('./tutor/TutorPages')).TutorProfilePage,
        }),
      },
      {
        path: 'settings',
        lazy: async () => ({
          Component: (await import('./tutor/TutorPages')).TutorSettingsPage,
        }),
      },
      {
        path: '*',
        lazy: async () => ({
          Component: (await import('./tutor/TutorPages')).TutorNotFoundPage,
        }),
      },
    ],
  },
  {
    path: '*',
    lazy: async () => ({
      Component: (await import('./pages/NotFoundPage.tsx')).NotFoundPage,
    }),
  },
])