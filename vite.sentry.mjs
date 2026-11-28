import { sentryVitePlugin } from '@sentry/vite-plugin';
import { readFileSync } from 'node:fs';

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

// Must match @sentry/electron's default main-process release name
// (`${app.name}@${app.getVersion()}`) and the release created in release.yml.
export const SENTRY_RELEASE = `ROMie@${version}`;

/**
 * Injects Debug IDs into the bundles and uploads their source maps to Sentry.
 *
 * Only active when SENTRY_AUTH_TOKEN is set, which release.yml does for stable
 * release builds. Uploading has to happen in the build itself: the Debug IDs
 * must be in the exact files that get packaged and shipped.
 *
 * Add it as the last plugin in each Vite config.
 */
export function sentryPlugins() {
  if (!process.env.SENTRY_AUTH_TOKEN) return [];

  return [
    sentryVitePlugin({
      org: process.env.SENTRY_ORG,
      project: process.env.SENTRY_PROJECT,
      authToken: process.env.SENTRY_AUTH_TOKEN,
      release: {
        name: SENTRY_RELEASE,
        // Every build matrix job uploads into the same release; the release
        // job in release.yml finalizes it once all builds are done.
        finalize: false,
      },
      telemetry: false,
      // Don't block a release on Sentry being unavailable, but surface the
      // failure as a GitHub Actions warning instead of burying it in the log.
      errorHandler: (error) => {
        console.warn(`::warning title=Sentry source map upload failed::${error.message}`);
      },
    }),
  ];
}
