import { Pane, VisuallyHidden } from '@matekit/react'

/** Reply's EmptyComingSoon, for the destinations the sample does not build. */
export function ComingSoon({ title }: { title: string }) {
  return (
    <Pane name="main" render={<main aria-labelledby="coming-soon-title" />} className="coming-soon">
      <VisuallyHidden render={<h1 id="coming-soon-title" />}>{title}</VisuallyHidden>
      <p className="coming-soon-title">Coming soon</p>
      <p className="coming-soon-text">
        This section is not built yet. The inbox is where the adaptive layout lives.
      </p>
    </Pane>
  )
}
