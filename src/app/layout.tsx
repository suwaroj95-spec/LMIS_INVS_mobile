import type { Metadata, Viewport } from "next";
import "@/styles/globals.css";

const isGithubPages = process.env.GITHUB_PAGES === "true";
const repositoryName = process.env.GITHUB_REPOSITORY?.split("/")[1];
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? (isGithubPages && repositoryName ? `/${repositoryName}` : "");

export const metadata: Metadata = {
  title: "LMIS INVS Mobile",
  description: "Mobile-first LMIS INVS supply catalog and requisition lookup for RTAF users",
  manifest: `${basePath}/manifest.json`
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#071a3a"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
