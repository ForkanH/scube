import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Outfit, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/Toast";
import { ThemeProvider } from "@/components/ThemeProvider";

const sans = Plus_Jakarta_Sans({
    subsets: ["latin"],
    variable: "--font-sans",
});

const display = Outfit({
    subsets: ["latin"],
    variable: "--font-display",
});

const jetbrains = JetBrains_Mono({
    subsets: ["latin"],
    variable: "--font-mono",
});

export const metadata: Metadata = {
    title: "S CUBE Insiders | Development Management",
    description: "Enterprise Resource Planning for S CUBE Insiders",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className={`${sans.variable} ${display.variable} ${jetbrains.variable} font-sans antialiased`}>
                <ThemeProvider>
                    <ToastProvider>{children}</ToastProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
