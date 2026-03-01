import { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Navbar } from './Navbar'
import { Footer } from './Footer'
import { AnimatedBackground } from '@/components/ui/AnimatedBackground'

interface PageLayoutProps {
  children: ReactNode
  fullWidth?: boolean
  noFooter?: boolean
  noPadding?: boolean
}

export function PageLayout({
  children,
  fullWidth = false,
  noFooter = false,
  noPadding = false,
}: PageLayoutProps) {
  return (
    <AnimatedBackground className="flex flex-col">
      <Navbar />
      <motion.main
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        style={{ paddingTop: 'var(--header-height)' }}
        className={[
          'flex-1',
          !noPadding && 'py-10 px-6',
          !fullWidth && 'max-w-screen-xl mx-auto w-full',
        ].filter(Boolean).join(' ')}
      >
        {children}
      </motion.main>
      {!noFooter && <Footer />}
    </AnimatedBackground>
  )
}
