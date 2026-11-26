import React from 'react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { LibraryProvider, useLibrary } from './context/LibraryContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AuthPage } from './pages/AuthPage';
import { CollectionDetailPage } from './pages/CollectionDetailPage';
import { CollectionsPage } from './pages/CollectionsPage';
import { HomePage } from './pages/HomePage';
import { ProfilePage } from './pages/ProfilePage';
import { SearchPage } from './pages/SearchPage';
import { ServicesMoodPage } from './pages/ServicesMoodPage';
import { ServicesTrailPage } from './pages/ServicesTrailPage';

const AppShell: React.FC = () => {
  const { route, toast } = useLibrary();

  const renderPage = () => {
    switch (route.name) {
      case 'home':
        return <HomePage />;
      case 'collections':
        return (
          <CollectionsPage
            initialDomain={route.domain}
            initialCategory={route.category}
          />
        );
      case 'detail':
        return <CollectionDetailPage collectionId={route.id} trailId={route.trailId} />;
      case 'mood':
        return <ServicesMoodPage initialMoodId={route.selectedMoodId} />;
      case 'trail':
        return <ServicesTrailPage initialTrailId={route.selectedTrailId} />;
      case 'search':
        return <SearchPage initialQuery={route.query} />;
      case 'about':
        return <AboutPage />;
      case 'auth':
        return <AuthPage initialMode={route.mode} />;
      case 'profile':
        return <ProfilePage />;
      case 'admin':
        return <AdminDashboardPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#231F1C]">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      {route.name !== 'admin' && <Footer />}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-lg bg-[#231F1C] text-[#FAF7F2] border border-[#4A4038] text-xs font-medium shadow-lg max-w-sm"
        >
          {toast.text}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <LibraryProvider>
      <AppShell />
    </LibraryProvider>
  );
}
