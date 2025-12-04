import React from 'react';
import { Page } from '../types';
import { useLanguage } from '../context/LanguageContext';

const ShirtIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12.75 3.03v.568c0 .334.148.65.405.864l1.068.89c.442.369.535 1.01.216 1.49l-.51.766a2.25 2.25 0 0 1-1.161.886l-.143.048a1.107 1.107 0 0 0-.57 1.664c.369.555.169 1.307-.427 1.605L9 13.125l.423 1.059a.956.956 0 0 1-1.652.928l-.679-.906a1.125 1.125 0 0 0-1.906.172L4.5 15.75l-.612.153M12.75 3.031a9 9 0 0 0-8.862 10.425l1.057.266a2.25 2.25 0 0 1 2.064 2.064l.266 1.057a9 9 0 0 0 10.425-8.862M12.75 3.031h.008v.008h-.008v-.008Zm.75 2.038h.008v.008h-.008v-.008Zm-1.5 0h.008v.008h-.008v-.008Zm1.5 1.5h.008v.008h-.008v-.008Zm-1.5 0h.008v.008h-.008v-.008Z" />
    </svg>
);

const CameraIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.776 48.776 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z" />
    </svg>
);

const RightArrowIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
    </svg>
);


interface HomePageProps {
  setPage: (page: Page) => void;
}

const HomePage: React.FC<HomePageProps> = ({ setPage }) => {
  const { t } = useLanguage();
  return (
    <div className="relative container mx-auto text-center py-16 px-4">
      {/* Background Grid */}
      <div className="absolute inset-0 -z-10 h-full w-full bg-white dark:bg-black bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:32px_32px]"></div>

      {/* Hero Section */}
      <div className="relative z-10 mb-24 animate-fade-in-down">
        <h1 className="text-5xl md:text-7xl font-black font-playfair mb-6 leading-tight">
          <span className="bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 bg-clip-text text-transparent">
            AI Stylist Studio
          </span>
        </h1>
        <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
          {t('home.subtitle')}
        </p>
      </div>

      {/* Feature Cards */}
      <div className="relative grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 max-w-4xl mx-auto z-10 [perspective:1000px]">
        {/* Card 1: Virtual Try On */}
        <div
          onClick={() => setPage(Page.VirtualTryOn)}
          className="group relative h-full rounded-2xl transition-all duration-500 [transform-style:preserve-3d] hover:[transform:rotateY(10deg)_rotateX(5deg)_scale(1.05)] cursor-pointer"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-pink-500 to-purple-500 rounded-2xl blur-lg opacity-20 group-hover:opacity-40 transition-opacity duration-300"></div>
          <div className="relative flex flex-col justify-between text-left p-8 h-full bg-white/60 dark:bg-gray-900/60 backdrop-blur-md rounded-2xl border border-gray-200 dark:border-gray-700 shadow-lg transition-all duration-300 group-hover:shadow-2xl group-hover:shadow-pink-500/20 overflow-hidden">
            <div>
              <div className="mb-6 inline-block p-4 bg-gradient-to-br from-pink-100 to-rose-200 dark:from-pink-900/50 dark:to-rose-900/50 rounded-2xl transform transition-transform duration-300 group-hover:scale-110">
                <ShirtIcon className="h-12 w-12 text-pink-600 dark:text-pink-400" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 font-playfair">{t('home.tryOnTitle')}</h3>
              <p className="text-gray-600 dark:text-gray-400">
                {t('home.tryOnDescription')}
              </p>
            </div>
            <div className="mt-8">
              <div className="inline-flex items-center justify-center gap-2 px-6 py-3 font-semibold text-white bg-gradient-to-r from-pink-500 to-rose-500 rounded-lg shadow-md transform transition-all duration-300 opacity-0 -translate-y-4 group-hover:opacity-100 group-hover:translate-y-0">
                {t('home.startCreating')} <RightArrowIcon className="w-5 h-5 transition-transform group-hover:translate-x-1"/>
              </div>
            </div>
             <div className="absolute top-0 right-0 -mt-16 -mr-16 w-48 h-48 bg-pink-400/20 rounded-full blur-2xl transition-all duration-500 opacity-0 group-hover:opacity-100"></div>
          </div>
        </div>

        {/* Card 2: Product Photography */}
        <div
          onClick={() => setPage(Page.ProductPhotography)}
          className="group relative h-full rounded-2xl transition-all duration-500 [transform-style:preserve-3d] hover:[transform:rotateY(-10deg)_rotateX(5deg)_scale(1.05)] cursor-pointer"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-2xl blur-lg opacity-20 group-hover:opacity-40 transition-opacity duration-300"></div>
          <div className="relative flex flex-col justify-between text-left p-8 h-full bg-white/60 dark:bg-gray-900/60 backdrop-blur-md rounded-2xl border border-gray-200 dark:border-gray-700 shadow-lg transition-all duration-300 group-hover:shadow-2xl group-hover:shadow-purple-500/20 overflow-hidden">
            <div>
              <div className="mb-6 inline-block p-4 bg-gradient-to-br from-purple-100 to-indigo-200 dark:from-purple-900/50 dark:to-indigo-900/50 rounded-2xl transform transition-transform duration-300 group-hover:scale-110">
                <CameraIcon className="h-12 w-12 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 font-playfair">{t('home.productPhotoTitle')}</h3>
              <p className="text-gray-600 dark:text-gray-400">
                {t('home.productPhotoDescription')}
              </p>
            </div>
             <div className="mt-8">
              <div className="inline-flex items-center justify-center gap-2 px-6 py-3 font-semibold text-white bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg shadow-md transform transition-all duration-300 opacity-0 -translate-y-4 group-hover:opacity-100 group-hover:translate-y-0">
                {t('home.startCreating')} <RightArrowIcon className="w-5 h-5 transition-transform group-hover:translate-x-1"/>
              </div>
            </div>
            <div className="absolute top-0 right-0 -mt-16 -mr-16 w-48 h-48 bg-purple-400/20 rounded-full blur-2xl transition-all duration-500 opacity-0 group-hover:opacity-100"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;