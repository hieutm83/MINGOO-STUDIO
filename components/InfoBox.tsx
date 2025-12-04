import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';

const UsersIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
        <circle cx="9" cy="7" r="4"></circle>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
    </svg>
);

const FacebookIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
    </svg>
);

const GlobeIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="2" y1="12" x2="22" y2="12"></line>
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
    </svg>
);

const FileTextIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
        <polyline points="14 2 14 8 20 8"></polyline>
        <line x1="16" y1="13" x2="8" y2="13"></line>
        <line x1="16" y1="17" x2="8" y2="17"></line>
        <polyline points="10 9 9 9 8 9"></polyline>
    </svg>
);

interface InfoBoxProps {
    isResultView: boolean;
}

const ALL_ARTICLES = [
    { title: 'Mingoo_portfolio', url: 'https://hieutm.click/' },
    { title: 'Mingoo_blog', url: 'https://hieu.is-a.dev/' },
];


const InfoBox: React.FC<InfoBoxProps> = ({ isResultView }) => {
    const { t } = useLanguage();
    const [displayedArticles, setDisplayedArticles] = useState<{ title: string; url: string; }[]>([]);

    useEffect(() => {
        if (isResultView) {
            // Shuffle the array and pick the first 5
            const shuffled = [...ALL_ARTICLES].sort(() => 0.5 - Math.random());
            setDisplayedArticles(shuffled.slice(0, 5));
        }
    }, [isResultView]);

    if (isResultView) {
        return (
            <div className="bg-gray-100 dark:bg-gray-900/50 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="flex items-center mb-3">
                    <h2 className="text-lg font-semibold text-indigo-600 dark:text-indigo-400">{t('infoBox.relatedTitle')}</h2>
                     <div className="ml-[30px] flex-1 overflow-hidden bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-2 rounded-lg text-white font-semibold shadow-md text-sm">
                        <div className="whitespace-nowrap">
                            <p className="animate-marquee">
                                Ứng dụng AI giúp bạn kinh doanh tốt hơn. Liên hệ tư vấn 0888.886.654
                            </p>
                        </div>
                    </div>
                </div>

                <div className="space-y-1">
                    {displayedArticles.map((article, index) => (
                        <a 
                            key={index} 
                            href={article.url} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="flex items-center gap-3 p-2 bg-white dark:bg-gray-800/60 hover:bg-gray-50 dark:hover:bg-gray-700/80 rounded-lg transition-colors group border border-gray-200 dark:border-gray-700/50"
                        >
                            <FileTextIcon className="w-5 h-5 text-indigo-500 flex-shrink-0" />
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white">{article.title}</span>
                        </a>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="bg-gray-100 dark:bg-gray-900/50 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-indigo-600 dark:text-indigo-400 mb-3">{t('infoBox.communityTitle')}</h2>
            <div className="space-y-2">
                <a href="https://zalo.me/0888886654" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-2 bg-white dark:bg-gray-800/60 hover:bg-gray-50 dark:hover:bg-gray-700/80 rounded-lg transition-colors group border border-gray-200 dark:border-gray-700/50">
                    <UsersIcon className="w-6 h-6 text-indigo-500 group-hover:scale-110 transition-transform" />
                    <span className="font-semibold text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white">{t('infoBox.zalo')}</span>
                </a>
                <a href="https://www.facebook.com/anlanhfarmvn" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-2 bg-white dark:bg-gray-800/60 hover:bg-gray-50 dark:hover:bg-gray-700/80 rounded-lg transition-colors group border border-gray-200 dark:border-gray-700/50">
                    <FacebookIcon className="w-6 h-6 text-indigo-500 group-hover:scale-110 transition-transform" />
                    <span className="font-semibold text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white">{t('infoBox.fanpage')}</span>
                </a>
                <a href="https://hieu.is-a.dev/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-2 bg-white dark:bg-gray-800/60 hover:bg-gray-50 dark:hover:bg-gray-700/80 rounded-lg transition-colors group border border-gray-200 dark:border-gray-700/50">
                    <GlobeIcon className="w-6 h-6 text-indigo-500 group-hover:scale-110 transition-transform" />
                    <span className="font-semibold text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white">{t('infoBox.website')}</span>
                </a>
            </div>
        </div>
    );
};

export default InfoBox;