import { UrlForm } from '@/components/url-form';
import { env } from '@/lib/env';

export default function HomePage() {
  const sheetsConfigured = Boolean(env.GOOGLE_SHEETS_API_KEY);
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section className="card p-6">
        <h2 className="mb-4 text-lg font-semibold">Submit a URL</h2>
        <p className="mb-4 text-sm text-gray-600 dark:text-gray-300">
          Placeholder form. Enter a URL to process. This is a stub – wire it up to your logic later.
        </p>
        <UrlForm />
      </section>

      <section id="dashboard" className="card p-6">
        <h2 className="mb-4 text-lg font-semibold">Dashboard</h2>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          This is a placeholder for your dashboard. Populate it with charts, tables, or summaries.
        </p>
        <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
          Google Sheets API key: {sheetsConfigured ? 'configured' : 'not set'}
        </p>
      </section>
    </div>
  );
}
