import fs from 'node:fs';
import path from 'node:path';
import { withAndroidManifest, withDangerousMod } from 'expo/config-plugins';
import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * react-native-firebase/messaging and expo-notifications both set the default notification colour
 * in the Android manifest, which fails the manifest merge. Ours wins.
 */
const withNotificationColourFix = (config: ExpoConfig): ExpoConfig =>
  withAndroidManifest(config, (c) => {
    const app = c.modResults.manifest.application?.[0];
    const meta = app?.['meta-data']?.find(
      (m) => m.$['android:name'] === 'com.google.firebase.messaging.default_notification_color',
    );
    if (meta) {
      const attrs = meta.$ as Record<string, string>;
      attrs['tools:replace'] = 'android:resource';
      c.modResults.manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools';
    }
    return c;
  });

/**
 * Release builds shrink and rename Java/Kotlin code (R8). expo-gl's 3D view is created by
 * reflection, so R8 removed its constructor and the app closed when the 3D trail opened
 * ("Didn't find a correct constructor"). Keep expo-gl's classes as they are.
 */
const GL_KEEP_RULES = `
# expo-gl: GLView is created by reflection (Context, AppContext) and EXGL uses JNI.
-keep class expo.modules.gl.** { *; }
`;
const withGlKeepRules = (config: ExpoConfig): ExpoConfig =>
  withDangerousMod(config, [
    'android',
    (c) => {
      const file = path.join(c.modRequest.platformProjectRoot, 'app', 'proguard-rules.pro');
      const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
      if (!current.includes('expo.modules.gl')) fs.writeFileSync(file, current + GL_KEEP_RULES);
      return Promise.resolve(c);
    },
  ]);

/**
 * Extends app.json. Firebase is switched on only when a google-services.json is available, either
 * as an EAS file environment variable (GOOGLE_SERVICES_JSON) or as a local file (gitignored), so
 * builds keep working before the Firebase project exists. See docs/setup-firebase.md.
 */
export default ({ config }: ConfigContext): ExpoConfig => {
  const fromEnv = process.env.GOOGLE_SERVICES_JSON;
  const local = './google-services.json';
  // Cloud builds get the file from the EAS variable. `eas update` on a PC does not, so updates use
  // the local copy (same file), which keeps the runtime fingerprint equal to the installed build.
  // TT_CLOUD_CONFIG=1 ignores the local file (only for checking a build without Firebase).
  const useLocal = process.env.TT_CLOUD_CONFIG !== '1' && fs.existsSync(local);
  const googleServices = fromEnv && fromEnv.length > 0 ? fromEnv : useLocal ? local : null;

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

  return withGlKeepRules(withNotificationColourFix({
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
  }));
};
