import Link from 'next/link'
import { LoginForm } from '@/components/forms/login-form'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex">
      {/* Left Panel - DROMIC Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-red-600 to-red-700 text-white p-12 flex-col justify-center">
        <div className="max-w-md mx-auto text-center space-y-8">
          {/* DROMIC Logo */}
          <div className="space-y-4">
            <div className="text-4xl font-bold tracking-wider">
              DROM<span className="text-yellow-400">i</span>C
            </div>
            <div className="text-sm font-light tracking-widest opacity-90">
              DISASTER RISK REDUCTION
            </div>
          </div>
          
          <div className="text-2xl font-bold">
            INTEGRATED<br />SYSTEM
          </div>
          
          <div className="w-24 h-px bg-white/30 mx-auto"></div>
          
          <div className="text-sm leading-relaxed opacity-90">
            Every second counts when providing aid<br />
            'Service delayed is service denied'—so let's act<br />
            fast and make a difference!
          </div>
        </div>
      </div>
      
      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center bg-gray-50 p-8">
        <div className="w-full max-w-md">
          <LoginForm />
        </div>
      </div>
    </div>
  )
}