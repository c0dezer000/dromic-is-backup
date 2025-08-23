'use client'

import { SessionProvider } from 'next-auth/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { Toaster } from 'sonner'
import { useState } from 'react'

interface ProvidersProps {
  children: React.ReactNode
}

export function Providers({ children }: ProvidersProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute
            refetchOnWindowFocus: false,
          },
        },
      })
  )

  return (
    <SessionProvider basePath="/api/auth">
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster 
          position="top-center"
          expand={false}
          richColors
          closeButton
          duration={5000}
          toastOptions={{
            style: {
              background: 'white',
              border: '1px solid #e5e7eb',
              fontSize: '14px',
            },
            className: 'text-sm'
          }}
        />
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    </SessionProvider>
  )
}