'use client'
import Link from 'next/link'
import { useState } from 'react'
import { useSamvada } from '@/components/samvada/state'
import { cn } from '@/lib/utils'
import { STORY_COPY } from './storyI18n'

/** Below-the-story Learn CTA, interactive Practise question, and two starter FAQs. */
export function StoryBelowSection() {
  const { base, query, lang } = useSamvada()
  const copy = STORY_COPY[lang]
  const [quizChoice, setQuizChoice] = useState<'-āmi' | '-asi' | '-ati' | null>(null)

  return (
    <section className="relative z-10 border-t border-white/15 bg-[#023459] py-16 text-[#F7F5F0] sm:py-24">
      <div className="mx-auto grid max-w-[1120px] gap-8 px-4 sm:grid-cols-2 sm:px-8">
        <div className="flex flex-col justify-between rounded-[8px] border border-white/20 bg-[#015186]/70 p-6 sm:p-8">
          <div>
            <p
              className={cn(
                'text-xs font-semibold text-[#FF9E80]',
                lang === 'en' ? 'font-mono tracking-[0.16em] uppercase' : 'font-sans tracking-normal',
              )}
            >
              {copy.learnEyebrow}
            </p>
            <h2 className={cn('serif-disp mt-2 text-[#FFFAEA]', lang === 'en' ? 'text-3xl leading-tight sm:text-4xl' : 'text-2xl leading-snug sm:text-3xl')}>
              {copy.learnTitle}
            </h2>
            <p className={cn('mt-3 leading-relaxed text-white/85', lang === 'en' ? 'text-base' : 'text-sm sm:text-base')}>
              {copy.learnBody}
            </p>
          </div>
          <div className="mt-6">
            <Link
              href={`${base}/path${query}`}
              className={cn(
                'inline-flex min-h-11 items-center rounded-[4px] bg-[#F2F1ED] px-5 text-xs font-semibold text-[#1D1C19] no-underline transition-colors hover:bg-[#F07A57] hover:text-[#0B0A09]',
                lang === 'en' ? 'font-mono tracking-[0.12em] uppercase' : 'font-sans tracking-normal',
              )}
            >
              {copy.learnCta}
            </Link>
          </div>
        </div>

        <div className="rounded-[8px] border border-white/20 bg-[#015186]/70 p-6 sm:p-8">
          <p
            className={cn(
              'text-xs font-semibold text-[#E5C98E]',
              lang === 'en' ? 'font-mono tracking-[0.16em] uppercase' : 'font-sans tracking-normal',
            )}
          >
            {copy.practiseEyebrow}
          </p>
          <h2 className="serif-disp mt-2 text-3xl leading-tight text-[#FFFAEA] sm:text-4xl">
            tvaṃ khād<span className="text-[#FF9E80]">{quizChoice || '___'}</span>
          </h2>
          <p className="mt-2 text-sm text-white/90">{copy.practisePrompt}</p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {(['-āmi', '-asi', '-ati'] as const).map((opt) => {
              const picked = quizChoice === opt
              const correct = opt === '-asi'
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setQuizChoice(opt)}
                  aria-pressed={picked}
                  className={cn(
                    'min-h-10 rounded-[4px] border px-4 font-mono text-sm font-semibold transition-colors',
                    !picked && 'border-white/30 bg-black/20 text-white hover:border-white',
                    picked && correct && 'border-[#6BE0A0] bg-[#6BE0A0] text-[#0B0A09]',
                    picked && !correct && 'border-[#FF8E7A] bg-[#FF8E7A] text-[#0B0A09]',
                  )}
                >
                  {opt}
                </button>
              )
            })}
          </div>
          {quizChoice && (
            <p className="mt-4 text-sm font-medium" aria-live="polite">
              {quizChoice === '-asi' ? (
                <span className="text-[#6BE0A0]">{copy.practiseCorrect}</span>
              ) : (
                <span className="text-[#FF8E7A]">
                  {quizChoice === '-āmi' ? copy.practiseWrongI : copy.practiseWrongHe}
                </span>
              )}
            </p>
          )}
        </div>
      </div>

      <div className="mx-auto mt-12 grid max-w-[1120px] gap-6 border-t border-white/15 px-4 pt-10 sm:grid-cols-2 sm:px-8">
        <div>
          <h3 className="text-lg font-semibold text-[#FFFAEA]">{copy.faq1Q}</h3>
          <p className="mt-1.5 text-base leading-relaxed text-white/85">
            {copy.faq1A}
          </p>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-[#FFFAEA]">{copy.faq2Q}</h3>
          <p className="mt-1.5 text-base leading-relaxed text-white/85">
            {copy.faq2A}
          </p>
        </div>
      </div>
    </section>
  )
}
