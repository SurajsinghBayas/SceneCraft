import './globals.css'
import Image from 'next/image'
import Link from 'next/link'
import { Toaster } from 'sonner'
import type { Metadata, Viewport } from 'next'
import { AuthProvider } from '@/components/auth-provider'
import NavbarAuth from '@/components/navbar-auth'
import AuthWindowBridge from '@/components/auth-window-bridge'

export const metadata: Metadata = {
  title: 'SceneCraft — From idea to polished video',
  description: 'From idea to polished video in minutes. One cohesive flow designed for speed and clarity.',
  metadataBase: new URL('https://scenecraft.example'),
  openGraph: {
    title: 'SceneCraft — From idea to polished video',
    description: 'From idea to polished video in minutes. One cohesive flow designed for speed and clarity.',
    url: 'https://scenecraft.example',
    images: ['/og.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SceneCraft — From idea to polished video',
    description: 'From idea to polished video in minutes. One cohesive flow designed for speed and clarity.',
    images: ['/og.png'],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
  <html lang="en" className="dark" suppressHydrationWarning>
      <body>
        {/* Skip link for keyboard/screen reader users */}
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[100] bg-accent text-white px-3 py-2 rounded">
          Skip to content
        </a>
        {/* Force dark theme permanently and disable right-click context menu */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(() => { try { document.documentElement.classList.add('dark'); localStorage.setItem('theme','dark'); window.addEventListener('contextmenu', e => e.preventDefault()); } catch {} })();",
          }}
        />
    {/* Minimal preloader overlay (empty, theme-colored). Suppress hydration warnings to avoid class mismatches if hidden early. */}
    <div id="preloader" className="preloader" aria-hidden="true" suppressHydrationWarning />
        <script
          dangerouslySetInnerHTML={{
            __html:
      "(() => { const hide=()=>{ const el=document.getElementById('preloader'); if(!el) return; el.classList.add('preloader-hidden'); setTimeout(()=>{ el && el.remove && el.remove(); }, 320); }; window.addEventListener('load', hide, { once: true }); })();",
          }}
        />
        <AuthProvider>
            {/* Expose auth user for simple onClick guards without adding server/client conditionals */}
            <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: "window.firebaseAuthUser=null;" }} />
          <div className="min-h-screen flex flex-col">
            <header className="sticky top-2 md:top-4 z-50" role="banner">
              <div className="mx-auto max-w-7xl px-6">
                <div className="nav-float-3d">
                  <div className="h-16 px-4 md:px-6 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3 focus:outline-none focus:ring-2 focus:ring-accent rounded">
                      <Image src="/logo-mark.svg" alt="SceneCraft" width={32} height={32} priority className="h-8 w-8" />
                      <span className="font-semibold tracking-wide">SceneCraft</span>
                    </Link>
                    <nav className="hidden md:flex items-center gap-3 text-text-muted" role="navigation" aria-label="Primary">
                      <Link href="/#features" className="hover:text-text px-3 py-2">Features</Link>
                      <Link href="/#workflow" className="hover:text-text px-3 py-2">Workflow</Link>
                      <Link href="/#pricing" className="hover:text-text px-3 py-2">Pricing</Link>
                      <a
                        href="https://buymeacoffee.com/surajbayas"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline btn-sm bmc-shiny"
                        aria-label="Buy me a coffee"
                      >
                        Buy me a coffee
                      </a>
                      <NavbarAuth />
                      {/* Studio entry removed */}
                    </nav>
                  </div>
                </div>
              </div>
              {/* Mobile actions */}
              <div className="mx-auto max-w-7xl px-4 md:hidden mt-2">
                <div className="rounded-2xl bg-surface/60 backdrop-blur border border-surface-border p-2 flex items-center justify-between">
                  <div className="text-sm text-text-muted flex items-center gap-2">
                    <Link href="/" className="hover:text-text px-2 py-1 rounded">Home</Link>
                    <Link href="/#features" className="hover:text-text px-2 py-1 rounded">Features</Link>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href="https://buymeacoffee.com/surajbayas"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline btn-sm bmc-shiny"
                      aria-label="Buy me a coffee"
                    >
                      Coffee
                    </a>
                    <NavbarAuth />
                    {/* Studio entry removed */}
                  </div>
                </div>
              </div>
            </header>
            <main id="main" className="flex-1">{children}</main>
            <footer className="border-t border-surface-border py-8 text-text-muted">
              <div className="mx-auto max-w-7xl px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-sm text-center sm:text-left">
                  © {new Date().getFullYear()} SceneCraft. Made with love & coffee.
                </div>
                <a
                  href={(process.env.NEXT_PUBLIC_BMC_URL || 'https://buymeacoffee.com/surajbayas') as string}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm bmc-shiny"
                  aria-label="Buy me a coffee"
                >
                  Buy me a coffee
                </a>
              </div>
            </footer>
          </div>
          <Toaster richColors position="top-right" />
          <AuthWindowBridge />
          </AuthProvider>
      </body>
    </html>
  )
}
