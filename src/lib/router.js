import { useSyncExternalStore } from 'react'

/** Routes: '/', '/templates', '/resumes', '/new' (wizard), '/editor'. */
export function navigate(path) {
  if (path !== window.location.pathname) window.history.pushState({}, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
  window.scrollTo(0, 0)
}

const subscribe = (onChange) => {
  window.addEventListener('popstate', onChange)
  return () => window.removeEventListener('popstate', onChange)
}

export const usePath = () => useSyncExternalStore(subscribe, () => window.location.pathname)
