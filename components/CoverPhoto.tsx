import React, { useState, useEffect, useCallback } from 'react';

interface Banner {
  imageUrl: string;
  linkUrl: string;
  title: string;
  description: string;
}

const banners: Banner[] = [
  {
    imageUrl: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=2070&auto=format&fit=crop',
    linkUrl: '#',
    title: 'Virtual Try-On Revolution',
    description: 'Experience the future of fashion. See how it looks before you buy.'
  },
  {
    imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2070&auto=format&fit=crop',
    linkUrl: '#',
    title: 'Professional Product Shots',
    description: 'Generate stunning, studio-quality product photos in seconds.'
  },
  {
    imageUrl: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070&auto=format&fit=crop',
    linkUrl: '#',
    title: 'AI-Powered Styling',
    description: 'Let our AI become your personal stylist for any occasion.'
  },
  {
    imageUrl: 'https://images.unsplash.com/photo-1551489186-cf8726f514f8?q=80&w=2070&auto=format&fit=crop',
    linkUrl: '#',
    title: 'Create Your Lookbook',
    description: 'Effortlessly create professional lookbooks for your brand.'
  },
  {
    imageUrl: 'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?q=80&w=1888&auto=format&fit=crop',
    linkUrl: '#',
    title: 'Join the Community',
    description: 'Share your creations and get inspired by other stylists.'
  },
];

const ArrowLeftIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
    </svg>
);

const ArrowRightIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
    </svg>
);


const CoverPhoto: React.FC = () => {
    const [currentIndex, setCurrentIndex] = useState(0);

    const goToPrevious = useCallback(() => {
        const isFirstSlide = currentIndex === 0;
        const newIndex = isFirstSlide ? banners.length - 1 : currentIndex - 1;
        setCurrentIndex(newIndex);
    }, [currentIndex]);

    const goToNext = useCallback(() => {
        const isLastSlide = currentIndex === banners.length - 1;
        const newIndex = isLastSlide ? 0 : currentIndex + 1;
        setCurrentIndex(newIndex);
    }, [currentIndex]);
    
    const goToSlide = (slideIndex: number) => {
        setCurrentIndex(slideIndex);
    };

    useEffect(() => {
        const timer = setTimeout(goToNext, 5000);
        return () => {
            clearTimeout(timer);
        };
    }, [currentIndex, goToNext]);

    if (banners.length === 0) {
        return null;
    }

    return (
        <div className="w-full max-w-7xl mx-auto h-64 md:h-96 rounded-2xl mb-12 relative group overflow-hidden shadow-2xl">
            {banners.map((banner, index) => (
                <a
                    key={index}
                    href={banner.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${index === currentIndex ? 'opacity-100' : 'opacity-0'}`}
                    aria-hidden={index !== currentIndex}
                >
                    <img src={banner.imageUrl} alt={banner.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent/10"></div>
                    <div className="absolute bottom-0 left-0 p-6 md:p-10 text-white">
                        <h3 className="text-2xl md:text-4xl font-bold drop-shadow-lg">{banner.title}</h3>
                        <p className="mt-2 text-sm md:text-lg max-w-lg drop-shadow-lg">{banner.description}</p>
                    </div>
                </a>
            ))}
            
            {/* Left Arrow */}
            <button 
                onClick={goToPrevious}
                className="absolute top-1/2 left-4 -translate-y-1/2 bg-black/40 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-black/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                aria-label="Previous slide"
            >
                <ArrowLeftIcon className="w-6 h-6" />
            </button>
            {/* Right Arrow */}
            <button 
                onClick={goToNext}
                className="absolute top-1/2 right-4 -translate-y-1/2 bg-black/40 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-black/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                aria-label="Next slide"
            >
                <ArrowRightIcon className="w-6 h-6" />
            </button>
            
            {/* Dots */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
                {banners.map((_, slideIndex) => (
                    <button
                        key={slideIndex}
                        onClick={() => goToSlide(slideIndex)}
                        className={`w-3 h-3 rounded-full transition-colors duration-300 ${currentIndex === slideIndex ? 'bg-white' : 'bg-white/50 hover:bg-white/75'}`}
                        aria-label={`Go to slide ${slideIndex + 1}`}
                        aria-current={currentIndex === slideIndex}
                    ></button>
                ))}
            </div>
        </div>
    );
};

export default CoverPhoto;