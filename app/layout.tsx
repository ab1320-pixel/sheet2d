export const metadata = {
  title: 'Google Sheets Proxy',
  description: 'API to read Google Sheets with public/private API keys',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, sans-serif', lineHeight: 1.5, padding: 24 }}>
        {children}
      </body>
    </html>
  );
}
