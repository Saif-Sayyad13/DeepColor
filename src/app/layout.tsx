import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono, Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/providers';

const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
  display: 'swap',
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://deepcolor.app'),
  title: 'DeepColor | CNN-Based Skin Tone Detection & Color Recommendation',
  description: 'AI-powered skin tone analysis with personalized color palette recommendations. Built on IEEE-published research. 100% private, runs locally in your browser.',
  keywords: ['skin tone detection', 'color recommendation', 'AI', 'CNN', 'personalized palette', 'fashion', 'beauty', 'color theory'],
  authors: [{ name: 'Sakshi Nikam, Laxmi Aher, Saif Sayyad' }],
  creator: 'DeepColor Team',
  publisher: 'G.H. Raisoni College of Engineering & Management',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://deepcolor.app',
    title: 'DeepColor | AI Skin Tone Detection & Color Palette',
    description: 'Upload a photo and get personalized color recommendations based on your skin tone. Powered by CNN-based AI research.',
    siteName: 'DeepColor',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'DeepColor - AI Skin Tone Detection',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DeepColor | AI Skin Tone Detection',
    description: 'Get personalized color recommendations based on your skin tone.',
    images: ['/og-image.png'],
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAFAFA' },
    { media: '(prefers-color-scheme: dark)', color: '#09090B' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-canvas text-fg antialiased font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}