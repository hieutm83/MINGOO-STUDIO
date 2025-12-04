export enum Page {
  Home,
  VirtualTryOn,
  ProductPhotography,
}

export interface ImageFile {
  file: File;
  preview: string;
}

export interface EditSettings {
    brightness: number;
    warmth: number;
    saturation: number;
    vibrance: number;
    tint: number;
}
