import { motion } from 'framer-motion'

// Page header with large bold title + optional eyebrow & right-side action.
export default function Header({ eyebrow, title, action }) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="flex items-end justify-between pt-2 pb-5"
    >
      <div>
        {eyebrow && (
          <p className="text-brand-400 text-xs font-bold uppercase tracking-[0.18em]">
            {eyebrow}
          </p>
        )}
        <h1 className="text-[2rem] font-extrabold leading-tight tracking-tight">
          {title}
        </h1>
      </div>
      {action}
    </motion.header>
  )
}
