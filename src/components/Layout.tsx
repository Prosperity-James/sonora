import { motion } from 'motion/react'
import type { ReactNode } from 'react'

const EASE = [0.16, 1, 0.3, 1] as const

/** Scroll-triggered reveal. Content already in view on load animates straight away. */
export function Reveal({
  children,
  delay = 0,
  className = '',
  y = 28,
}: {
  children: ReactNode
  delay?: number
  className?: string
  y?: number
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

/** Entrance for above-the-fold content: always ends fully visible. */
export function Rise({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

export function SectionHead({
  index,
  kicker,
  title,
  note,
  action,
}: {
  index: string
  kicker: string
  title: string
  note?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div>
        <p className="label flex items-center gap-3 text-orange">
          <span className="grid h-7 w-7 place-items-center rounded-full border border-orange text-[0.625rem]">{index}</span>
          {kicker}
        </p>
        <h2 className="display mt-4 text-[clamp(2rem,4.4vw,3.75rem)]">{title}</h2>
        {note && <p className="mt-3 max-w-xl text-sm text-sand">{note}</p>}
      </div>
      {action}
    </div>
  )
}
