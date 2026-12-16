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
  { stdio: 'inherit', shell: true, env: { ...process.env, TT_CLOUD_CONFIG: '1' } },
);
process.exit(result.status ?? 1);
