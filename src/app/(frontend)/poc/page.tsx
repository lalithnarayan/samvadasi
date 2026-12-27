import { everydayVerbs } from '@/lib/data'
import { PocLandingClient } from '@/components/pages/PocLanding'

export const revalidate = 86400

export default async function PocPage() {
  const verbs = await everydayVerbs()
  const gam = verbs.find((v) => v.slug === '01.1137') || verbs[0] || null
  return <PocLandingClient gam={gam} />
}
