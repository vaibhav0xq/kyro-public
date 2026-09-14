import { RootProvider } from 'fumadocs-ui/provider/next';
import './global.css';
import { Geist, Geist_Mono } from 'next/font/google';
import type { Metadata } from 'next';
import SearchDialog from '@/components/search';

const geistSans = Geist({
  subsets: ['latin'],
  variable: '--font-geist-sans',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://docs.thekyro.co'),
  title: {
    template: '%s | Kyro Developer Docs',
    default: 'Kyro Developer Docs',
  },
  description:
    'Documentation for the Kyro Counterparty Decision API. Allow / caution / block verdicts powered by wallet intelligence and reputation evidence.',
  icons: {
    icon: [
      { url: '/brand/kyro-icon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/brand/kyro-icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/brand/kyro-icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: [{ url: '/brand/kyro-icon-32.png', sizes: '32x32', type: 'image/png' }],
    apple: [{ url: '/brand/kyro-icon-192.png', sizes: '192x192', type: 'image/png' }],
  },
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="flex flex-col min-h-screen">
        <RootProvider
          theme={{ defaultTheme: 'light', enableSystem: false }}
          search={{ SearchDialog }}
        >
          {children}
        </RootProvider>
      </body>
    </html>
  );
}
