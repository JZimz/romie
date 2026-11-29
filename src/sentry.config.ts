export const SENTRY_DSN =
  'https://fc0b9d6fbe7a083656e37330fa41d02d@o4509907309035520.ingest.us.sentry.io/4509907312574464';
export const SENTRY_SAMPLE_RATE = 1.0;

/** Settings table key for the crash reporting opt-out. Stored as 'true' / 'false'. */
export const CRASH_REPORTING_SETTING_KEY = 'crashReporting';

/** Command-line switch the main process passes to renderers via additionalArguments. */
export const CRASH_REPORTING_ARG = '--romie-crash-reporting';

/** Reads the choice the main process passed to a renderer process. */
export function crashReportingEnabledFromArgv(argv: string[]): boolean {
  return argv.includes(`${CRASH_REPORTING_ARG}=on`);
}
