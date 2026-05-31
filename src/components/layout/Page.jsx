import { motion } from 'framer-motion'

// Animated page container with safe-area padding + bottom-nav clearance.
export default function Page({ children }) {
  return (
    <>
      <div className="scrim-top" />
      <motion.main
        className="page"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.main>
    </>
  )
}
