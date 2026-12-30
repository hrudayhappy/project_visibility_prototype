import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/figtree/wght.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'Marks platform: a guided prototype',
  description: 'Every student sees their own marks and where they stand. Nobody sees anyone else’s. A two-minute guided prototype for IIM Lucknow.',
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: '#f3f3f3', width: 'device-width', initialScale: 1 };

export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
