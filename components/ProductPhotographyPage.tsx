import React, { useState, useRef } from 'react';
import type { ImageFile, EditSettings } from '../types';
import Spinner from './Spinner';
import { generateProductPhotoImage, editImage, startVideoGeneration, getVideosOperationStatus, generateCreativePrompt } from '../services/geminiService';
import InfoBox from './InfoBox';
import Lightbox from './Lightbox';
import AspectRatioModal from './AspectRatioModal';
import type { Operation, GenerateVideosResponse } from "@google/genai";
import { useLanguage } from '../context/LanguageContext';

declare global {
  interface Window {
    JSZip: any;
  }
}

// Icons
const UploadIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
    </svg>
);
const TrashIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.134-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.067-2.09 1.02-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
    </svg>
);
const EditIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" /></svg>
);
const PaletteIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M4.098 19.902a3.75 3.75 0 0 0 5.304 0l6.401-6.402a3.75 3.75 0 0 0-.625-6.25a3.75 3.75 0 0 0-6.25-.625l-6.402 6.401a3.75 3.75 0 0 0 0 5.304Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 21a3.375 3.375 0 0 0 3.375-3.375V15a3.375 3.375 0 0 0-3.375-3.375h-1.5a3.375 3.375 0 0 0-3.375 3.375V17.25a3.375 3.375 0 0 0 3.375 3.375h1.5Z" /></svg>
);
const VideoIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9A2.25 2.25 0 0 0 4.5 18.75Z" /></svg>
);
const SparklesIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z" />
    </svg>
);

const COLORS = [
    { name: 'Red', name_vi: 'Đỏ', hex: '#ef4444' }, { name: 'Orange', name_vi: 'Cam', hex: '#f97316' }, { name: 'Yellow', name_vi: 'Vàng', hex: '#eab308' },
    { name: 'Green', name_vi: 'Lục', hex: '#22c55e' }, { name: 'Blue', name_vi: 'Lam', hex: '#3b82f6' }, { name: 'Indigo', name_vi: 'Chàm', hex: '#6366f1' },
    { name: 'Violet', name_vi: 'Tím', hex: '#8b5cf6' }, { name: 'Pink', name_vi: 'Hồng', hex: '#ec4899' }, { name: 'White', name_vi: 'Trắng', hex: '#ffffff' },
    { name: 'Gray', name_vi: 'Xám', hex: '#6b7280' }, { name: 'Black', name_vi: 'Đen', hex: '#000000' }, { name: 'Brown', name_vi: 'Nâu', hex: '#78350f' },
];
const NUMBER_OF_IMAGES_OPTIONS = [1, 2, 3, 4];
const QUALITY_OPTIONS = ['2K', '4K', '8K'];

const initialEditSettings: EditSettings = {
    brightness: 100,
    warmth: 0,
    saturation: 100,
    vibrance: 100,
    tint: 0,
};

