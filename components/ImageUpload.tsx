import React, { useCallback, useRef } from 'react';
import type { ImageFile } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface ImageUploadProps {
    onFilesSelect: (files: ImageFile[]) => void;
    multiple?: boolean;
    label: string;
    id: string;
}

const UploadIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
  </svg>
);


const ImageUpload: React.FC<ImageUploadProps> = ({ onFilesSelect, multiple = false, label, id }) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const { t } = useLanguage();

    const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (files) {
            const fileList = Array.from(files);
            const imageFiles: ImageFile[] = fileList.map(file => ({
                file,
                preview: URL.createObjectURL(file),
            }));
            onFilesSelect(imageFiles);
        }
        // Reset input value to allow re-uploading the same file
        if (inputRef.current) {
            inputRef.current.value = '';
        }
    }, [onFilesSelect]);

    return (
        <div>
            <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {label}
            </label>
            <div 
                onClick={() => inputRef.current?.click()}
                className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-md cursor-pointer hover:border-indigo-500 dark:hover:border-indigo-400 transition-colors"
            >
                <div className="space-y-1 text-center">
                    <UploadIcon className="mx-auto h-12 w-12 text-gray-400"/>
                    <div className="flex text-sm text-gray-600 dark:text-gray-400">
                        <p className="pl-1">{multiple ? t('imageUpload.uploadMultiple') : t('imageUpload.uploadOne')}</p>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-500">
                        {multiple && t('imageUpload.selectMultiple')}
                        PNG, JPG, GIF up to 10MB
                    </p>
                </div>
            </div>
            <input
                id={id}
                ref={inputRef}
                name={id}
                type="file"
                className="sr-only"
                accept="image/*"
                multiple={multiple}
                onChange={handleFileChange}
            />
        </div>
    );
};

export default ImageUpload;