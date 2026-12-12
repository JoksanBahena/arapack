import "@/app/ui/global.css";
import { fontVariables } from "@/app/ui/fonts";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={fontVariables}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
