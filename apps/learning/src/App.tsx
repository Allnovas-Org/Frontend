import { RouterProvider } from 'react-router-dom'
import { SessionRoleProvider } from './shared/context/SessionRoleProvider'
import { appRouter } from './routes'

function App() {
  return (
    <SessionRoleProvider>
      <RouterProvider router={appRouter} />
    </SessionRoleProvider>
  )
}

export default App
