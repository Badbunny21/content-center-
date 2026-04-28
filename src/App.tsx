import { Routes, Route } from 'react-router'
import AppLayout from './components/AppLayout'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import LandingPage from './pages/LandingPage'
import Dashboard from './pages/Dashboard'
import Businesses from './pages/Businesses'
import ContentCenter from './pages/ContentCenter'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/businesses" element={<Businesses />} />
        <Route path="/content" element={<ContentCenter />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
