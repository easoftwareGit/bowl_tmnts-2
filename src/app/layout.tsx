import "bootstrap/dist/css/bootstrap.min.css";
import "./bootstrapOverrides.css";
import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Container } from "@/components/bootstrap";
import EaNavbar from "@/components/navBar/eaNavbar";
import { ReduxProvider } from "@/redux/provider";
import { auth } from "@/auth";
import { siteTitle, titleTemplate } from "@/lib/pageTitle";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    // pages that set no title of their own
    default: siteTitle,
    // a page's own title replaces %s, e.g. "Bowl Tmnts DB | Pots"
    template: titleTemplate,
  },
  description: "Bowling Tournaments Database",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Read the session on the server and hand it to SessionProvider, so the
  // navbar knows the user on the very first render (no loading placeholder
  // on a full page load). Reading the auth cookie makes every route dynamic.
  const session = await auth();

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={inter.className}>
        <Providers session={session}>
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
