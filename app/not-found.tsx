import Link from 'next/link'
import { Button, Pane, Text } from '@matekit/react'

export default function NotFound() {
  return (
    <Pane name="main" render={<main aria-labelledby="not-found-title" />} className="coming-soon">
      <Text variant="title-large" level={1} id="not-found-title" className="coming-soon-title">
        Page not found
      </Text>
      <Button variant="tonal" render={<Link href="/" />}>
        Back to Inbox
      </Button>
    </Pane>
  )
}
