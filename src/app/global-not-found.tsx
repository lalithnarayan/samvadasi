import { Shell, baseMetadata, baseViewport } from '@/components/samvada/Shell'
import { NotFoundView } from '@/components/samvada/NotFound'

export const metadata = baseMetadata
export const viewport = baseViewport

export default function GlobalNotFound() {
  return (
    <Shell>
      <NotFoundView />
    </Shell>
  )
}
