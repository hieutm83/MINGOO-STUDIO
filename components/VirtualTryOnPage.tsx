import React, { useState, useRef } from 'react';
import type { ImageFile, EditSettings } from '../types';
import Spinner from './Spinner';
import { generateVirtualTryOnImage, editImage, startVideoGeneration, getVideosOperationStatus, generateVirtualTryOnPrompt } from '../services/geminiService';
import InfoBox from './InfoBox';
import Lightbox from './Lightbox';
import AspectRatioModal from './AspectRatioModal';
// FIX: Add GenerateVideosResponse to import to be used with Operation type.
import type { Operation, GenerateVideosResponse } from "@google/genai";
import { useLanguage } from '../context/LanguageContext';

declare global {
  interface Window {
    JSZip: any;
  }
}


const NUMBER_OF_IMAGES_OPTIONS = [1, 2, 3, 4];
const QUALITY_OPTIONS = ['2K', '4K', '8K'];
const COLORS = [
    { name: 'Red', name_vi: 'Đỏ', hex: '#ef4444' }, { name: 'Orange', name_vi: 'Cam', hex: '#f97316' }, { name: 'Yellow', name_vi: 'Vàng', hex: '#eab308' },
    { name: 'Green', name_vi: 'Lục', hex: '#22c55e' }, { name: 'Blue', name_vi: 'Lam', hex: '#3b82f6' }, { name: 'Indigo', name_vi: 'Chàm', hex: '#6366f1' },
    { name: 'Violet', name_vi: 'Tím', hex: '#8b5cf6' }, { name: 'Pink', name_vi: 'Hồng', hex: '#ec4899' }, { name: 'White', name_vi: 'Trắng', hex: '#ffffff' },
    { name: 'Gray', name_vi: 'Xám', hex: '#6b7280' }, { name: 'Black', name_vi: 'Đen', hex: '#000000' }, { name: 'Brown', name_vi: 'Nâu', hex: '#78350f' },
];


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

interface TryOnOptions {
    background: string;
    pose: string;
    style: string;
    aspectRatio: string;
    notes: string;
    numberOfImages: number;
    quality: string;
}

const initialEditSettings: EditSettings = {
    brightness: 100,
    warmth: 0,
    saturation: 100,
    vibrance: 100,
    tint: 0,
};


