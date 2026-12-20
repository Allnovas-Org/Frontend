import { TutorProfileProvider } from './tutor/components/TutorProfileProvider'
import { RouterProvider } from 'react-router-dom'
import { SessionRoleProvider } from './shared/context/SessionRoleProvider'
import { appRouter } from './routes'
import { AuthSessionProvider } from './shared/context/AuthSessionProvider'

function App() {
  return (
    <AuthSessionProvider>
      <TutorProfileProvider>
      <SessionRoleProvider>
        <RouterProvider router={appRouter} />
      </SessionRoleProvider>
      </TutorProfileProvider>
    </AuthSessionProvider>
  )
}

export default App
