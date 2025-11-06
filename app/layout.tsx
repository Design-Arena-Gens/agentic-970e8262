import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "n8n Workflow Generator",
  description: "Generate n8n workflow JSON from natural language prompts",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
