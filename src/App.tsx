import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { DEFAULT_LOCALE, isValidLocale } from './i18n/config';
import { AppSettingsProvider } from './context/AppSettingsContext';
import { MainLayout } from './components/layout/MainLayout';
import { HomePage } from './pages/HomePage';

const AssistantPage = lazy(() => import('./pages/AssistantPage').then((m) => ({ default: m.AssistantPage })));
const RightsPage = lazy(() => import('./pages/RightsPage').then((m) => ({ default: m.RightsPage })));
const RightDetailPage = lazy(() => import('./pages/RightDetailPage').then((m) => ({ default: m.RightDetailPage })));
const LawLibraryPage = lazy(() => import('./pages/LawLibraryPage').then((m) => ({ default: m.LawLibraryPage })));
const ActionCenterPage = lazy(() => import('./pages/ActionCenterPage').then((m) => ({ default: m.ActionCenterPage })));
const AuthorityDetailPage = lazy(() => import('./pages/AuthorityDetailPage').then((m) => ({ default: m.AuthorityDetailPage })));
const ComplaintAuthoritiesPage = lazy(() =>
  import('./pages/ComplaintAuthoritiesPage').then((m) => ({ default: m.ComplaintAuthoritiesPage }))
);
const ComplaintGuidePage = lazy(() =>
  import('./pages/ComplaintGuidePage').then((m) => ({ default: m.ComplaintGuidePage }))
);
const DocumentsPage = lazy(() => import('./pages/DocumentsPage').then((m) => ({ default: m.DocumentsPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const LegalPoliciesPage = lazy(() =>
  import('./pages/LegalPoliciesPage').then((m) => ({ default: m.LegalPoliciesPage }))
);
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));

function RouteFallback() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
      <div className="h-48 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] animate-pulse" />
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function LocalizedShell() {
  const { locale } = useParams<{ locale: string }>();

  if (!isValidLocale(locale)) {
    return <Navigate to={`/${DEFAULT_LOCALE}`} replace />;
  }

  return (
    <AppSettingsProvider locale={locale}>
      <MainLayout>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route index element={<HomePage />} />
            <Route path="assistant" element={<AssistantPage />} />
            <Route path="rights" element={<RightsPage />} />
            <Route path="rights/:slug" element={<RightDetailPage />} />
            <Route path="law-library" element={<LawLibraryPage />} />
            <Route path="action-center" element={<ActionCenterPage />} />
            <Route path="complaint-authorities" element={<ComplaintAuthoritiesPage />} />
            <Route path="complaint-authorities/:id" element={<AuthorityDetailPage />} />
            <Route path="complaint-guide" element={<ComplaintGuidePage />} />
            <Route path="documents" element={<DocumentsPage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="privacy" element={<LegalPoliciesPage type="privacy" />} />
            <Route path="terms" element={<LegalPoliciesPage type="terms" />} />
            <Route path="disclaimer" element={<LegalPoliciesPage type="disclaimer" />} />
            <Route path="accessibility" element={<LegalPoliciesPage type="accessibility" />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to={`/${locale}`} replace />} />
          </Routes>
        </Suspense>
      </MainLayout>
    </AppSettingsProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Navigate to={`/${DEFAULT_LOCALE}`} replace />} />
        <Route path="/:locale/*" element={<LocalizedShell />} />
        <Route path="*" element={<Navigate to={`/${DEFAULT_LOCALE}`} replace />} />
      </Routes>
      <Analytics />
    </BrowserRouter>
  );
}
