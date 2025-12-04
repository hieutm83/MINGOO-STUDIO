import React from 'react';
import { useLanguage } from '../context/LanguageContext';

const SquareIcon = () => (
    <svg viewBox="0 0 32 32" className="w-8 h-8 text-gray-500 dark:text-gray-400 group-hover:text-current transition-colors">
        <rect x="4" y="4" width="24" height="24" rx="2" fill="currentColor" opacity="0.3" />
        <rect x="4" y="4" width="24" height="24" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
);
const LandscapeIcon = () => (
    <svg viewBox="0 0 42 22" className="w-12 h-auto text-gray-500 dark:text-gray-400 group-hover:text-current transition-colors">
        <rect x="1" y="1" width="40" height="20" rx="2" fill="currentColor" opacity="0.3" />
        <rect x="1" y="1" width="40" height="20" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
);
const PortraitIcon = () => (
    <svg viewBox="0 0 24 30" className="w-7 h-auto text-gray-500 dark:text-gray-400 group-hover:text-current transition-colors">
        <rect x="1" y="1" width="22" height="28" rx="2" fill="currentColor" opacity="0.3" />
        <rect x="1" y="1" width="22" height="28" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
);
const StoryIcon = () => (
    <svg viewBox="0 0 20 36" className="w-6 h-auto text-gray-500 dark:text-gray-400 group-hover:text-current transition-colors">
        <rect x="1" y="1" width="18" height="34" rx="2" fill="currentColor" opacity="0.3" />
        <rect x="1" y="1" width="18" height="34" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
);

interface AspectRatioModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (ratio: string) => void;
    themeColor: 'rose' | 'teal';
}

const AspectRatioModal: React.FC<AspectRatioModalProps> = ({ isOpen, onClose, onSelect, themeColor }) => {
    const { t } = useLanguage();
    
    const ASPECT_RATIOS = [
        { name: t('aspectRatio.square'), ratio: '1:1', dimensions: '1080 x 1080', icon: <SquareIcon /> },
        { name: t('aspectRatio.landscape'), ratio: '1.91:1', dimensions: '1200 x 630', icon: <LandscapeIcon /> },
        { name: t('aspectRatio.portrait'), ratio: '4:5', dimensions: '1080 x 1350', icon: <PortraitIcon /> },
        { name: t('aspectRatio.story'), ratio: '9:16', dimensions: '1080 x 1920', icon: <StoryIcon /> },
    ];

    if (!isOpen) return null;

    const themeClasses = {
        rose: {
            text: 'text-rose-500',
            border: 'hover:border-rose-500',
            shadow: 'hover:shadow-rose-500/20',
        },
        teal: {
            text: 'text-teal-500',
            border: 'hover:border-teal-500',
            shadow: 'hover:shadow-teal-500/20',
        }
    }
    const currentTheme = themeClasses[themeColor] || themeClasses.teal;

    return (
        <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
        >
            <div 
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-2xl transform transition-all animate-fade-in-up"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-6 md:p-8 relative">
                     <div className={`absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-${themeColor}-100/50 to-transparent dark:from-${themeColor}-900/20`}></div>
                    <div className="flex justify-between items-center mb-6 relative">
                        <h2 className="text-2xl font-bold font-playfair text-gray-900 dark:text-white">{t('aspectRatio.title')}</h2>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-3xl leading-none">&times;</button>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {ASPECT_RATIOS.map((ar) => (
                            <button 
                                key={ar.ratio} 
                                onClick={() => onSelect(ar.ratio)}
                                className={`group flex flex-col items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center h-40 transition-all duration-200 border-2 border-gray-200 dark:border-gray-700 ${currentTheme.border} ${currentTheme.shadow} ${currentTheme.text} hover:bg-white dark:hover:bg-gray-700 hover:shadow-lg hover:-translate-y-1`}
                            >
                                <div className="flex items-center justify-center h-16">{ar.icon}</div>
                                <div>
                                    <p className="font-semibold text-gray-800 dark:text-white">{ar.name}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{ar.ratio}</p>
                                    <p className="text-xs text-gray-400 dark:text-gray-500">{ar.dimensions}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                     <p className="text-center text-xs text-gray-500 dark:text-gray-400 mt-6">
                        {t('aspectRatio.footer')}
                    </p>
                </div>
            </div>
            <style>{`
                    @keyframes fade-in-up {
                        from { opacity: 0; transform: translateY(20px) scale(0.95); }
                        to { opacity: 1; transform: translateY(0) scale(1); }
                    }
                    .animate-fade-in-up { animation: fade-in-up 0.3s ease-out forwards; }
                `}</style>
        </div>
    );
};

export default AspectRatioModal;