const ProductPhotographyPage: React.FC = () => {
    const { t, language, translations } = useLanguage();
    const PRODUCT_CATEGORIES = translations.productPhotography.categories;

    const [productImage, setProductImage] = useState<ImageFile | null>(null);
    const [category, setCategory] = useState<string>(PRODUCT_CATEGORIES[0]);
    const [customPrompt, setCustomPrompt] = useState<string>('');
    const [numberOfImages, setNumberOfImages] = useState<number>(NUMBER_OF_IMAGES_OPTIONS[0]);
    const [quality, setQuality] = useState<string>(QUALITY_OPTIONS[0]);
    const [generatedImages, setGeneratedImages] = useState<string[]>([]);
    const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
    const [imageHistory, setImageHistory] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [lightboxState, setLightboxState] = useState<{ images: string[]; startIndex: number } | null>(null);
    const [isAspectRatioModalOpen, setIsAspectRatioModalOpen] = useState<boolean>(false);

    const [activeTab, setActiveTab] = useState('edit');
    const [editSettings, setEditSettings] = useState<EditSettings>(initialEditSettings);
    const [isEditingImage, setIsEditingImage] = useState<boolean>(false);
    const [videoStatus, setVideoStatus] = useState<'idle' | 'generating' | 'done' | 'error'>('idle');
    const [videoMessage, setVideoMessage] = useState<string>('');
    const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
    const [isGeneratingPrompt, setIsGeneratingPrompt] = useState<boolean>(false);
    const [isZipping, setIsZipping] = useState<boolean>(false);

    const productInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, callback: (files: ImageFile[]) => void) => {
        const files = event.target.files;
        if (files && files.length > 0) {
            const imageFile: ImageFile = {
                file: files[0],
                preview: URL.createObjectURL(files[0]),
            };
            callback([imageFile]);
        }
        if (event.target) {
            event.target.value = '';
        }
    };

    const handleProductUpload = (files: ImageFile[]) => {
        setProductImage(files[0]);
    };
    
    const handleGenerateClick = () => {
        if (!productImage) {
            setError(t('productPhotography.errorMissingImage'));
            return;
        }
        setIsAspectRatioModalOpen(true);
    };

    const handleGenerate = async (aspectRatio: string) => {
        if (!productImage) {
            // This check is redundant due to handleGenerateClick but good for safety
            setError(t('productPhotography.errorMissingImage'));
            return;
        }

        setIsLoading(true);
        setError(null);
        setGeneratedImages([]);
        setGeneratedVideo(null);
        setVideoStatus('idle');
        setActiveTab('edit');

        try {
            const resultUrls = await generateProductPhotoImage(productImage, category, customPrompt, numberOfImages, quality, aspectRatio, language);
            setGeneratedImages(resultUrls);
            setSelectedImageIndex(0);
            if(resultUrls.length > 0) {
                setImageHistory(prev => [...prev, ...resultUrls]);
                setEditSettings(initialEditSettings);
            }
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError(t('common.unknownError'));
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleGenerateCreativePrompt = async () => {
        setIsGeneratingPrompt(true);
        setError(null);
        try {
            const creativePrompt = await generateCreativePrompt(category, customPrompt, language);
            setCustomPrompt(creativePrompt);
        } catch (err) {
             if (err instanceof Error) {
                setError(err.message);
            } else {
                setError(t('productPhotography.errorPromptGeneration'));
            }
        } finally {
            setIsGeneratingPrompt(false);
        }
    };

    const handleEditSettingChange = (setting: keyof EditSettings, value: string) => {
        setEditSettings(prev => ({ ...prev, [setting]: Number(value) }));
    };

    const resetEditSetting = (setting: keyof EditSettings) => {
        setEditSettings(prev => ({ ...prev, [setting]: initialEditSettings[setting] }));
    };
    
    const resetAllEditSettings = () => {
        setEditSettings(initialEditSettings);
    };

    const handleDownloadEdited = () => {
        const currentImage = generatedImages[selectedImageIndex];
        if (!currentImage) return;

        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.src = currentImage;
        image.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;
            ctx.filter = `brightness(${editSettings.brightness}%) sepia(${editSettings.warmth}%) saturate(${editSettings.saturation}%) contrast(${editSettings.vibrance}%) hue-rotate(${editSettings.tint}deg)`;
            ctx.drawImage(image, 0, 0);

            const link = document.createElement('a');
            const mimeType = currentImage.match(/:(.*?);/)?.[1] || 'image/png';
            const extension = mimeType.split('/')[1] || 'png';
            link.download = `ai-product-edited.${extension}`;
            link.href = canvas.toDataURL(mimeType, 1.0);
            link.click();
        };
        image.onerror = () => {
            setError(t('common.errorDownload'));
        };
    };

    const handleDownloadAll = async () => {
        if (imageHistory.length === 0) {
            alert(t('common.noHistory'));
            return;
        }
    
        setIsZipping(true);
        setError(null);
    
        try {
            if (!window.JSZip) {
                await new Promise<void>((resolve, reject) => {
                    const script = document.createElement('script');
                    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
                    script.async = true;
                    script.onload = () => resolve();
                    script.onerror = reject;
                    document.body.appendChild(script);
                });
            }
    
            const zip = new window.JSZip();
    
            await Promise.all(imageHistory.map(async (imageUrl, index) => {
                const response = await fetch(imageUrl);
                const blob = await response.blob();
                const extension = blob.type.split('/')[1] || 'jpg';
                zip.file(`ai-product-photo-${index + 1}.${extension}`, blob);
            }));
    
            const content = await zip.generateAsync({ type: 'blob' });
            
            const link = document.createElement('a');
            link.href = URL.createObjectURL(content);
            link.download = 'ai-stylist-product-photos.zip';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(link.href);
    
        } catch (err) {
            setError(t('common.zipError'));
        } finally {
            setIsZipping(false);
        }
    };

    const handleChangeColor = async (colorName: string, colorNameEn: string) => {
        const currentImage = generatedImages[selectedImageIndex];
        if (!currentImage || isEditingImage) return;

        setIsEditingImage(true);
        setError(null);
        try {
            const prompt = language === 'vi' 
                ? `Thay đổi màu của sản phẩm chính thành ${colorName}. Giữ nguyên bối cảnh và các yếu tố khác.`
                : `Change the main product's color to ${colorNameEn}. Keep the background and other elements the same.`;

            const resultUrl = await editImage(currentImage, prompt, language);
            const newImages = [...generatedImages];
            newImages[selectedImageIndex] = resultUrl;
            setGeneratedImages(newImages);
            setImageHistory(prev => [...prev, resultUrl]);
            setEditSettings(initialEditSettings);
// FIX: Safely handle unknown error type by checking if it's an instance of Error.
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError(t('common.errorColorChange'));
            }
        } finally {
            setIsEditingImage(false);
        }
    };

    const handleCreateVideo = async () => {
        const currentImage = generatedImages[selectedImageIndex];
        if (!currentImage || videoStatus === 'generating') return;
    
        setVideoStatus('generating');
        setGeneratedVideo(null);
        setError(null);
        setVideoMessage(t('video.status.starting'));
    
        try {
            let operation: Operation<GenerateVideosResponse> = await startVideoGeneration(currentImage, language);
            setVideoMessage(t('video.status.processing'));
    
            const intervalId = setInterval(async () => {
// FIX: Add try-catch block to handle errors during video status polling.
                try {
                    operation = await getVideosOperationStatus(operation);
        
                    if (operation.done) {
                        clearInterval(intervalId);
                        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
                        if (downloadLink) {
                            setVideoMessage(t('video.status.downloading'));
                            const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
                            const blob = await response.blob();
                            const videoUrl = URL.createObjectURL(blob);
                            setGeneratedVideo(videoUrl);
                            setVideoStatus('done');
                        } else {
                            // FIX: Safely handle potential non-string error messages by casting to String.
                            throw new Error(String(operation.error?.message ?? t('video.error.notFound')));
                        }
                    } else {
                        setVideoMessage(t('video.status.rendering'));
                    }
                } catch (err) {
                    clearInterval(intervalId);
                    if (err instanceof Error) {
                        setError(err.message);
                    } else {
                        setError(t('video.error.generic'));
                    }
                    setVideoStatus('error');
                }
            }, 10000);
        } catch (err) {
             if (err instanceof Error) {
                setError(err.message);
            } else {
                setError(t('video.error.generic'));
            }
            setVideoStatus('error');
        }
    };
    
    const renderEditSlider = (label: string, setting: keyof EditSettings, min: number, max: number) => (
        <div className="grid grid-cols-[80px_1fr_40px_40px] items-center gap-x-3 text-sm">
            <label className="text-gray-500 dark:text-gray-400 font-medium text-left">{label}</label>
            <input
                type="range"
                min={min}
                max={max}
                value={editSettings[setting]}
                onChange={(e) => handleEditSettingChange(setting, e.target.value)}
                className="w-full h-1 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer range-sm accent-amber-500"
            />
            <span className="text-gray-900 dark:text-white font-mono text-center">{editSettings[setting]}</span>
            <button onClick={() => resetEditSetting(setting)} className="text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white transition-colors text-xs">{t('buttons.reset')}</button>
        </div>
    );

    const isResultView = isLoading || generatedImages.length > 0 || !!error;
    const selectedImageUrl = generatedImages[selectedImageIndex] || null;
    const imageStyle = { filter: `brightness(${editSettings.brightness}%) sepia(${editSettings.warmth}%) saturate(${editSettings.saturation}%) contrast(${editSettings.vibrance}%) hue-rotate(${editSettings.tint}deg)` };


    return (
        <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Column: Inputs */}
                <div className="bg-white dark:bg-gray-800 px-6 pb-6 pt-2 rounded-lg shadow-lg flex flex-col">
                    <div className="flex flex-col flex-grow space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-grow">
                            <div className="flex flex-col gap-6">
                                <div>
                                    <label htmlFor="category" className="block text-base font-semibold text-gray-700 dark:text-gray-300 mb-2">{t('productPhotography.category')}</label>
                                    <select
                                        id="category"
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
                                        className="w-full p-2.5 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 dark:text-white focus:ring-indigo-500 focus:border-indigo-500"
                                    >
                                        {PRODUCT_CATEGORIES.map((cat) => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="flex-grow flex flex-col">
                                    <label htmlFor="prompt" className="block text-base font-semibold text-gray-700 dark:text-gray-300 mb-2">{t('productPhotography.sceneDescription')}</label>
                                    <div className="relative flex-grow">
                                        <textarea
                                            id="prompt"
                                            value={customPrompt}
                                            onChange={(e) => setCustomPrompt(e.target.value)}
                                            placeholder={t('productPhotography.promptPlaceholder')}
                                            className="w-full h-full p-2.5 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 dark:text-white focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                                            style={{ paddingBottom: '50px' }}
                                        ></textarea>
                                        <button
                                            onClick={handleGenerateCreativePrompt}
                                            disabled={isGeneratingPrompt}
                                            className="absolute bottom-2 right-2 flex items-center gap-2 px-3 py-2 text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg shadow-md hover:from-indigo-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-800 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-wait disabled:scale-100"
                                        >
                                            <SparklesIcon className="w-5 h-5" />
                                            {isGeneratingPrompt ? t('buttons.processing') : t('buttons.create')}
                                        </button>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex items-center justify-center">
                                <div 
                                    className="w-full aspect-square bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center p-2 text-center border-2 border-dashed border-gray-300 dark:border-gray-600 relative overflow-hidden cursor-pointer hover:border-teal-500 dark:hover:border-teal-400 transition-colors"
                                    onClick={() => productImage ? setLightboxState({ images: [productImage.preview], startIndex: 0 }) : productInputRef.current?.click()}
                                >
                                    <input type="file" ref={productInputRef} onChange={(e) => handleFileChange(e, handleProductUpload)} className="hidden" accept="image/*" />
                                    {productImage ? (
                                        <>
                                            <img src={productImage.preview} alt="Product Preview" className="w-full h-full object-contain rounded-md" />
                                            <button
                                                onClick={(e) => { e.stopPropagation(); setProductImage(null); }}
                                                className="absolute top-2 right-2 bg-red-600/80 text-white rounded-full p-1.5 z-10 hover:bg-red-600 backdrop-blur-sm"
                                                aria-label="Remove image"
                                            ><TrashIcon className="w-4 h-4" /></button>
                                        </>
                                    ) : (
                                        <div className="flex flex-col items-center">
                                            <UploadIcon className="w-10 h-10 text-gray-400 mb-2" />
                                            <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">{t('productPhotography.selectImage')}</span>
                                            <span className="text-xs text-gray-500">{t('productPhotography.transparentBgHint')}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>


                        <div>
                            <h3 className="text-base font-semibold text-amber-500 mb-4">{t('common.outputOptions')}</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{t('common.numberOfImages')}</label>
                                    <div className="flex w-full p-1 space-x-1 bg-gray-100 dark:bg-gray-700/50 rounded-lg">
                                        {NUMBER_OF_IMAGES_OPTIONS.map(num => (
                                            <button
                                                key={num}
                                                onClick={() => setNumberOfImages(num)}
                                                className={`py-1.5 text-sm font-semibold transition-colors flex-1 rounded-md focus:z-10 focus:outline-none focus:ring-2 focus:ring-teal-500 ${numberOfImages === num ? 'bg-teal-600 text-white shadow-md' : 'text-gray-700 dark:text-gray-300 hover:bg-white/60 dark:hover:bg-gray-600/60'}`}
                                            >
                                                {num} {t('common.images')}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{t('common.quality')}</label>
                                    <div className="flex w-full p-1 space-x-1 bg-gray-100 dark:bg-gray-700/50 rounded-lg">
                                        {QUALITY_OPTIONS.map(q => (
                                            <button
                                                key={q}
                                                onClick={() => setQuality(q)}
                                                className={`py-1.5 text-sm font-semibold transition-colors flex-1 rounded-md focus:z-10 focus:outline-none focus:ring-2 focus:ring-teal-500 ${quality === q ? 'bg-teal-600 text-white shadow-md' : 'text-gray-700 dark:text-gray-300 hover:bg-white/60 dark:hover:bg-gray-600/60'}`}
                                            >
                                                {q}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={handleGenerateClick}
                            disabled={isLoading || !productImage}
                            className="mt-auto w-full bg-teal-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-teal-700 disabled:bg-teal-300 dark:disabled:bg-teal-800 disabled:cursor-not-allowed transition-colors duration-300 flex items-center justify-center gap-2"
                        >
                            {isLoading ? t('buttons.processing') : t('buttons.generate')}
                        </button>
                    </div>
                </div>


                {/* Right Column: Results */}
                <div className="flex flex-col gap-8">
                    <InfoBox isResultView={isResultView} />
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg flex flex-col gap-4 flex-grow">
                        <h3 className="text-xl font-bold text-center text-gray-900 dark:text-white">{t('common.yourResults')}</h3>
                         <div className="flex-grow flex flex-col items-center justify-center min-h-[300px] gap-4">
                            {isLoading ? <Spinner message={t('common.spinner.product')}/>
                            : error ? (<div className="text-center text-red-500"><h3 className="text-xl font-bold">{t('common.error')}</h3><p>{error}</p></div>) 
                            : generatedImages.length > 0 && selectedImageUrl ? (
                                <div className="w-full flex flex-col items-center gap-4">
                                     <div className="relative w-full cursor-pointer" onClick={() => setLightboxState({ images: generatedImages, startIndex: selectedImageIndex })}>
                                        <img src={selectedImageUrl} alt="Generated product" className="w-full h-auto object-contain rounded-lg max-h-[50vh]" style={imageStyle}/>
                                        {isEditingImage && <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg"><Spinner message={t('common.spinner.colorChange')}/></div>}
                                     </div>
                                    
                                    {generatedImages.length > 1 && (
                                        <div className="w-full flex justify-center gap-2 p-2">
                                            {generatedImages.map((img, index) => (
                                                <button 
                                                    key={index} 
                                                    onClick={() => {
                                                        setSelectedImageIndex(index);
                                                    }}
                                                    className={`w-20 h-20 rounded-md overflow-hidden border-2 transition-colors ${selectedImageIndex === index ? 'border-amber-500' : 'border-transparent hover:border-gray-500'}`}>
                                                    <img src={img} alt={`Result ${index + 1}`} className="w-full h-full object-cover" />
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                     <div className="w-full max-w-xl flex items-center justify-center gap-2 p-1 bg-gray-100 dark:bg-gray-900/50 rounded-lg">
                                         <button onClick={() => setActiveTab('edit')} className={`flex-1 flex items-center justify-center gap-2 text-sm font-semibold p-2 rounded-md transition-colors ${activeTab === 'edit' ? 'bg-teal-600 text-white' : 'text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700'}`}><EditIcon className="w-4 h-4" /> {t('tabs.edit')}</button>
                                         <button onClick={() => setActiveTab('color')} className={`flex-1 flex items-center justify-center gap-2 text-sm font-semibold p-2 rounded-md transition-colors ${activeTab === 'color' ? 'bg-teal-600 text-white' : 'text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700'}`}><PaletteIcon className="w-4 h-4" /> {t('tabs.changeColorProduct')}</button>
                                         <button onClick={() => setActiveTab('video')} className={`flex-1 flex items-center justify-center gap-2 text-sm font-semibold p-2 rounded-md transition-colors ${activeTab === 'video' ? 'bg-teal-600 text-white' : 'text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700'}`}><VideoIcon className="w-4 h-4" /> {t('tabs.createVideo')}</button>
                                     </div>

                                     {activeTab === 'edit' && (
                                        <div className="w-full max-w-xl bg-gray-100 dark:bg-gray-900/50 p-4 rounded-lg space-y-3">
                                            <div className="flex justify-between items-center mb-2">
                                                <h4 className="font-bold text-gray-800 dark:text-amber-400">{t('edit.imageEditor')}</h4>
                                                <button onClick={resetAllEditSettings} className="text-xs font-semibold text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md transition-colors">{t('buttons.resetAll')}</button>
                                            </div>
                                            {renderEditSlider(t('edit.brightness'), "brightness", 0, 200)}
                                            {renderEditSlider(t('edit.warmth'), "warmth", 0, 100)}
                                            {renderEditSlider(t('edit.saturation'), "saturation", 0, 200)}
                                            {renderEditSlider(t('edit.vibrance'), "vibrance", 0, 200)}
                                            {renderEditSlider(t('edit.tint'), "tint", -180, 180)}
                                        </div>
                                     )}

                                     {activeTab === 'color' && (
                                        <div className="w-full max-w-xl bg-gray-100 dark:bg-gray-900/50 p-4 rounded-lg">
                                            <h4 className="font-bold text-gray-800 dark:text-amber-400 mb-3">{t('color.selectColor')}</h4>
                                            <div className="flex flex-wrap gap-3 justify-center">
                                                {COLORS.map(color => (
                                                    <button key={color.name} onClick={() => handleChangeColor(color.name_vi, color.name)} disabled={isEditingImage} className="w-16 flex flex-col items-center gap-1 group disabled:opacity-50">
                                                        <div style={{ backgroundColor: color.hex }} className={`w-10 h-10 rounded-full border-2 border-gray-300 dark:border-white/20 group-hover:scale-110 transition-transform ${color.hex === '#ffffff' ? 'shadow-inner shadow-black/20' : ''}`}></div>
                                                        <span className="text-xs text-gray-600 dark:text-gray-300">{language === 'vi' ? color.name_vi : color.name}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                     )}

                                     {activeTab === 'video' && (
                                        <div className="w-full max-w-xl bg-gray-100 dark:bg-gray-900/50 p-4 rounded-lg text-center">
                                            <h4 className="font-bold text-gray-800 dark:text-amber-400 mb-3">{t('video.title')}</h4>
                                            {videoStatus === 'idle' && (
                                                <>
                                                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">{t('video.description')}</p>
                                                    <button onClick={handleCreateVideo} className="bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-700 transition-colors">{t('video.buttonStart')}</button>
                                                </>
                                            )}
                                            {videoStatus === 'generating' && (
                                                <div className="flex flex-col items-center justify-center gap-3">
                                                    <Spinner message={videoMessage} />
                                                </div>
                                            )}
                                            {videoStatus === 'error' && (
                                                <p className="text-red-500">{t('video.error.generic')}</p>
                                            )}
                                            {videoStatus === 'done' && generatedVideo && (
                                                <div className='space-y-4'>
                                                     <p className="text-green-500 dark:text-green-400 font-semibold">{t('video.success')}</p>
                                                    <video src={generatedVideo} controls autoPlay loop className="w-full rounded-lg" />
                                                    <a href={generatedVideo} download="ai-product-video.mp4" className="inline-block bg-amber-500 text-gray-900 font-bold py-2 px-4 rounded-lg hover:bg-amber-600 transition-colors">{t('buttons.downloadVideo')}</a>
                                                </div>
                                            )}
                                        </div>
                                     )}

                                     <div className="w-full max-w-xl grid grid-cols-2 gap-4">
                                        <button onClick={handleDownloadEdited} className="w-full bg-amber-500 text-gray-900 font-bold py-2.5 px-4 rounded-lg hover:bg-amber-600 transition-colors">{t('buttons.downloadEdited')}</button>
                                        <button onClick={handleDownloadAll} disabled={isZipping || imageHistory.length === 0} className="w-full bg-gray-200 text-gray-800 font-bold py-2.5 px-4 rounded-lg hover:bg-gray-300 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                            {isZipping ? t('buttons.zipping') : t('buttons.downloadAll')}
                                        </button>
                                     </div>
                                </div>
                            ) : (
                                <p className="text-center text-gray-500 dark:text-gray-400">{t('productPhotography.resultsPlaceholder')}</p>
                            )}
                         </div>
                    </div>
                </div>
            </div>
            {lightboxState && (
                <Lightbox 
                    images={lightboxState.images} 
                    startIndex={lightboxState.startIndex} 
                    onClose={() => setLightboxState(null)} 
                />
            )}
            {isAspectRatioModalOpen && (
                <AspectRatioModal 
                    isOpen={isAspectRatioModalOpen}
                    onClose={() => setIsAspectRatioModalOpen(false)}
                    onSelect={(ratio) => {
                        setIsAspectRatioModalOpen(false);
                        handleGenerate(ratio);
                    }}
                    themeColor="teal"
                />
            )}
        </>
    );
};

export default ProductPhotographyPage;