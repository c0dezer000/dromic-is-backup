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
    <div className={cn("h-screen bg-neutral-100 overflow-hidden", className)}>
      <main 
        className="grid grid-cols-1 md:grid-cols-[40%_60%] h-screen overflow-hidden"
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
        "flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-neutral-50 order-2 md:order-1",
        className
      )}
      aria-label="Login form section"
    >
      <div className="w-full max-w-[380px] space-y-4">
        {children}
      </div>
    </section>
  )
}

export function TwoColumnAuthPanel({ children, className }: TwoColumnAuthPanelProps) {
  return (
    <aside 
      className={cn(
        "hidden md:block bg-primary text-white overflow-y-auto max-h-screen order-1 md:order-2",
        className
      )}
      aria-label="Branding and information panel"
    >
      {children}
    </aside>
  )
}