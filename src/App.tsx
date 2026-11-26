import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { Landing } from './pages/Landing'
import { Dashboard } from './pages/Dashboard'
import { Investigation } from './pages/Investigation'
import { Report } from './pages/Report'
import './styles/tokens.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <AppShell>
              <Landing />
            </AppShell>
          }
        />
        <Route
          path="/dashboard"
          element={
            <AppShell>
              <Dashboard />
            </AppShell>
          }
        />
        <Route
          path="/investigate"
          element={
            <AppShell>
              <Investigation />
            </AppShell>
          }
        />
        <Route
          path="/report"
          element={
            <AppShell isPaper>
              <Report />
            </AppShell>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
