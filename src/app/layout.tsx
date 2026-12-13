import type { Metadata } from "next";
import { Archivo, Space_Grotesk } from "next/font/google";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ModeProvider } from "@/components/Providers";
import { LoadingScreen } from "@/components/LoadingScreen";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { portfolioData } from "@/data/portfolio";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const BASE_URL = "https://rrezon.dev";

const title = `${portfolioData.personal.name} | ${portfolioData.personal.role}`;
const description = portfolioData.personal.bio;

export const metadata: Metadata = {
  title,
  description,
  keywords: ["Rrezon", "Rrezon Curraj", portfolioData.personal.role, "AI Engineer", "AI automation", "Frontend Developer", "Next.js", "React", "TypeScript", "GSAP", "Interactive Web Design"],
  authors: [{ name: "Rrezon Curraj" }],
  creator: "Rrezon Curraj",
  metadataBase: new URL(BASE_URL),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: BASE_URL,
    title,
    description,
    siteName: "Rrezon Curraj Portfolio",
    images: [
      {
        url: `${BASE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [`${BASE_URL}/opengraph-image`],
  },
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Rrezon Curraj",
  url: "https://rrezon.dev",
  jobTitle: portfolioData.personal.role,
  email: portfolioData.personal.email,
  sameAs: [
    "https://github.com/RrezonCurraj",
    "https://www.linkedin.com/in/rrezon/",
  ],
  knowsAbout: ["React", "Next.js", "TypeScript", "Tailwind CSS", "GSAP", "Three.js", "Accessible Web Design", "Claude API", "Gemini API", "n8n"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("portfolio-theme");if(t!=="light"&&t!=="dark"){t="light"}var r=document.documentElement;r.dataset.theme=t;r.classList.toggle("dark",t==="dark");r.style.colorScheme=t}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
      </head>
      <body
        className={`${archivo.variable} ${spaceGrotesk.variable} relative bg-background text-foreground antialiased`}
      >
        <ModeProvider>
          <SmoothScroll>
            <LoadingScreen>{children}</LoadingScreen>
          </SmoothScroll>
        </ModeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
