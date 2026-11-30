import "bootstrap/dist/css/bootstrap.min.css";
import "./bootstrapOverrides.css";
import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Container } from "@/components/bootstrap";
import EaNavbar from "@/components/navBar/eaNavbar";
import { ReduxProvider } from "@/redux/provider";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Bowl Tmnts DB",
  description: "Bowling Tournaments Database",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={inter.className}>
        <Providers>
          <ReduxProvider>
            <EaNavbar />
            <main data-testid="main">
              <Container fluid className="py-3">
                {children}
              </Container>
            </main>
          </ReduxProvider>
        </Providers>
      </body>
    </html>
  );
}
