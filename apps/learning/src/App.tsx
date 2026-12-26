import { StudentProfileProvider } from './shared/context/StudentProfileProvider'
import { TutorProfileProvider } from './tutor/components/TutorProfileProvider'
import { RouterProvider } from 'react-router-dom'
import { SessionRoleProvider } from './shared/context/SessionRoleProvider'
import { appRouter } from './routes'
import { AuthSessionProvider } from './shared/context/AuthSessionProvider'

function App() {
  return (
    <AuthSessionProvider>
      <TutorProfileProvider>
      <StudentProfileProvider>
      <SessionRoleProvider>
        <RouterProvider router={appRouter} />
      </SessionRoleProvider>
      </StudentProfileProvider>
      </TutorProfileProvider>
    </AuthSessionProvider>
  )
}

export default App
