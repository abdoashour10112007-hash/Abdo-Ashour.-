/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ToastBanner } from './components/ToastBanner';
import { AppProvider, useApp } from './context/AppContext';
import { AdminDashboard } from './pages/AdminDashboard';
import {
  AboutPage,
  ContactPage,
  HomePage,
  InsightsPage,
  ProjectsPage,
  RequestPage,
  ServicesPage,
} from './pages/PublicPages';

function AppShell() {
  const { route } = useApp();

  if (route === '/admin') {
    return (
      <>
        <AdminDashboard />
        <ToastBanner />
      </>
    );
  }

  const renderPage = () => {
    switch (route) {
      case '/about':
        return <AboutPage />;
      case '/projects':
        return <ProjectsPage />;
      case '/services':
        return <ServicesPage />;
      case '/insights':
        return <InsightsPage />;
      case '/contact':
        return <ContactPage />;
      case '/request':
        return <RequestPage />;
      case '/':
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#080D1B] text-white">
      <Navbar />
      <div className="flex-1">{renderPage()}</div>
      <Footer />
      <ToastBanner />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
