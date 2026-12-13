import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider'
import ProtectedRoute from './components/auth/ProtectedRoute'
import { WishlistProvider } from './hooks/WishlistProvider'
import Layout from './components/layout/Layout'
import AboutPage from './pages/AboutPage'
import AuthPage from './pages/AuthPage'
import GuestListPage from './pages/GuestListPage'
import HomePage from './pages/HomePage'
import InviteEditorPage from './pages/InviteEditorPage'
import ListDetailPage from './pages/ListDetailPage'
import ListPage from './pages/ListPage'
import PrivacyPage from './pages/PrivacyPage'
import SupportPage from './pages/SupportPage'
import TermsPage from './pages/TermsPage'

function App() {
  return (
    <AuthProvider>
      <WishlistProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/support" element={<SupportPage />} />
              <Route path="/privacidade" element={<PrivacyPage />} />
              <Route path="/termos" element={<TermsPage />} />
              <Route path="/login" element={<AuthPage />} />
              <Route
                path="/list"
                element={
                  <ProtectedRoute>
                    <ListPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/g/:publicSlug" element={<GuestListPage />} />
              <Route path="/list/:listId/guest" element={<GuestListPage />} />
              <Route
                path="/list/:listId/convite"
                element={
                  <ProtectedRoute>
                    <InviteEditorPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/list/:listId"
                element={
                  <ProtectedRoute>
                    <ListDetailPage />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </Layout>
        </BrowserRouter>
      </WishlistProvider>
    </AuthProvider>
  )
}

export default App
