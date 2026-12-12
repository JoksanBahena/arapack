import { Inter, JetBrains_Mono, Montserrat } from "next/font/google";

// Guía de estilos Arapack: Inter para texto, Montserrat para títulos
// (geométrica y gruesa como el logotipo) y JetBrains Mono para cifras en tablas.
export const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-montserrat",
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-jetbrains",
});

export const fontVariables = `${inter.variable} ${montserrat.variable} ${jetbrainsMono.variable}`;
