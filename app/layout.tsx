import type { Metadata } from "next";
import { Jost } from "next/font/google";
import "./globals.css";

const jost = Jost({ subsets: ["latin"], display: "swap" });

const description =
  "AI Solutions Engineer in Minneapolis. GenAI and agentic automation, long bike rides, and loons.";

const themeScript =
  "try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}";

export const metadata: Metadata = {
  metadataBase: new URL("https://jackiesteele.dev"),
  title: "Jackie Steele",
  description,
  openGraph: { title: "Jackie Steele", description, url: "/", type: "website" },
  twitter: { card: "summary_large_image", title: "Jackie Steele", description },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={jost.className} data-theme="dark" suppressHydrationWarning>
      <body>
        {/* Applies a saved light/dark choice before the page paints, so it never flashes. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
      </body>
    </html>
  );
}
