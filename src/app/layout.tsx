import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = "https://fitchat-landing.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "FitChat - All-in-One 피트니스 센터 관리 시스템",
    template: "%s | FitChat",
  },
  description:
    "회원관리, 자동결제, AI 운동일지, 스케줄 관리까지. 피트니스 센터 운영에 필요한 모든 것을 하나의 플랫폼에서.",
  alternates: {
    canonical: siteUrl,
    languages: { ko: `${siteUrl}/` },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    title: "FitChat - All-in-One 피트니스 센터 관리 시스템",
    description:
      "회원관리, 자동결제, AI 운동일지, 스케줄 관리까지. 센터 운영의 새로운 기준.",
    siteName: "FitChat",
    locale: "ko_KR",
    images: [
      {
        url: `${siteUrl}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "FitChat - 피트니스 센터 관리 시스템",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "FitChat - 피트니스 센터 관리의 새로운 기준",
    description:
      "회원관리, 자동결제, AI 운동일지까지 올인원 피트니스 센터 관리 시스템",
    images: [`${siteUrl}/og-image.png`],
  },
  keywords: [
    "피트니스",
    "센터관리",
    "회원관리",
    "PT관리",
    "운동일지",
    "자동결제",
    "피트니스 SaaS",
    "FitChat",
  ],
  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  verification: {
    google: "google3dd771c88c180a36",
    other: {
      "naver-site-verification": "f9773b7223a0ccc88c36237e083e03d1bb3c93b7",
    },
  },
  category: "technology",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
