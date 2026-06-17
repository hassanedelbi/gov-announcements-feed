import { useEffect } from 'react'

const BASE_TITLE = 'GovAnnounce'

/** Sets the document title for the current route, suffixed with the site name. */
export function useDocumentTitle(title?: string): void {
  useEffect(() => {
    document.title = title ? `${title} | ${BASE_TITLE}` : BASE_TITLE
  }, [title])
}
