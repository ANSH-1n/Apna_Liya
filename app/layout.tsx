
import './globals.css';
import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import { GoogleTagManager } from '@next/third-parties/google';
import Script from 'next/script';
import { ThemeProvider } from '../context/ThemeContext';
import OpenAIAdsTracking from '../components/OpenAIAdsTracking';
import Navbar from '../components/Navbar';
import { ToastContainer } from 'react-toastify';
import { CANONICAL_ORIGIN } from '@/lib/canonical';
import 'react-toastify/dist/ReactToastify.css';

const siteUrl = 'https://www.snipercoders.in/';
const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${siteUrl}#organization`,
      name: 'SniperCoders',
      url: siteUrl,
      email: 'snipercoders25@gmail.com',
      telephone: '+91 70063 77796',
      description:
        'SniperCoders is a digital growth and technology agency providing website development, software and application development, social media marketing, video editing, AI-powered content solutions, paid advertising, SEO and Google Business Profile optimization.',
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}images/logo_sniper.ico`,
      },
      sameAs: [
        'https://www.instagram.com/snipercoders',
        'https://www.facebook.com/people/SniperCoders/61575285866173/',
        'https://www.youtube.com/@snipercoders',
      ],
      mainEntityOfPage: { '@id': `${siteUrl}#website` },
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}#website`,
      name: 'SniperCoders',
      url: siteUrl,
      publisher: { '@id': `${siteUrl}#organization` },
    },
  ],
};

const structuredDataJson = JSON.stringify(structuredData).replace(/</g, '\\u003c');

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
});

export const metadata: Metadata = {
  metadataBase: new URL(CANONICAL_ORIGIN),

  title: {
    default: 'SniperCoders - Creative Growth Agency for Modern Brands',
    template: '%s | SniperCoders',
  },

  description:
    'SniperCoders helps businesses grow with social media marketing, professional video editing, website design and development, AI-powered videos, SEO, Google Business Profile optimization, Meta Ads, Google Ads, and website management.',

  other: {
    'google-adsense-account': 'ca-pub-3149354088075131',
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },

  keywords: [
    'SniperCoders',
    'social media marketing agency',
    'video editing agency',
    'website development company',
    'AI video production',
    'Google Business Profile optimization',
    'Meta Ads management',
    'Google Ads management',
    'SEO services',
    'website management',
    'digital marketing agency',
    'Bangalore digital agency',
  ],

  openGraph: {
    type: 'website',
    title: 'SniperCoders - Creative Growth Agency',
    description:
      'Grow your business with social media marketing, video editing, website development, AI-powered content, and digital marketing solutions.',
    siteName: 'SniperCoders',
    images: [
      {
        url: 'https://www.snipercoders.in/images/snipercoders-og-image.webp',
        width: 1200,
        height: 630,
        alt: 'SniperCoders — Creative Growth. Powerful Technology.',
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',
    title: 'SniperCoders - Creative Growth Agency',
    description:
      'Social media marketing, video editing, website development, AI videos, and digital growth solutions for businesses.',
    images: [
      {
        url: 'https://www.snipercoders.in/images/snipercoders-og-image.webp',
        alt: 'SniperCoders — Creative Growth. Powerful Technology.',
      },
    ],
  },

  icons: {
    icon: [{ url: '/images/logo_sniper.ico', type: 'image/x-icon' }],
    shortcut: '/images/logo_sniper.ico',
    apple: '/images/logo_sniper.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const whatsappNumber = '917006377796';

  const whatsappMessage = encodeURIComponent(
    'Hello SniperCoders! I want to discuss social media marketing, video editing, website development, AI videos, and digital marketing for my business.'
  );

  return (
    <html lang="en">
      <head>
        <script
          id="snipercoders-structured-data"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: structuredDataJson }}
        />
        <Script
          id="google-adsense-account"
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3149354088075131"
          crossOrigin="anonymous"
          strategy="beforeInteractive"
        />
        <Script
          id="openai-ads-pixel"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `!function(w,d,s,u){if(w.oaiq)return;var q=function(){q.q.push(arguments)};q.q=[];w.oaiq=q;var j=d.createElement(s);j.async=1;j.src=u;var f=d.getElementsByTagName(s)[0];f.parentNode.insertBefore(j,f)}(window,document,"script","https://bzrcdn.openai.com/sdk/oaiq.min.js");oaiq("init",{pixelId:"QkqER4t1kScwa1x6gKFncZ",debug:true});`,
          }}
        />
        <link
          rel="icon"
          href="/images/logo_sniper.ico"
          type="image/x-icon"
        />
        <link
          rel="shortcut icon"
          href="/images/logo_sniper.ico"
          type="image/x-icon"
        />
      </head>

      <body className={`${poppins.className} transition-all duration-300`}>
        <ThemeProvider>
          <OpenAIAdsTracking />
          <a href="#main-content" className="sr-only z-[10000] rounded bg-cyan-300 px-4 py-3 font-semibold text-slate-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
          <Navbar />

          <main id="main-content" className="pt-20">{children}</main>

          <a
            href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with SniperCoders on WhatsApp"
            style={{
              position: 'fixed',
              bottom: '28px',
              right: '28px',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              backgroundColor: '#25D366',
              boxShadow: '0 4px 20px rgba(37, 211, 102, 0.5)',
              cursor: 'pointer',
              textDecoration: 'none',
              animation: 'whatsapp-pulse 2.5s ease-in-out infinite',
            }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 48 48"
              width="32"
              height="32"
              fill="white"
              aria-hidden="true"
            >
              <path d="M24 4C12.954 4 4 12.954 4 24c0 3.552.924 6.889 2.538 9.788L4 44l10.478-2.495A19.9 19.9 0 0 0 24 44c11.046 0 20-8.954 20-20S35.046 4 24 4zm0 36c-3.12 0-6.04-.832-8.56-2.284l-.612-.364-6.212 1.48 1.508-6.04-.4-.636A15.94 15.94 0 0 1 8 24c0-8.822 7.178-16 16-16s16 7.178 16 16-7.178 16-16 16zm8.406-11.846c-.46-.23-2.718-1.34-3.138-1.494-.42-.152-.726-.228-1.032.23-.306.458-1.184 1.494-1.452 1.8-.268.306-.536.344-.996.114-.46-.23-1.942-.716-3.7-2.284-1.368-1.22-2.292-2.726-2.56-3.186-.268-.46-.028-.708.2-.936.206-.204.46-.536.69-.804.23-.268.306-.46.46-.766.152-.306.076-.574-.038-.804-.114-.23-1.032-2.488-1.414-3.408-.372-.894-.75-.772-1.032-.786l-.88-.016c-.306 0-.804.114-1.224.574-.42.46-1.608 1.572-1.608 3.832s1.646 4.446 1.876 4.752c.23.306 3.24 4.946 7.848 6.938 1.096.474 1.952.756 2.618.968 1.1.35 2.102.3 2.894.182.882-.132 2.718-1.112 3.102-2.186.384-1.074.384-1.994.268-2.186-.114-.19-.42-.306-.88-.536z" />
            </svg>
          </a>

          <style>{`
            @keyframes whatsapp-pulse {
              0% {
                box-shadow: 0 0 0 0 rgba(37, 211, 102, 0.6);
              }
              50% {
                box-shadow: 0 0 0 14px rgba(37, 211, 102, 0);
              }
              100% {
                box-shadow: 0 0 0 0 rgba(37, 211, 102, 0);
              }
            }
          `}</style>

          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="colored"
          />
        </ThemeProvider>

        <GoogleTagManager gtmId="GTM-TQHG3HB2" />
      </body>
    </html>
  );
}
