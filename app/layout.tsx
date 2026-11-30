import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import '@matekit/react/styles.css'
import './app.css'

import { AppShell } from '@/components/AppShell'

export const metadata: Metadata = {
  title: { default: 'mk-mail', template: '%s · mk-mail' },
  description: 'The Jetpack Compose Reply sample, ported to the web with Next.js and @matekit/react.',
  appleWebApp: { capable: true, title: 'mk-mail', statusBarStyle: 'default' },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // matekit's PaneScaffold and NavigationSuite pad with env(safe-area-inset-*), which is only
  // non-zero with viewport-fit=cover (notch, home indicator).
  viewportFit: 'cover',
  colorScheme: 'light dark',
  // Android Chrome: the on-screen keyboard shrinks the layout viewport (and so 100dvh, the
  // PaneScaffold's height), so the chat composer stays above the keyboard instead of under it.
  // Safari ignores it and resizes the visual viewport only (see docs/device-checklist.md).
  interactiveWidget: 'resizes-content',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  )
}
