import { StoryLanding, type StoryVerbs } from '@/components/pages/StoryLanding'
import { JsonLd } from '@/components/samvada/JsonLd'
import { STORY_SLUGS } from '@/components/story/storyData'
import { getDhatu } from '@/lib/data'
import { langOf, metaFor, websiteLd } from '@/lib/seo'

export const revalidate = 86400
export const generateMetadata = ({ params }: { params?: Promise<{ lang?: string }> }) => metaFor('home', params)

export default async function Home({ params }: { params?: Promise<{ lang?: string }> }) {
  const lang = langOf((await params)?.lang)
  const [khad, pat, stha, pracch, upavish, has, da, grah, vad, drish, kship] = await Promise.all([
    getDhatu(STORY_SLUGS.khad),
    getDhatu(STORY_SLUGS.pat),
    getDhatu(STORY_SLUGS.stha),
    getDhatu(STORY_SLUGS.pracch),
    getDhatu(STORY_SLUGS.upavish),
    getDhatu(STORY_SLUGS.has),
    getDhatu(STORY_SLUGS.da),
    getDhatu(STORY_SLUGS.grah),
    getDhatu(STORY_SLUGS.vad),
    getDhatu(STORY_SLUGS.drish),
    getDhatu(STORY_SLUGS.kship),
  ])
  const verbs: StoryVerbs = { khad, pat, stha, pracch, upavish, has, da, grah, vad, drish, kship }

  return (
    <>
      <JsonLd data={websiteLd(lang)} />
      <StoryLanding verbs={verbs} />
    </>
  )
}
