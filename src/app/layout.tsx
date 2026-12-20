import type { Metadata, Viewport } from "next";
import "@/styles/globals.css";
import { AuthProvider } from "@/lib/AuthContext";

export const metadata: Metadata = {
  title: "Farmora — AI Farming Platform",
  description: "AI-powered crop management, disease detection, weather and market prices for Indian farmers.",
  manifest: "/manifest.json",
  icons: {
    icon:  [
      { url: "/favicon.ico",          sizes: "32x32",  type: "image/x-icon" },
      { url: "/icons/icon-192.png",   sizes: "192x192",type: "image/png"    },
      { url: "/icons/icon-512.png",   sizes: "512x512",type: "image/png"    },
    ],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192" }],
  },
};

export const viewport: Viewport = {
  themeColor:    "#22c55e",
  width:         "device-width",
  initialScale:  1,
  maximumScale:  1,
};

// Prevent dark-mode flash on reload
const THEME_INIT = `(function(){try{
  var t=localStorage.getItem('farmora-theme');
  var p=window.matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';
  if((t||p)==='dark') document.documentElement.classList.add('dark');
}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
      </head>
      <body suppressHydrationWarning>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
