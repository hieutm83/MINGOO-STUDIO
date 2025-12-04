import React, { useState, useEffect } from 'react';
import { Page } from './types';
import Header from './components/Header';
import HomePage from './components/HomePage';
import VirtualTryOnPage from './components/VirtualTryOnPage';
import ProductPhotographyPage from './components/ProductPhotographyPage';
import { LanguageProvider, useLanguage } from './context/LanguageContext';

const AppContent: React.FC = () => {
  const [page, setPage] = useState<Page>(Page.Home);
  const { language } = useLanguage();

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const renderPage = () => {
    switch (page) {
      case Page.VirtualTryOn:
        return <VirtualTryOnPage />;
      case Page.ProductPhotography:
        return <ProductPhotographyPage />;
      case Page.Home:
      default:
        return <HomePage setPage={setPage} />;
    }
  };

  return (
    <div className="min-h-screen text-gray-800 dark:text-gray-200">
      <Header page={page} setPage={setPage} />
      <main className="px-4 sm:px-6 md:px-8 py-10 sm:py-16">
        {renderPage()}
      </main>
    </div>
  );
};


const App: React.FC = () => {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
};

export default App;