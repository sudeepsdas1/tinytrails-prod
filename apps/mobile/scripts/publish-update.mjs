// Sends JavaScript-only changes to installed test builds, without a new APK. See docs/updates.md.
//   node scripts/publish-update.mjs "what changed"
import { spawnSync } from 'node:child_process';

const message = (process.argv[2] ?? '').replace(/[^\w .,'()-]+/g, ' ').trim();
if (!message) {
  console.error('Say what changed: node scripts/publish-update.mjs "fixed the quiz"');
  process.exit(1);
}

const result = spawnSync(
  `npx eas-cli@latest update --channel preview --environment preview --platform android --message "${message}"`,
  // Uses the local google-services.json (gitignored, never opened here): `eas update` does not hand
  // EAS file variables to the app config, and without the file the runtime fingerprint would not
  // match the installed build, so phones would never receive the update.
  { stdio: 'inherit', shell: true, env: { ...process.env } },
);
process.exit(result.status ?? 1);
