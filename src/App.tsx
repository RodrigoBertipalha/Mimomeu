import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider'
import ProtectedRoute from './components/auth/ProtectedRoute'
import { WishlistProvider } from './hooks/WishlistProvider'
import Layout from './components/layout/Layout'

// Cada página vira um arquivo à parte: o convidado não baixa o código da gestão.
const AboutPage = lazy(() => import('./pages/AboutPage'))
const AuthPage = lazy(() => import('./pages/AuthPage'))
const GuestListPage = lazy(() => import('./pages/GuestListPage'))
const HomePage = lazy(() => import('./pages/HomePage'))
const InviteEditorPage = lazy(() => import('./pages/InviteEditorPage'))
const ListDetailPage = lazy(() => import('./pages/ListDetailPage'))
const ListPage = lazy(() => import('./pages/ListPage'))
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'))
const SupportPage = lazy(() => import('./pages/SupportPage'))
const TermsPage = lazy(() => import('./pages/TermsPage'))

function App() {
  return (
    <AuthProvider>
      <WishlistProvider>
        <BrowserRouter>
          <Layout>
            <Suspense fallback={<div className="min-h-[70vh]" aria-busy="true" />}>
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
            </Suspense>
          </Layout>
        </BrowserRouter>
      </WishlistProvider>
    </AuthProvider>
  )
}

export default App
