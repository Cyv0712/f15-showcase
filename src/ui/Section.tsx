import type { ReactNode } from 'react'
import type { SectionId } from '../data/sections'

/**
 * One full-screen section. The page snaps from one to the next, and the 3D scene behind it
 * rests on that section's shot. A section with more content than fits just grows taller.
 */
export function Screen({
  id,
  label,
  className = '',
  children,
}: {
  id: SectionId
  label: string
  className?: string
  children: ReactNode
}) {
  return (
    <section id={id} data-section={id} aria-label={label} className={`relative flex min-h-svh flex-col ${className}`}>
      {children}
    </section>
  )
}

export function Kicker({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`hud-text text-[11px] text-hud sm:text-xs ${className}`}>{children}</p>
}
