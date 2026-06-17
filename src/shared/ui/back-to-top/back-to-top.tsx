import { useEffect, useState } from 'react'
import { ArrowUpIcon } from '@/shared/ui/icon'

// How far the page must be scrolled before the control fades in.
const SHOW_AFTER_PX = 400

export function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(globalThis.scrollY > SHOW_AFTER_PX)
    onScroll() // sync with the position on mount (e.g. a restored scroll)
    globalThis.addEventListener('scroll', onScroll, { passive: true })
    return () => globalThis.removeEventListener('scroll', onScroll)
  }, [])

  const scrollToTop = () => {
    // Honour reduced motion; optional chaining keeps it safe where matchMedia
    // is unavailable (jsdom).
    const prefersReduced =
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ??
      false
    globalThis.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    })
  }

  return (
    <button
      type="button"
      className="back-to-top"
      // Hidden from pointer, tab order, and the a11y tree until it is shown.
      data-visible={visible}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      aria-label="Back to top"
      onClick={scrollToTop}
    >
      <ArrowUpIcon />
    </button>
  )
}
