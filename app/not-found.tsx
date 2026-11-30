import Link from 'next/link'
import { Button, Pane } from '@matekit/react'

export default function NotFound() {
  return (
    <Pane name="main" render={<main aria-labelledby="not-found-title" />} className="coming-soon">
      <h1 id="not-found-title" className="coming-soon-title">
        Page not found
      </h1>
      <Button variant="tonal" render={<Link href="/" />}>
        Back to Inbox
      </Button>
    </Pane>
  )
}
