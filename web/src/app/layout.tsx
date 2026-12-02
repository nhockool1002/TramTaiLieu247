import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ToastProvider } from "@/components/providers/toast-provider";
import { LibraryProvider } from "@/lib/library-context";
import { AuthProvider } from "@/lib/auth-context";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PreviewModal } from "@/components/preview-modal";
import { AuthModal } from "@/components/auth-modal";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["500", "700"],
});

export const metadata: Metadata = {
  title: "TramTaiLieu247 — Trạm Dừng Tri Thức Không Ngủ",
  description:
    "Kho tài liệu số miễn phí 24/7: giáo trình, đề thi có đáp án, biểu mẫu hành chính, template Excel & Slide thuyết trình chất lượng cao.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="vi"
      className={`${inter.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body id="top" className="min-h-full bg-crisppaper font-sans text-slate-800 antialiased dark:bg-slateink dark:text-slate-100">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <AuthProvider>
            <LibraryProvider>
              <ToastProvider>
                <SiteHeader />
                {children}
                <SiteFooter />
                <PreviewModal />
                <AuthModal />
              </ToastProvider>
            </LibraryProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
