import React from 'react';
import { Page } from '../types';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from './LanguageSwitcher';

interface HeaderProps {
    page: Page;
    setPage: (page: Page) => void;
}

const SparklesIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
    </svg>
);


const ChevronLeftIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
  </svg>
);


const Header: React.FC<HeaderProps> = ({ page, setPage }) => {
    const { t } = useLanguage();
    return (
        <header className="sticky top-0 z-50 bg-white/70 dark:bg-gray-900/70 backdrop-blur-lg border-b border-rose-200/50 dark:border-white/10 p-4 flex items-center justify-between">
            <div 
                onClick={() => setPage(Page.Home)}
                className="flex items-center gap-3 cursor-pointer"
            >
                <SparklesIcon className="w-8 h-8 text-pink-500"/>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-playfair">AI Stylist Studio</h1>
            </div>
            <div className="flex items-center gap-4">
                {page !== Page.Home && (
                     <button 
                        onClick={() => setPage(Page.Home)}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-500"
                     >
                        <ChevronLeftIcon className="w-5 h-5"/>
                        {t('header.home')}
                    </button>
                )}
                <LanguageSwitcher />
            </div>
        </header>
    );
};

export default Header;