import fs from 'node:fs';
import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Extends app.json. Firebase is switched on only when a google-services.json is available, either
 * as an EAS file environment variable (GOOGLE_SERVICES_JSON) or as a local file (gitignored), so
 * builds keep working before the Firebase project exists. See docs/setup-firebase.md.
 */
export default ({ config }: ConfigContext): ExpoConfig => {
  const fromEnv = process.env.GOOGLE_SERVICES_JSON;
  const local = './google-services.json';
  const googleServices =
    fromEnv && fromEnv.length > 0 ? fromEnv : fs.existsSync(local) ? local : null;

  const plugins: NonNullable<ExpoConfig['plugins']> = [
    ...(config.plugins ?? []),
    [
      'expo-notifications',
      { icon: './assets/images/android-icon-monochrome.png', color: '#FF9F43' },
    ],
  ];
  if (googleServices) {
    plugins.push('@react-native-firebase/app', '@react-native-firebase/crashlytics');
  }

  return {
    ...config,
    name: config.name ?? 'Tiny Trails',
    slug: config.slug ?? 'udeedas',
    plugins,
    android: {
      ...config.android,
      ...(googleServices ? { googleServicesFile: googleServices } : {}),
      // Kids apps must not read the advertising id.
      blockedPermissions: ['com.google.android.gms.permission.AD_ID'],
    },
    extra: { ...config.extra, firebaseEnabled: Boolean(googleServices) },
  };
};
