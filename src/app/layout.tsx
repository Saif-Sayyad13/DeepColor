import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Providers } from './providers';
import './globals.css';

const geistSans = Geist({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadataBase = new URL('https://deepcolor.app');

export const metadata: Metadata = {
  title: {
    default: 'DeepColor — AI Fashion Stylist & Wardrobe Color Matching',
    template: '%s | DeepColor',
  },
  description: 'Upload a selfie to get your exact skin tone analysis (depth, undertone, contrast). Build your digital wardrobe, match garments, and generate occasion-perfect outfits. 100% private, runs locally in your browser.',
  keywords: ['skin tone analysis', 'color analysis', 'fashion stylist', 'wardrobe app', 'outfit generator', 'color matching', 'personal color analysis', 'AI fashion'],
  authors: [{ name: 'DeepColor Team' }],
  creator: 'DeepColor Team',
  publisher: 'DeepColor',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://deepcolor.app',
    siteName: 'DeepColor',
    title: 'DeepColor — AI Fashion Stylist & Wardrobe Color Matching',
    description: 'Upload a selfie to get your exact skin tone analysis. Build your digital wardrobe and generate occasion-perfect outfits. 100% private, zero backend.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'DeepColor AI Fashion Stylist',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DeepColor — AI Fashion Stylist',
    description: 'Upload a selfie to get your exact skin tone analysis. Build your digital wardrobe and generate occasion-perfect outfits. 100% private, zero backend.',
    images: ['/og-image.png'],
  },
  icons: {
    icon: '/icon-192.png',
    shortcut: '/icon-192.png',
    apple: '/icon-192.png',
  },
  manifest: '/site.webmanifest',
  verification: {
    google: 'google-site-verification-code',
  },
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
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-canvas text-fg antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}