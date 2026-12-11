import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@dev.leejinw/ui/styles.css';
import '@dev.leejinw/ui/fonts.css';
import './globals.css';
import { QueryProvider } from './providers/query-provider';

export const metadata: Metadata = {
  title: 'Bus Timing',
};

/** @returns The shared document layout and application provider. */
const RootLayout = ({ children }: { children: ReactNode }) => (
  <html lang="ko">
    <body>
      <QueryProvider>{children}</QueryProvider>
    </body>
  </html>
);

export default RootLayout;
