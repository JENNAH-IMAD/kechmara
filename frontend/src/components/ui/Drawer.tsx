import { ReactNode, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { lockScroll, unlockScroll } from '@/utils'

interface DrawerProps {
  open: boolean
  onClose: () => void
  children: ReactNode
  title?: string
  side?: 'left' | 'right'
  width?: string
}

export function Drawer({ open, onClose, children, title, side = 'right', width = '320px' }: DrawerProps) {
  useEffect(() => {
    if (open) lockScroll()
    else unlockScroll()
    return () => unlockScroll()
  }, [open])

  const initial = { x: side === 'right' ? '100%' : '-100%' }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex">
          {side === 'right' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 bg-black/70 backdrop-blur-sm"
              onClick={onClose}
            />
          )}

          <motion.div
            initial={initial}
            animate={{ x: 0 }}
            exit={initial}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="bg-surface-secondary border-surface-border flex flex-col h-full"
            style={{ width, ...(side === 'left' ? { borderRight: '1px solid rgba(255,255,255,0.07)' } : { borderLeft: '1px solid rgba(255,255,255,0.07)' }) }}
          >
            {title && (
              <div className="flex items-center justify-between px-6 py-4 border-b border-surface-border">
                <h2 className="text-lg font-semibold">{title}</h2>
                <button onClick={onClose} className="text-content-muted hover:text-content transition-colors">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>
            )}
            <div className="flex-1 overflow-y-auto p-6">{children}</div>
          </motion.div>

          {side === 'left' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 bg-black/70 backdrop-blur-sm"
              onClick={onClose}
            />
          )}
        </div>
      )}
    </AnimatePresence>
  )
}
