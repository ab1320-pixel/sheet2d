export default function HomePage() {
  const publicApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  return (
    <main>
      <h1>Google Sheets Proxy</h1>
      <p>This project exposes a simple read-only API for Google Sheets.</p>
      <ul>
        <li>
          Server env var expected: <code>GOOGLE_SHEETS_API_KEY</code>
        </li>
        <li>
          Optional public env var: <code>NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code>
        </li>
      </ul>
      {publicApiKey ? (
        <p style={{ color: 'green' }}>
          NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is configured. (Value is not shown for security in real apps.)
        </p>
      ) : (
        <p style={{ color: 'gray' }}>
          NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is not set. See README for setup instructions.
        </p>
      )}
    </main>
  );
}
