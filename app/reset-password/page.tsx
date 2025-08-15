import Link from 'next/link'
import Image from 'next/image'
import { ResetPasswordForm } from '@/components/forms/reset-password-form'
import { Shield, Lock, ArrowLeft } from 'lucide-react'
import { Suspense } from 'react'

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-neutral-100">
      {/* Government Banner */}
      <div className="bg-primary-700 text-white text-xs py-2 px-4 text-center">
        <div className="flex items-center justify-center gap-2">
          <Shield className="h-3 w-3" />
          <span>Official Government Portal - Department of Social Welfare and Development</span>
          <Lock className="h-3 w-3" />
        </div>
      </div>

      {/* Main Content Grid */}
      <main className="min-h-[calc(100vh-40px)] grid grid-cols-1 xl:grid-cols-12">
        {/* Branding Panel */}
        <aside className="xl:col-span-5 bg-primary text-white flex flex-col justify-center p-6 md:p-8 xl:p-12" role="complementary" aria-label="DROMIC-IS Branding">
          <div className="max-w-lg mx-auto text-center xl:text-left space-y-6">
            {/* Logo and Title */}
            <div className="space-y-4">
              <div className="flex justify-center xl:justify-start">
                <Image
                  src="/DROMICIS02.png"
                  alt="DROMIC-IS Logo"
                  width={64}
                  height={64}
                  className="object-contain"
                  priority
                />
              </div>
              <div>
                <h1 className="text-3xl xl:text-4xl font-bold leading-tight">
                  DROMIC-IS
                </h1>
                <p className="text-sm font-medium tracking-wide opacity-90 mt-2">
                  DISASTER RESPONSE OPERATIONS
                </p>
              </div>
            </div>
            
            <h2 className="text-xl xl:text-2xl font-bold leading-tight">
              MONITORING &<br />INFORMATION CENTER
            </h2>
            
            <div className="w-16 h-px bg-white/30 mx-auto xl:mx-0"></div>
            
            <p className="text-sm leading-relaxed opacity-90 max-w-sm mx-auto xl:mx-0">
              Create a new secure password for your DROMIC-IS account. Choose a strong password to protect your data.
            </p>
            
            {/* Mobile-only condensed version */}
            <div className="xl:hidden text-xs opacity-75 pt-2">
              Department of Social Welfare and Development
            </div>
          </div>
        </aside>
        
        {/* Form Panel */}
        <section className="xl:col-span-7 flex items-center justify-center p-6 md:p-8" role="main" aria-label="Reset Password Form">
          <div className="w-full max-w-md xl:max-w-lg">
            {/* Back to Login Link */}
            <div className="mb-6">
              <Link 
                href="/login" 
                className="inline-flex items-center gap-2 text-sm text-secondary-600 hover:text-secondary-700 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Sign In
              </Link>
            </div>
            
            <Suspense fallback={<div>Loading...</div>}>
              <ResetPasswordForm />
            </Suspense>
          </div>
        </section>
      </main>
    </div>
  )
}

export const metadata = {
  title: 'Reset Password - DROMIC-IS',
  description: 'Create a new password for your DROMIC-IS account.',
}