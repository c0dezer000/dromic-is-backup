'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Eye, EyeOff, Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react'
import { loginSchema, type LoginInput } from '@/lib/validations/auth'
import { toast } from 'sonner'

export function LoginForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const router = useRouter()

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  async function onSubmitValid(data: LoginInput) {
    // Prevent double submission
    if (isLoading) return
    
    setIsLoading(true)
    setError(null)

    try {
      const result = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      })

      if (result?.error) {
        if (result.error === 'CredentialsSignin') {
          // Check if it's specifically an inactive account by re-checking the account status
          try {
            const checkResponse = await fetch('/api/auth/check-account-status', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email: data.email })
            })
            const checkData = await checkResponse.json()
            
            if (checkData.exists && checkData.status !== 'active') {
              setError('Your account is inactive. Please contact administrator.')
              toast.error('Your account is inactive. Please contact administrator.')
            } else {
              setError('Invalid email/username or password.')
              toast.error('Invalid email/username or password.')
            }
          } catch {
            // If check fails, show generic message
            setError('Invalid email/username or password.')
            toast.error('Invalid email/username or password.')
          }
        } else if (result.error === 'AccessDenied') {
          setError('Access denied. Please contact your administrator.')
          toast.error('Access denied. Please contact your administrator.')
        } else if (result.error === 'ACCOUNT_INACTIVE') {
          setError('Your account is inactive. Please contact administrator.')
          toast.error('Your account is inactive. Please contact administrator.')
        } else {
          setError('Authentication failed. Please try again.')
          toast.error('Authentication failed. Please try again.')
        }
      } else {
        toast.success('Signed in successfully. Redirecting...')
        // Add a small delay to show success state
        await new Promise(resolve => setTimeout(resolve, 500))

        try {
          const resp = await fetch('/api/auth/session')
          const session = await resp.json()
          const position = (session?.user?.userLevel?.position || '').toString().toLowerCase()

          const routeMap: Record<string, string> = {
            lgu: '/dashboard/home',
            municipal: '/dashboard/home',
            provincial: '/dashboard/home',
            regional: '/dashboard',
            national: '/dashboard',
            admin: '/dashboard',
            co: '/dashboard/incident-management',
          }

          const target = routeMap[position] || '/dashboard'
          router.push(target)
        } catch (err) {
          router.push('/dashboard')
        }
      }
    } catch (error) {
      console.error('Login error:', error)
      
      // Check if it's an account inactive error
      if (error instanceof Error && (error.message.includes('ACCOUNT_INACTIVE') || (error.cause && typeof error.cause === 'object' && 'message' in error.cause && error.cause.message === 'ACCOUNT_INACTIVE'))) {
        setError('Your account is inactive. Please contact administrator.')
        toast.error('Your account is inactive. Please contact administrator.')
      } else {
        setError('Network error. Please check your connection and try again.')
        toast.error('Network error. Please check your connection and try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  function onSubmitInvalid(errors: any) {
    const firstError = Object.values(errors)[0] as any
    if (firstError?.message) {
      toast.error(firstError.message)
    } else {
      toast.error('Please correct the highlighted fields and try again.')
    }
  }

  return (
    <div className="w-full space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="text-center space-y-1.5 sm:space-y-2 pt-1 sm:pt-2">
        <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-neutral-900">Welcome Back</h1>
        <p className="text-xs sm:text-sm lg:text-base text-neutral-600">Sign in to your DROMIC-IS account</p>
      </div>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmitValid, onSubmitInvalid)} className="space-y-4" role="form" aria-label="Login form">
            {/* Inline alert removed in favor of toast notifications */}
            
            {/* Email/Username */}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel htmlFor="email" className="text-xs sm:text-sm font-medium text-neutral-700">
                    Email address or Username
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 h-4 w-4 sm:h-5 sm:w-5" />
                      <Input 
                        id="email"
                        type="text" 
                        placeholder="e.g. name@agency.gov.ph or user.name"
                        className="pl-9 sm:pl-10 h-9 sm:h-10 border-neutral-300 focus:border-secondary-500 focus:ring-2 focus:ring-secondary-700 focus:ring-opacity-20 text-neutral-900 placeholder:text-neutral-500 text-xs sm:text-sm transition-all rounded-lg"
                        autoComplete="username"
                        aria-invalid={!!form.formState.errors.email}
                        aria-describedby={form.formState.errors.email ? 'email-error' : undefined}
                        {...field} 
                      />
                    </div>
                  </FormControl>
                  <FormMessage id="email-error" className="sr-only" />
                </FormItem>
              )
            }
            />
              
            {/* Password */}
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel htmlFor="password" className="text-xs sm:text-sm font-medium text-neutral-700">
                    Password
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 h-4 w-4 sm:h-5 sm:w-5" />
                      <Input 
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Enter your password"
                        className="pl-9 sm:pl-10 pr-9 sm:pr-10 h-9 sm:h-10 border-neutral-300 focus:border-secondary-500 focus:ring-2 focus:ring-secondary-700 focus:ring-opacity-20 text-neutral-900 placeholder:text-neutral-500 text-xs sm:text-sm transition-all rounded-lg"
                        autoComplete="current-password"
                        aria-invalid={!!form.formState.errors.password}
                        aria-describedby={form.formState.errors.password ? 'password-error' : undefined}
                        {...field} 
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400 hover:text-neutral-600 transition-colors"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4 sm:h-5 sm:w-5" /> : <Eye className="h-4 w-4 sm:h-5 sm:w-5" />}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage id="password-error" className="sr-only" />
                </FormItem>
              )
            }
            />
              
            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between py-1.5 sm:py-2">
              <div className="flex items-center space-x-1.5 sm:space-x-2">
                <Checkbox 
                  id="remember" 
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked === true)}
                  className="h-3.5 w-3.5 sm:h-4 sm:w-4 border-secondary-500 text-secondary-500 data-[state=checked]:bg-secondary-500 data-[state=checked]:border-secondary-500"
                />
                <label htmlFor="remember" className="text-xs sm:text-sm text-neutral-700 cursor-pointer">
                  Remember me
                </label>
              </div>
              <Link href="/forgot-password" className="text-xs sm:text-sm text-secondary-700 hover:text-secondary-500 font-medium hover:underline transition-colors duration-200">
                Forgot password?
              </Link>
            </div>
              
            <Button 
              type="submit"
              disabled={isLoading}
              className="w-full bg-secondary-500 text-white hover:bg-secondary-300 focus:ring-secondary-700 h-9 sm:h-10 text-xs sm:text-sm font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 sm:gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </>
              )}
            </Button>
              
            {/* Social Login Section */}
            <div className="space-y-2 pt-0">
              {/* Divider */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-neutral-300"></div>
                </div>
                <div className="relative flex justify-center text-[10px] sm:text-xs">
                  <span className="px-2 sm:px-3 bg-neutral-100 text-neutral-500">Or continue with</span>
                </div>
              </div>
                
                {/* Social Login */}
              <Button
                type="button"
                variant="outline"
                className="w-full bg-white text-neutral-700 border border-neutral-300 hover:bg-neutral-50 h-8 sm:h-9 text-[10px] sm:text-xs font-medium rounded-lg transition-colors duration-200 flex items-center justify-center gap-1"
              >
                <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M12.24 10.285V14.4h6.806c-.275 1.765-2.056 5.174-6.806 5.174-4.095 0-7.438-3.4-7.438-7.6s3.343-7.6 7.438-7.6c2.33 0 3.89.998 4.785 1.856l3.254-3.138C18.189 1.186 15.479 0 12.24 0c-6.635 0-12 5.365-12 12s5.365 12 12 12c6.926 0 11.52-4.846 11.52-11.726 0-.788-.085-1.39-.189-1.989H12.24z"/>
                </svg>
                Continue with Google
              </Button>
              
              {/* Sign Up Link */}
              <div className="text-center">
                <p className="text-center text-xs text-neutral-600">
                  Don't have an account? <Link href="/register" className="text-secondary-700 hover:text-secondary-500 font-medium hover:underline transition-colors duration-200 text-xs">Sign up here</Link>
                </p>
              </div>
              
              {/* reCAPTCHA Notice */}
              <div className="text-center">
                <p className="text-xs text-neutral-500 leading-relaxed text-[10px]">
                  This site is protected by reCAPTCHA and the Google{' '}
                  <Link href="/privacy" className="text-secondary-700 hover:text-secondary-500 hover:underline transition-colors duration-200">
                    Privacy Policy
                  </Link>{' '}
                  and{' '}
                  <Link href="/terms" className="text-secondary-700 hover:text-secondary-500 hover:underline transition-colors duration-200">
                    Terms of Service
                  </Link>{' '}
                  apply.
                </p>
              </div>
            </div>
          </form>
        </Form>
    </div>
  )
}