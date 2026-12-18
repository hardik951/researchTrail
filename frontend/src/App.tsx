import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell'
import { ToastProvider } from './components/Toast'
import Placeholder from './pages/Placeholder'
import ResearchPage from './pages/ResearchPage'
import RecordsPage from './pages/RecordsPage'
import SettingsPage from './pages/SettingsPage'

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/research" replace />} />
          <Route element={<AppShell />}>
            <Route path="/research" element={<ResearchPage />} />
            <Route path="/history" element={<RecordsPage key="history" kind="history" />} />
            <Route path="/saved" element={<RecordsPage key="saved" kind="saved" />} />
            <Route path="/methodology" element={<Placeholder title="Methodology" />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/research" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  )
}
