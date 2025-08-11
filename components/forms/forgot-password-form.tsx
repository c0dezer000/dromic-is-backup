'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Mail, Loader2, AlertCircle, CheckCircle } from 'lucide-react'

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
})

type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>

export function ForgotPasswordForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState(false)

  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  })

  async function onSubmit(data: ForgotPasswordInput) {
    // Prevent double submission
    if (isLoading) return
    
    setIsLoading(true)
    setError(null)

    try {
      // TODO: Implement actual password reset API call
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: data.email }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to send reset email')
      }

      setIsSuccess(true)
    } catch (error) {
      console.error('Forgot password error:', error)
      if (error instanceof Error) {
        setError(error.message)
      } else {
        setError('Network error. Please check your connection and try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  if (isSuccess) {
    return (
      <Card className="w-full shadow-lg border-0 bg-white/95 backdrop-blur-sm">
        <CardHeader className="space-y-3 pb-6">
          <div className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <CardTitle className="text-2xl xl:text-3xl font-bold text-neutral-900">
              Check Your Email
            </CardTitle>
            <CardDescription className="text-neutral-600 text-base">
              Password reset instructions sent
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="px-6 pb-6">
          <div className="text-center space-y-4">
            <p className="text-sm text-neutral-600 leading-relaxed">
              We've sent password reset instructions to <strong>{form.getValues('email')}</strong>.
              Please check your email and follow the link to reset your password.
            </p>
            
            <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
              <p className="text-xs text-blue-700">
                <strong>Didn't receive the email?</strong> Check your spam folder or contact your system administrator.
              </p>
            </div>
            
            <div className="pt-4">
              <Link href="/login">
                <Button className="w-full h-12 bg-secondary-500 hover:bg-secondary-600 text-white font-semibold">
                  Back to Sign In
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full shadow-lg border-0 bg-white/95 backdrop-blur-sm">
      <CardHeader className="space-y-3 pb-6">
        <div className="text-center space-y-2">
          <CardTitle className="text-2xl xl:text-3xl font-bold text-neutral-900">
            Forgot Password?
          </CardTitle>
          <CardDescription className="text-neutral-600 text-base">
            Enter your email to reset your password
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="px-6 pb-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            {error && (
              <div 
                className="bg-red-50 border border-red-200 text-red-700 text-sm p-4 rounded-lg flex items-start gap-3"
                role="alert"
                aria-live="polite"
              >
                <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
            
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-neutral-700">
                    Email Address
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                      <Input
                        {...field}
                        type="email"
                        placeholder="Enter your email address"
                        className="pl-10 h-12 border-neutral-300 focus:border-secondary-500 focus:ring-secondary-500/20 transition-colors"
                        disabled={isLoading}
                        aria-describedby={form.formState.errors.email ? 'email-error' : undefined}
                      />
                    </div>
                  </FormControl>
                  <FormMessage id="email-error" className="text-xs" />
                </FormItem>
              )}
            />
            
            <Button
              type="submit"
              className="w-full h-12 bg-secondary-500 hover:bg-secondary-600 text-white font-semibold text-base transition-colors mt-6"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending Reset Email...
                </>
              ) : (
                'Send Reset Email'
              )}
            </Button>
          </form>
        </Form>
        
        <div className="mt-8 text-center">
          <p className="text-sm text-neutral-600">
            Remember your password?{' '}
            <Link 
              href="/login" 
              className="text-secondary-600 hover:text-secondary-700 font-semibold hover:underline transition-colors"
            >
              Sign in
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  )
}