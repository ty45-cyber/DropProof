import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "DropProof | Verifiable Collectible Drops",
    template: "%s | DropProof",
  },
  description:
    "Discover verifiable collectible drops powered by MagicBlock VRF, Solana, and Metaplex Core.",
  applicationName: "DropProof",
  keywords: [
    "DropProof",
    "Solana",
    "MagicBlock",
    "VRF",
    "Metaplex Core",
    "verifiable collectibles",
  ],
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "DropProof",
    description: "Every drop. Every outcome. Verifiable on Solana.",
    siteName: "DropProof",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#10151f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
