import React from 'react'
import { Shell, baseMetadata, baseViewport } from '@/components/samvada/Shell'
import { NotFoundView } from '@/components/samvada/NotFound'
import { SC_OF, LOCALES } from '@/lib/seo'

export const metadata = baseMetadata
export const viewport = baseViewport
// No `dynamicParams = false` here: pages inherit it, and every verb not built ahead would 404.
// Unknown languages render NotFoundView directly inside Shell below.
export function generateStaticParams() { return LOCALES.map((lang) => ({ lang })) }

/** Telugu, Kannada and Tamil copies of every page, rendered on the server so search engines see them. */
export default async function LocLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const sc = SC_OF[lang as keyof typeof SC_OF]
  if (!sc) {
    return (
      <Shell>
        <NotFoundView />
      </Shell>
    )
  }
  return <Shell sc={sc}>{children}</Shell>
}
