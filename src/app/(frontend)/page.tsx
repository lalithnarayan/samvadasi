import { StoryLanding, type StoryVerbs } from '@/components/pages/StoryLanding'
import { JsonLd } from '@/components/samvada/JsonLd'
import { STORY_SLUGS } from '@/components/story/storyData'
import fallbackDhatus from '@/components/story/storyDhatusFallback.json'
import { getDhatu } from '@/lib/data'
import type { DhatuLite } from '@/lib/grammar'
import { langOf, metaFor, websiteLd } from '@/lib/seo'

export const revalidate = 86400
export const generateMetadata = ({ params }: { params?: Promise<{ lang?: string }> }) => metaFor('home', params)

export default async function Home({ params }: { params?: Promise<{ lang?: string }> }) {
  const lang = langOf((await params)?.lang)
  const fallback = fallbackDhatus as unknown as Record<string, DhatuLite>
  const safeDhatu = (slug: string) => getDhatu(slug).catch(() => fallback[slug] ?? null).then((d) => d ?? fallback[slug] ?? null)
  const [khad, pat, stha, pracch, upavish, has, da, grah, vad, drish, kship] = await Promise.all([
    safeDhatu(STORY_SLUGS.khad),
    safeDhatu(STORY_SLUGS.pat),
    safeDhatu(STORY_SLUGS.stha),
    safeDhatu(STORY_SLUGS.pracch),
    safeDhatu(STORY_SLUGS.upavish),
    safeDhatu(STORY_SLUGS.has),
    safeDhatu(STORY_SLUGS.da),
    safeDhatu(STORY_SLUGS.grah),
    safeDhatu(STORY_SLUGS.vad),
    safeDhatu(STORY_SLUGS.drish),
    safeDhatu(STORY_SLUGS.kship),
  ])
  const verbs: StoryVerbs = { khad, pat, stha, pracch, upavish, has, da, grah, vad, drish, kship }

  return (
    <>
      <JsonLd data={websiteLd(lang)} />
      <StoryLanding verbs={verbs} />
    </>
  )
}
