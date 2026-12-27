import { notFound } from 'next/navigation'
import { LandingClient } from '@/components/pages/Landing'
import { everydayVerbs, getDhatu, getSubhashitas, verbCounts, verseOfDay } from '@/lib/data'
import { metaFor } from '@/lib/seo'

export const revalidate = 86400
export const generateMetadata = ({ params }: { params?: Promise<{ lang?: string }> }) => metaFor('quick', params)

export default async function QuickPage() {
  const [gam, featured, counts, verses] = await Promise.all([
    getDhatu('01.1137'),
    everydayVerbs(),
    verbCounts(),
    getSubhashitas(),
  ])
  if (!gam) notFound()
  const verse = verseOfDay(verses)
  const tiles = featured.slice(0, 6).map((v) => ({
    root: v.display,
    meaning_en: v.meaning_en || '',
    artha_sa: v.artha_sa || '',
    slug: v.slug,
  }))

  return (
    <LandingClient
      gam={gam}
      tiles={tiles}
      total={counts.total}
      featuredCount={featured.length}
      verse={verse}
    />
  )
}
