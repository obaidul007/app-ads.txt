import { ExpoConfig, ConfigContext } from 'expo/config';

/**
 * QR Studio Expo configuration.
 *
 * Camera and photo-library purpose strings are written here up front so the
 * store-submission risk called out in the plan (§9) is handled before the
 * first build. Scanning is stated plainly, as required for review.
 */
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'QR Studio',
  slug: 'qr-studio',
  version: '1.0.0',
  orientation: 'portrait',
  scheme: 'qrstudio',
  userInterfaceStyle: 'automatic',
  newArchEnabled: true,
  splash: {
    resizeMode: 'contain',
    backgroundColor: '#ffffff',
  },
  assetBundlePatterns: ['**/*'],
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.obaidullabs.qrstudio',
    infoPlist: {
      NSCameraUsageDescription:
        'QR Studio uses the camera to scan QR codes. Images are processed on your device and never uploaded.',
      NSPhotoLibraryUsageDescription:
        'QR Studio can scan a QR code from a picture you choose. The picture is read on your device and never uploaded.',
      NSPhotoLibraryAddUsageDescription:
        'QR Studio saves the QR codes you generate to your photo library.',
    },
  },
  android: {
    package: 'com.obaidullabs.qrstudio',
    adaptiveIcon: {
      backgroundColor: '#ffffff',
    },
    permissions: [
      'android.permission.CAMERA',
      'android.permission.READ_MEDIA_IMAGES',
    ],
  },
  web: {
    bundler: 'metro',
    // Single-page output: the app uses React Navigation rather than
    // expo-router, so static (per-route) rendering is not applicable.
    output: 'single',
    favicon: './assets/favicon.png',
  },
  plugins: [
    'expo-asset',
    'expo-sqlite',
    [
      'expo-camera',
      {
        cameraPermission:
          'QR Studio uses the camera to scan QR codes. Images are processed on your device and never uploaded.',
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission:
          'QR Studio can scan a QR code from a picture you choose. The picture is read on your device and never uploaded.',
      },
    ],
    [
      'expo-media-library',
      {
        savePhotosPermission:
          'QR Studio saves the QR codes you generate to your photo library.',
        isAccessMediaLocationEnabled: false,
      },
    ],
  ],
  experiments: {
    typedRoutes: false,
  },
});