const VirtualTryOnPage: React.FC = () => {
    const { t, language, translations } = useLanguage();
    const BACKGROUND_OPTIONS = translations.virtualTryOn.backgroundOptions;
    const POSE_OPTIONS = translations.virtualTryOn.poseOptions;
    const PHOTO_STYLE_OPTIONS = translations.virtualTryOn.photoStyleOptions;
    
    const [modelImage, setModelImage] = useState<ImageFile | null>(null);
    const [clothingImages, setClothingImages] = useState<ImageFile[]>([]);
    const [accessoryImages, setAccessoryImages] = useState<ImageFile[]>([]);
    const [generatedImages, setGeneratedImages] = useState<string[]>([]);
    const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
    const [imageHistory, setImageHistory] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [options, setOptions] = useState<Omit<TryOnOptions, 'aspectRatio'>>({
        background: BACKGROUND_OPTIONS[0],
        pose: POSE_OPTIONS[0],
        style: PHOTO_STYLE_OPTIONS[0],
        notes: '',
        numberOfImages: NUMBER_OF_IMAGES_OPTIONS[0],
        quality: QUALITY_OPTIONS[0],
    });
    
    const [activeTab, setActiveTab] = useState('edit');
    const [editSettings, setEditSettings] = useState<EditSettings>(initialEditSettings);

    const [isEditingImage, setIsEditingImage] = useState<boolean>(false);
    const [videoStatus, setVideoStatus] = useState<'idle' | 'generating' | 'done' | 'error'>('idle');
    const [videoMessage, setVideoMessage] = useState<string>('');
    const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
    const [lightboxState, setLightboxState] = useState<{ images: string[]; startIndex: number } | null>(null);
    const [isAspectRatioModalOpen, setIsAspectRatioModalOpen] = useState(false);
    const [isZipping, setIsZipping] = useState<boolean>(false);
    const [isGeneratingPrompt, setIsGeneratingPrompt] = useState<boolean>(false);

    const modelInputRef = useRef<HTMLInputElement>(null);
    const clothingInputRef = useRef<HTMLInputElement>(null);
    const accessoryInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, callback: (files: ImageFile[]) => void) => {
        const files = event.target.files;
        if (files) {
            const fileList = Array.from(files);
            const imageFiles: ImageFile[] = fileList.map(file => ({
                file,
                preview: URL.createObjectURL(file),
            }));
            callback(imageFiles);
        }
        if (event.target) {
            event.target.value = '';
        }
    };

    const handleModelUpload = (files: ImageFile[]) => setModelImage(files[0]);
    const handleClothingUpload = (files: ImageFile[]) => setClothingImages(prev => [...prev, ...files]);
    const handleAccessoryUpload = (files: ImageFile[]) => setAccessoryImages(prev => [...prev, ...files]);

    const removeClothingImage = (index: number) => setClothingImages(prev => prev.filter((_, i) => i !== index));
    const removeAccessoryImage = (index: number) => setAccessoryImages(prev => prev.filter((_, i) => i !== index));

    const handleOptionChange = (field: keyof Omit<TryOnOptions, 'aspectRatio'>, value: string | number) => {
        setOptions(prev => ({ ...prev, [field]: value }));
    };

    const handleGenerateClick = () => {
        if (!modelImage || clothingImages.length === 0) {
            setError(t('virtualTryOn.errorMissingImages'));
            return;
        }
        setIsAspectRatioModalOpen(true);
    };

    const executeGeneration = async (aspectRatio: string) => {
        setIsLoading(true);
        setError(null);
        setGeneratedImages([]);
        setGeneratedVideo(null);
        setVideoStatus('idle');
        setActiveTab('edit');
        try {
            const generationOptions = { ...options, aspectRatio };
            const resultUrls = await generateVirtualTryOnImage(modelImage!, clothingImages, accessoryImages, generationOptions, language);
            setGeneratedImages(resultUrls);
            setSelectedImageIndex(0);
            if (resultUrls.length > 0) {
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
            link.download = `ai-stylist-edited.${extension}`;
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
                zip.file(`ai-stylist-try-on-${index + 1}.${extension}`, blob);
            }));
    
            const content = await zip.generateAsync({ type: 'blob' });
            
            const link = document.createElement('a');
            link.href = URL.createObjectURL(content);
            link.download = 'ai-stylist-virtual-try-on.zip';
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

    const handleGenerateCreativePrompt = async () => {
        setIsGeneratingPrompt(true);
        setError(null);
        try {
            const generationOptions = {
                background: options.background,
                pose: options.pose,
                style: options.style,
                notes: options.notes,
            };
            const creativePrompt = await generateVirtualTryOnPrompt(generationOptions, language);
            handleOptionChange('notes', creativePrompt);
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

    const handleChangeColor = async (colorName: string, colorNameEn: string) => {
        const currentImage = generatedImages[selectedImageIndex];
        if (!currentImage || isEditingImage) return;

        setIsEditingImage(true);
        setError(null);
        try {
            const prompt = language === 'vi' 
                ? `Đổi màu quần áo thành ${colorName}. Giữ nguyên người mẫu và bối cảnh.`
                : `Change the clothing color to ${colorNameEn}. Keep the model and background the same.`;
            const resultUrl = await editImage(currentImage, prompt, language);
            const newImages = [...generatedImages];
            newImages[selectedImageIndex] = resultUrl;
            setGeneratedImages(newImages);
            setImageHistory(prev => [...prev, resultUrl]);
            setEditSettings(initialEditSettings);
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

    const renderSelect = (id: keyof Omit<TryOnOptions, 'aspectRatio'>, label: string, optionList: string[]) => (
        <div>
            <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
            <select
                id={id}
                value={options[id as keyof typeof options] as string}
                onChange={(e) => handleOptionChange(id, e.target.value)}
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 dark:text-white focus:ring-indigo-500 focus:border-indigo-500 text-sm"
            >
                {optionList.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
        </div>
    );
    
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
                    <div className="flex-grow">
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                             {/* Model Upload */}
                            <div 
                                className="md:col-span-2 aspect-square w-full bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center p-2 text-center border-2 border-dashed border-gray-300 dark:border-gray-600 relative overflow-hidden cursor-pointer hover:border-rose-500 dark:hover:border-rose-400 transition-colors"
                                onClick={() => modelImage ? setLightboxState({ images: [modelImage.preview], startIndex: 0 }) : modelInputRef.current?.click()}
                            >
                                <input type="file" ref={modelInputRef} onChange={(e) => handleFileChange(e, handleModelUpload)} className="hidden" accept="image/*" />
                                {modelImage ? (
                                    <>
                                        <img src={modelImage.preview} alt="Model" className="w-full h-full object-cover rounded-md" />
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setModelImage(null); }}
                                            className="absolute top-2 right-2 bg-red-600/80 text-white rounded-full p-1 z-10 hover:bg-red-600 backdrop-blur-sm"
                                        ><TrashIcon className="w-4 h-4" /></button>
                                    </>
                                ) : (
                                    <div className="flex flex-col items-center p-2">
                                        <UploadIcon className="w-10 h-10 text-gray-400 mb-2" />
                                        <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">{t('virtualTryOn.modelImage')}</span>
                                        <span className="text-xs text-gray-500">{t('virtualTryOn.upload')}</span>
                                    </div>
                                )}
                            </div>
                            <div className="md:col-span-3 flex flex-col gap-4">
                               <div className="flex-1 flex gap-4">
                                    {/* Clothing Upload */}
                                    <div className="flex-1 w-full bg-gray-100 dark:bg-gray-700 rounded-xl flex flex-col p-2 border-2 border-dashed border-gray-300 dark:border-gray-600 overflow-hidden hover:border-rose-500 dark:hover:border-rose-400 transition-colors">
                                        <input type="file" ref={clothingInputRef} onChange={(e) => handleFileChange(e, handleClothingUpload)} className="hidden" accept="image/*" multiple />
                                        {clothingImages.length === 0 ? (
                                            <div onClick={() => clothingInputRef.current?.click()} className="cursor-pointer flex-grow w-full flex flex-col items-center justify-center text-center p-2">
                                                <UploadIcon className="w-8 h-8 text-gray-400 mb-2" />
                                                <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">{t('virtualTryOn.clothing')}</span>
                                                <span className="text-xs text-gray-500">{t('virtualTryOn.upload')}</span>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="flex-grow w-full overflow-y-auto pr-1"><div className="grid grid-cols-2 gap-2">
                                                    {clothingImages.map((img, index) => (
                                                        <div key={index} className="relative group aspect-square cursor-pointer" onClick={() => setLightboxState({ images: [img.preview], startIndex: 0 })}>
                                                            <img src={img.preview} alt={`Clothing ${index + 1}`} className="w-full h-full object-cover rounded-md" />
                                                            <button onClick={(e) => {e.stopPropagation(); removeClothingImage(index)}} className="absolute top-1 right-1 bg-red-600/80 text-white rounded-full p-1 z-10 opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"><TrashIcon className="w-3 h-3" /></button>
                                                        </div>
                                                    ))}
                                                </div></div>
                                                <button onClick={() => clothingInputRef.current?.click()} className="mt-2 w-full flex-shrink-0 bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300 text-xs font-bold py-1.5 rounded-md hover:bg-rose-200 dark:hover:bg-rose-900 transition-colors">{t('buttons.addMore')}</button>
                                            </>
                                        )}
                                    </div>
                                    
                                    {/* Accessory Upload */}
                                    <div className="flex-1 w-full bg-gray-100 dark:bg-gray-700 rounded-xl flex flex-col p-2 border-2 border-dashed border-gray-300 dark:border-gray-600 overflow-hidden hover:border-rose-500 dark:hover:border-rose-400 transition-colors">
                                        <input type="file" ref={accessoryInputRef} onChange={(e) => handleFileChange(e, handleAccessoryUpload)} className="hidden" accept="image/*" multiple />
                                        {accessoryImages.length === 0 ? (
                                            <div onClick={() => accessoryInputRef.current?.click()} className="cursor-pointer flex-grow w-full flex flex-col items-center justify-center text-center p-2">
                                                <UploadIcon className="w-8 h-8 text-gray-400 mb-2" />
                                                <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">{t('virtualTryOn.accessories')}</span>
                                                <span className="text-xs text-gray-500">{t('virtualTryOn.upload')}</span>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="flex-grow w-full overflow-y-auto pr-1"><div className="grid grid-cols-2 gap-2">
                                                    {accessoryImages.map((img, index) => (
                                                        <div key={index} className="relative group aspect-square cursor-pointer" onClick={() => setLightboxState({ images: [img.preview], startIndex: 0 })}>
                                                            <img src={img.preview} alt={`Accessory ${index + 1}`} className="w-full h-full object-cover rounded-md" />
                                                            <button onClick={(e) => {e.stopPropagation(); removeAccessoryImage(index)}} className="absolute top-1 right-1 bg-red-600/80 text-white rounded-full p-1 z-10 opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"><TrashIcon className="w-3 h-3" /></button>
                                                        </div>
                                                    ))}
                                                </div></div>
                                                <button onClick={() => accessoryInputRef.current?.click()} className="mt-2 w-full flex-shrink-0 bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300 text-xs font-bold py-1.5 rounded-md hover:bg-rose-200 dark:hover:bg-rose-900 transition-colors">{t('buttons.addMore')}</button>
                                            </>
                                        )}
                                    </div>
                                </div>
                                <div className="flex-1 w-full bg-gray-100 dark:bg-gray-700 rounded-xl flex flex-col p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 overflow-hidden">
                                    <div className="flex items-center justify-between mb-2">
                                        <label htmlFor="notes" className="text-sm font-semibold text-gray-600 dark:text-gray-300">
                                            {t('common.addDescription')}
                                            <span className="text-xs text-gray-500 font-normal ml-1">({t('common.optional')})</span>
                                        </label>
                                        <button
                                            onClick={handleGenerateCreativePrompt}
                                            disabled={isGeneratingPrompt}
                                            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg shadow-sm hover:from-indigo-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-800 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-wait disabled:scale-100"
                                        >
                                            <SparklesIcon className="w-4 h-4" />
                                            {isGeneratingPrompt ? t('buttons.processing') : t('buttons.createContent')}
                                        </button>
                                    </div>
                                    <textarea
                                        id="notes"
                                        value={options.notes}
                                        onChange={(e) => handleOptionChange('notes', e.target.value)}
                                        placeholder={t('virtualTryOn.notesPlaceholder')}
                                        className="flex-grow w-full bg-white dark:bg-gray-700/50 p-2 border border-gray-300 dark:border-gray-600 rounded-md dark:text-white focus:ring-indigo-500 focus:border-indigo-500 text-sm resize-none"
                                    />
                                </div>
                            </div>
                        </div>
                        
                        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">{t('common.advancedOptions')}</h3>
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {renderSelect('background', t('virtualTryOn.background'), BACKGROUND_OPTIONS)}
                                    {renderSelect('pose', t('virtualTryOn.pose'), POSE_OPTIONS)}
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                                    {renderSelect('style', t('virtualTryOn.photoStyle'), PHOTO_STYLE_OPTIONS)}
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-amber-500 mb-4">{t('common.outputOptions')}</h3>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{t('common.numberOfImages')}</label>
                                            <div className="flex w-full p-1 space-x-1 bg-gray-100 dark:bg-gray-700/50 rounded-lg">
                                                {NUMBER_OF_IMAGES_OPTIONS.map(num => (
                                                    <button
                                                        key={num}
                                                        onClick={() => handleOptionChange('numberOfImages', num)}
                                                        className={`py-1.5 text-sm font-semibold transition-colors flex-1 rounded-md focus:z-10 focus:outline-none focus:ring-2 focus:ring-rose-500 ${options.numberOfImages === num ? 'bg-rose-600 text-white shadow-md' : 'text-gray-700 dark:text-gray-300 hover:bg-white/60 dark:hover:bg-gray-600/60'}`}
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
                                                        onClick={() => handleOptionChange('quality', q)}
                                                        className={`py-1.5 text-sm font-semibold transition-colors flex-1 rounded-md focus:z-10 focus:outline-none focus:ring-2 focus:ring-rose-500 ${options.quality === q ? 'bg-rose-600 text-white shadow-md' : 'text-gray-700 dark:text-gray-300 hover:bg-white/60 dark:hover:bg-gray-600/60'}`}
                                                    >
                                                        {q}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <button onClick={handleGenerateClick} disabled={isLoading || !modelImage || clothingImages.length === 0} className="mt-6 w-full bg-rose-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-rose-700 disabled:bg-rose-300 dark:disabled:bg-rose-800 disabled:cursor-not-allowed transition-colors duration-300 flex items-center justify-center gap-2">
                        {isLoading ? t('buttons.processing') : t('buttons.generate')}
                    </button>
                </div>

                {/* Right Column: Results */}
                <div className="flex flex-col gap-8">
                    <InfoBox isResultView={isResultView} />
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg flex flex-col gap-4 flex-grow">
                        <h3 className="text-xl font-bold text-center text-gray-900 dark:text-white">{t('common.yourResults')}</h3>
                        <div className="flex-grow flex flex-col items-center justify-center min-h-[300px] gap-4">
                            {isLoading ? <Spinner message={t('common.spinner.fashion')}/>
                            : error ? (<div className="text-center text-red-500"><h3 className="text-xl font-bold">{t('common.error')}</h3><p>{error}</p></div>) 
                            : generatedImages.length > 0 && selectedImageUrl ? (
                                <div className="w-full flex flex-col items-center gap-4">
                                     <div className="relative w-full cursor-pointer" onClick={() => setLightboxState({ images: generatedImages, startIndex: selectedImageIndex })}>
                                        <img src={selectedImageUrl} alt="Generated fashion" className="w-full h-auto object-contain rounded-lg max-h-[50vh]" style={imageStyle}/>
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
                                         <button onClick={() => setActiveTab('edit')} className={`flex-1 flex items-center justify-center gap-2 text-sm font-semibold p-2 rounded-md transition-colors ${activeTab === 'edit' ? 'bg-rose-600 text-white' : 'text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700'}`}><EditIcon className="w-4 h-4" /> {t('tabs.edit')}</button>
                                         <button onClick={() => setActiveTab('color')} className={`flex-1 flex items-center justify-center gap-2 text-sm font-semibold p-2 rounded-md transition-colors ${activeTab === 'color' ? 'bg-rose-600 text-white' : 'text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700'}`}><PaletteIcon className="w-4 h-4" /> {t('tabs.changeColor')}</button>
                                         <button onClick={() => setActiveTab('video')} className={`flex-1 flex items-center justify-center gap-2 text-sm font-semibold p-2 rounded-md transition-colors ${activeTab === 'video' ? 'bg-rose-600 text-white' : 'text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700'}`}><VideoIcon className="w-4 h-4" /> {t('tabs.createVideo')}</button>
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
                                                    <a href={generatedVideo} download="ai-stylist-video.mp4" className="inline-block bg-amber-500 text-gray-900 font-bold py-2 px-4 rounded-lg hover:bg-amber-600 transition-colors">{t('buttons.downloadVideo')}</a>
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
                                <p className="text-center text-gray-500 dark:text-gray-400">{t('virtualTryOn.resultsPlaceholder')}</p>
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
                        executeGeneration(ratio);
                    }}
                    themeColor="rose"
                />
            )}
        </>
    );
};

export default VirtualTryOnPage;