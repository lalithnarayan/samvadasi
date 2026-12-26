'use client'
import { toScript } from '@/lib/grammar'
import { cn } from '@/lib/utils'
import { useSamvada } from './state'

/** संवद.सि — "you converse" — in the selected lipi. The सि doubles as the .si of samvada.si. */
export function Wordmark({ className, tone = 'light' }: { className?: string; tone?: 'dark' | 'light' }) {
  const { sc } = useSamvada()
  const font = sc === 'deva' ? 'var(--font-display-sk)' : `var(--font-sk-${sc})`
  return (
    <span className={cn(tone === 'light' ? 'text-[#FFFAEA]' : 'text-[#1D1C19]', className)} style={{ fontFamily: font }} lang="sa">
      {toScript('संवद', sc)}
      <span className={tone === 'light' ? 'text-[#F07A57]' : 'text-[#C8381B]'}>.{toScript('सि', sc)}</span>
      <span className="sr-only"> Samvadasi</span>
    </span>
  )
}
