import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/nunito';
import '@fontsource-variable/inter';
import '../src/style.css';

export const metadata: Metadata = {
  title: 'MyFutureDoc — MCAT Study Workspace',
};

export const viewport: Viewport = {
  themeColor: '#f9f8f3',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
