import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import AdminPage from './pages/AdminPage'
import App from './app/App'
import ContactPage from './pages/ContactPage'
import ProjectDetailPage from './pages/ProjectDetailPage'
import ProjectsPage from './pages/ProjectsPage'
import { AuthProvider } from './firebase/AuthProvider'

const pathname = window.location.pathname.replace(/\/$/, '') || '/'
const projectMatch = pathname.match(/^\/projects\/([^/]+)$/)
const adminEditMatch = pathname.match(/^\/admin\/projects\/([^/]+)\/edit$/)
const page = pathname === '/admin'
  ? <AdminPage />
  : adminEditMatch
    ? <AdminPage projectId={decodeURIComponent(adminEditMatch[1])} />
  : pathname === '/projects'
    ? <ProjectsPage />
    : pathname === '/contact'
      ? <ContactPage />
      : projectMatch
        ? <ProjectDetailPage slug={decodeURIComponent(projectMatch[1])} />
        : <App />

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      {page}
    </AuthProvider>
  </StrictMode>,
)
