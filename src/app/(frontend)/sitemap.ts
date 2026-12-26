import type { MetadataRoute } from 'next'
import { allSlugs, getNouns, getPacks, getSubhashitas } from '@/lib/data'
import { LEARN_TOPICS } from '@/lib/learnTopics'
import { LOCALES, SITE, sitemapAlternates } from '@/lib/seo'

export const revalidate = 86400

/**
 * Every page in English and in its /te, /kn, /ta copies, each listing the others as hreflang
 * alternates — about 12,000 URLs, inside the 50,000 a sitemap may hold.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()
  const fixed = ['', '/quick', '/learn', '/today', '/path', '/script', '/phrases', '/verbs', '/nouns', '/words', '/build', '/packs', '/greetings', '/subhashitas', '/sutras', '/practice', '/support']
  const [{ featured }, nouns, packs, subh] = await Promise.all([allSlugs(), getNouns(), getPacks(), getSubhashitas()])
  type F = MetadataRoute.Sitemap[number]['changeFrequency']
  const pages: [string, F, number][] = [
    ...fixed.map((p): [string, F, number] => [p, 'weekly', p === '' ? 1 : 0.8]),
    ...LEARN_TOPICS.map((t): [string, F, number] => [`/learn/${t.id}`, 'monthly', t.hasLesson ? 0.75 : 0.6]),
    ...Array.from({ length: 30 }, (_, i): [string, F, number] => [`/path/${i + 1}`, 'monthly', 0.6]),
    ...subh.map((x): [string, F, number] => [`/subhashita/${x.slug}`, 'monthly', 0.7]),
    ...packs.map((k): [string, F, number] => [`/packs/${k.slug}`, 'monthly', 0.7]),
    ...nouns.map((n): [string, F, number] => [`/noun/${n.slug}`, 'monthly', 0.6]),
    ...[...featured].map((s): [string, F, number] => [`/verb/${s}`, 'monthly', 0.7]),
  ]
  return pages.flatMap(([path, changeFrequency, priority]) => {
    const alternates = sitemapAlternates(path)
    return [SITE + (path || '/'), ...LOCALES.map((l) => `${SITE}/${l}${path}`)].map((url, i) => ({ url, lastModified: now, changeFrequency, priority: i === 0 ? priority : Math.round(priority * 90) / 100, alternates }))
  })
}
