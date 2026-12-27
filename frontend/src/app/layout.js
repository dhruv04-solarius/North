import { Inter, Bodoni_Moda } from "next/font/google";
import "./globals.css";
import CommandPalette from "@/components/search/CommandPalette";
import NavProgress from "@/components/ui/NavProgress";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const bodoni = Bodoni_Moda({ subsets: ["latin"], variable: "--font-display", display: "swap" });

export const metadata = {
  title: "North — Your direction in video editing",
  description: "Learn, sell, buy, showcase your work — the all-in-one platform for video editors.",
};

// Runs before first paint so the saved theme never flashes.
const NO_FLASH_SCRIPT = `(function () {
  var mode = 'system';
  try { mode = localStorage.getItem('north-theme') || 'system'; } catch (e) {}
  var dark = mode === 'dark' || (mode !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  var root = document.documentElement;
  root.classList.toggle('dark', dark);
  root.dataset.mode = mode;
})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${bodoni.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: NO_FLASH_SCRIPT }} />
      </head>
      <body>
        <NavProgress />
        <ThemeProvider>
          <AuthProvider>{children}<CommandPalette /></AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
