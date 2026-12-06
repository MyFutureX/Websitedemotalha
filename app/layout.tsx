import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/inter';
import '@fontsource-variable/nunito';
import '../src/style.css';
import '../src/daylight.css';

export const metadata: Metadata = {
  title: 'MyFutureDoc — MCAT Study Workspace',
};

export const viewport: Viewport = {
  themeColor: '#fbf6f1',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
