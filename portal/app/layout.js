import "./globals.css";
import "../shared/widgets.css";
import { getSession } from "@/lib/server.js";

export const metadata = { title: "Java Quest Portal", description: "Learn Java by building real things" };

export default async function RootLayout({ children }) {
  const s = await getSession();
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet" />
      </head>
      <body className={s ? `theme-${s.role}` : "theme-guest"}>{children}</body>
    </html>
  );
}
