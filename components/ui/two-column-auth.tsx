import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface TwoColumnAuthProps {
  children: ReactNode
  className?: string
}

interface TwoColumnAuthFormProps {
  children: ReactNode
  className?: string
}

interface TwoColumnAuthPanelProps {
  children: ReactNode
  className?: string
}

export function TwoColumnAuth({ children, className }: TwoColumnAuthProps) {
  return (
    <div className={cn('min-h-screen bg-neutral-100 overflow-hidden', className)}>
      <main
        className="grid grid-cols-1 lg:grid-cols-[40%_60%] min-h-screen"
        role="main"
        aria-label="Authentication page"
      >
        {children}
      </main>
    </div>
  )
}

export function TwoColumnAuthForm({ children, className }: TwoColumnAuthFormProps) {
  return (
    <section
      className={cn(
        'flex items-center justify-center p-3 xs:p-4 sm:p-6 lg:p-8 bg-neutral-50 order-2 lg:order-1 min-h-screen lg:min-h-0',
        className
      )}
      aria-label="Login form section"
    >
      <div className="w-full max-w-[360px] xs:max-w-[400px] mx-auto space-y-4 xs:space-y-5 sm:space-y-6">{children}</div>
    </section>
  )
}

export function TwoColumnAuthPanel({ children, className }: TwoColumnAuthPanelProps) {
  return (
    <aside
      className={cn(
        'hidden lg:flex bg-primary text-white overflow-y-auto order-1 lg:order-2 min-h-screen flex-col',
        className
      )}
      aria-label="Branding and information panel"
    >
      {children}
    </aside>
  )
}