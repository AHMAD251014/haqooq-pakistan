import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { DEFAULT_LOCALE, isValidLocale } from './i18n/config';
import { AppSettingsProvider } from './context/AppSettingsContext';
import { MainLayout } from './components/layout/MainLayout';
import { HomePage } from './pages/HomePage';
import { AssistantPage } from './pages/AssistantPage';
import { RightsPage } from './pages/RightsPage';
import { RightDetailPage } from './pages/RightDetailPage';
import { LawLibraryPage } from './pages/LawLibraryPage';
import { ActionCenterPage } from './pages/ActionCenterPage';
import { AuthorityDetailPage } from './pages/AuthorityDetailPage';
import { ComplaintAuthoritiesPage } from './pages/ComplaintAuthoritiesPage';
import { ComplaintGuidePage } from './pages/ComplaintGuidePage';
import { DocumentsPage } from './pages/DocumentsPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { LegalPoliciesPage } from './pages/LegalPoliciesPage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminPage } from './pages/AdminPage';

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
    </BrowserRouter>
  );
}
