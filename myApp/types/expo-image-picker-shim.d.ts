declare module 'expo-image-picker' {
  export interface ImagePickerAsset {
    uri: string;
    width?: number;
    height?: number;
    fileSize?: number;
    type?: 'image' | 'video' | 'unknown';
    fileName?: string;
    duration?: number;
    base64?: string;
  }

  export const MediaTypeOptions: {
    readonly All: 'All';
    readonly Images: 'Images';
    readonly Videos: 'Videos';
  };

  export function requestMediaLibraryPermissionsAsync(): Promise<{
    granted: boolean;
    canAskAgain: boolean;
  }>;

  export function requestCameraPermissionsAsync(): Promise<{
    granted: boolean;
    canAskAgain: boolean;
  }>;

  export function launchImageLibraryAsync(options: {
    mediaTypes?: typeof MediaTypeOptions[keyof typeof MediaTypeOptions];
    quality?: number;
    allowsMultipleSelection?: boolean;
  }): Promise<{
    canceled: boolean;
    assets?: ImagePickerAsset[];
  }>;

  export function launchCameraAsync(options: {
    mediaTypes?: typeof MediaTypeOptions[keyof typeof MediaTypeOptions];
    quality?: number;
  }): Promise<{
    canceled: boolean;
    assets?: ImagePickerAsset[];
  }>;
}

