import React, { useState, useEffect, useCallback } from 'react';
import { useLanguage } from '../context/LanguageContext';

interface LightboxProps {
    images: string[];
    startIndex: number;
    onClose: () => void;
}

const ArrowLeftIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
    </svg>
);

const ArrowRightIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
    </svg>
);

const Lightbox: React.FC<LightboxProps> = ({ images, startIndex, onClose }) => {
    const [currentIndex, setCurrentIndex] = useState(startIndex);
    const { t } = useLanguage();

    const goToPrevious = useCallback((e?: React.MouseEvent) => {
        e?.stopPropagation();
        const isFirstSlide = currentIndex === 0;
        const newIndex = isFirstSlide ? images.length - 1 : currentIndex - 1;
        setCurrentIndex(newIndex);
    }, [currentIndex, images.length]);

    const goToNext = useCallback((e?: React.MouseEvent) => {
        e?.stopPropagation();
        const isLastSlide = currentIndex === images.length - 1;
        const newIndex = isLastSlide ? 0 : currentIndex + 1;
        setCurrentIndex(newIndex);
    }, [currentIndex, images.length]);
    
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowLeft') {
                goToPrevious();
            } else if (e.key === 'ArrowRight') {
                goToNext();
            } else if (e.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [goToPrevious, goToNext, onClose]);

    if (images.length === 0) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4 animate-fade-in"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-label="Image viewer"
        >
            <button 
                className="absolute top-4 right-4 text-white text-5xl hover:text-gray-300 transition-colors z-[60]"
                onClick={onClose}
                aria-label="Close image viewer"
            >
                &times;
            </button>
            
            <div className="relative w-full h-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
                {images.length > 1 && (
                     <button 
                        onClick={goToPrevious}
                        className="absolute top-1/2 left-4 md:left-8 -translate-y-1/2 bg-white/10 text-white rounded-full p-3 transition-all duration-300 hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white z-[60]"
                        aria-label="Previous image"
                    >
                        <ArrowLeftIcon className="w-6 h-6 md:w-8 md:h-8" />
                    </button>
                )}
               
                <div className="relative max-w-full max-h-full">
                    <img 
                        src={images[currentIndex]} 
                        alt={t('lightbox.altText', { current: currentIndex + 1, total: images.length })}
                        className="max-w-full max-h-[90vh] object-contain rounded-lg"
                    />
                </div>

                {images.length > 1 && (
                    <button 
                        onClick={goToNext}
                        className="absolute top-1/2 right-4 md:right-8 -translate-y-1/2 bg-white/10 text-white rounded-full p-3 transition-all duration-300 hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white z-[60]"
                        aria-label="Next image"
                    >
                        <ArrowRightIcon className="w-6 h-6 md:w-8 md:h-8" />
                    </button>
                )}
            </div>
             {images.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-sm bg-black/50 px-3 py-1 rounded-full">
                    {currentIndex + 1} / {images.length}
                </div>
            )}
        </div>
    );
};

export default Lightbox;