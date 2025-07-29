import Link from 'next/link'
import Image from 'next/image'
import { LoginForm } from '@/components/forms/login-form'
import { Shield } from 'lucide-react'

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-neutral-100">


      <div className="flex min-h-[calc(100vh-48px)]">
        {/* Left Panel - DROMIC Branding */}
        <div className="hidden lg:flex lg:w-1/2 bg-primary text-white p-12 flex-col justify-center">
          <div className="max-w-md mx-auto text-center space-y-8">
            {/* DROMIC Logo - Using consistent logo from landing page */}
            <div className="space-y-6">
              <div className="flex justify-center mb-4">
                <Image
                  src="/DROMICIS02.png"
                  alt="DROMIC-IS Logo - Disaster Response Operations Monitoring and Information Center"
                  width={80}
                  height={80}
                  className="object-contain filter brightness-0 invert"
                  priority
                />
              </div>
              <div className="text-4xl font-bold leading-10">
                DROMIC-IS
              </div>
              <div className="text-sm font-normal tracking-wide opacity-90 leading-5">
                DISASTER RESPONSE OPERATIONS
              </div>
            </div>
            
            <div className="text-2xl font-bold leading-8">
              MONITORING &<br />INFORMATION CENTER
            </div>
            
            <div className="w-24 h-px bg-white/30 mx-auto"></div>
            
            <div className="text-sm leading-5 opacity-90">
              Every second counts when providing aid<br />
              'Service delayed is service denied'—so let's act<br />
              fast and make a difference!
            </div>
            
            <div className="text-xs opacity-75">
              Department of Social Welfare and Development
            </div>
          </div>
        </div>
        
        {/* Right Panel - Login Form */}
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-md">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  )
}