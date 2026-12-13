import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useFaqs } from '../lib/site'
import { useLang } from '../lib/i18n'

export default function Faq() {
  const { tx } = useLang()
  const FAQS = useFaqs()
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="border-2 border-ink">
      {FAQS.map((f, i) => {
        const isOpen = open === i
        return (
          <div key={i} className={`border-b-2 border-ink last:border-b-0 transition-colors duration-300 ${isOpen ? 'bg-ink text-white' : 'bg-white'}`}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`faq-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="group flex w-full cursor-pointer items-center gap-3 px-5 py-6 text-left sm:gap-5 md:px-7"
              >
                <span className={`mono w-9 shrink-0 text-[12px] sm:w-10 font-bold tabular-nums ${isOpen ? 'text-cardinal' : 'text-graphite'}`}>
                  [{String(i + 1).padStart(2, '0')}]
                </span>
                {/* FIX (overflow): on 320px phones a long word ("МЕНАЏИРАЊЕТО") was wider than the space between the
                    number and the button and pushed out of the box. min-w-0 lets the text column shrink, data-fit
                    (lib/fitText.ts) lowers the size only for a question whose longest word does not fit. */}
                <span
                  data-fit
                  className={`min-w-0 flex-1 text-[18px] font-extrabold tracking-[-0.02em] uppercase transition-transform duration-300 md:text-[21px] ${isOpen ? '' : 'group-hover:translate-x-1.5'}`}
                >
                  {tx(f.q)}
                </span>
                <span
                  className={`grid size-10 shrink-0 place-items-center border-2 transition-all duration-300 ease-[cubic-bezier(0.7,0,0.2,1)] ${isOpen ? 'rotate-45 border-cardinal bg-cardinal text-white' : 'border-ink group-hover:bg-ink group-hover:text-white'}`}
                >
                  <Plus size={18} strokeWidth={2.25} />
                </span>
              </button>
            </h3>
            <div
              id={`faq-${i}`}
              className={`grid transition-[grid-template-rows] duration-500 ease-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
            >
              <div className="overflow-hidden">
                <p className="max-w-2xl px-5 pb-8 text-[16px] leading-relaxed text-white/80 md:pl-[88px]">{tx(f.a)}</p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
