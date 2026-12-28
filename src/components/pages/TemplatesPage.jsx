import { useEffect, useState } from 'react'
import { Nav, Page } from '../landing/Chrome'
import { TemplateSection } from '../landing/TemplateSection'

export function TemplatesPage() {
  const [search, setSearch] = useState(window.location.search)
  // usePath only reports the pathname, so footer links between categories need this
  useEffect(() => {
    const onChange = () => setSearch(window.location.search)
    window.addEventListener('popstate', onChange)
    return () => window.removeEventListener('popstate', onChange)
  }, [])

  return (
    <Page>
      {(openImport) => (
        <div className="wrap page">
          <Nav onImport={openImport} />
          <TemplateSection key={search} initial={new URLSearchParams(search).get('cat') || 'all'} heading="h1" />
        </div>
      )}
    </Page>
  )
}
