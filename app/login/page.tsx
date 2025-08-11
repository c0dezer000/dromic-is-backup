import Link from 'next/link'
import Image from 'next/image'
import { LoginForm } from '@/components/forms/login-form'
import { AlertCircle, Clock, Users, Shield } from 'lucide-react'

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-neutral-100">
      {/* Main Content Grid */}
      <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
        {/* Enhanced Branding Panel */}
        <aside className="bg-primary text-white flex flex-col justify-between p-6 md:p-8 lg:p-10 relative overflow-hidden" role="complementary" aria-label="DROMIC-IS Branding">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-10 right-10 w-32 h-32 border border-white/20 rounded-full"></div>
            <div className="absolute bottom-20 left-10 w-24 h-24 border border-white/20 rounded-full"></div>
            <div className="absolute top-1/2 right-1/4 w-16 h-16 border border-white/20 rounded-full"></div>
          </div>
          
          {/* Main Content */}
          <div className="relative z-10 space-y-8">
            {/* Enhanced Logo and Title Section */}
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <Image
                    src="/DROMICIS02.png"
                    alt="DROMIC-IS Logo"
                    width={72}
                    height={72}
                    className="object-contain drop-shadow-lg"
                    priority
                  />
                  <div className="absolute -inset-2 bg-white/10 rounded-full blur-xl"></div>
                </div>
                <div>
                  <h1 className="text-2xl lg:text-3xl font-bold leading-none tracking-tight">
                    DROMIC-IS
                  </h1>
                  <p className="text-xs font-medium tracking-wider opacity-90 mt-1">
                    DISASTER RESPONSE OPERATIONS
                  </p>
                </div>
              </div>
              
              <div className="w-20 h-1 bg-white/40 rounded-full"></div>
            </div>
            
            {/* Mission Statement */}
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
              <p className="text-xs lg:text-sm leading-relaxed font-normal">
                Every second counts when providing aid. <span className="font-semibold">'Service delayed is service denied'</span>—so let's act fast and make a difference!
              </p>
            </div>
            
            {/* Important Announcements */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                Important Updates
              </h3>
              
              <div className="space-y-3">
                <div className="bg-white/10 rounded-lg p-3 border border-white/20">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse"></div>
                    <span className="text-xs font-medium">Weather Advisory</span>
                  </div>
                  <p className="text-xs opacity-80 leading-relaxed">Tropical Storm Alert: Monitor coastal areas. Emergency teams on standby.</p>
                </div>
                
                <div className="bg-white/10 rounded-lg p-3 border border-white/20">
                  <div className="flex items-center gap-3 mb-2">
                    <Users className="h-3 w-3 opacity-70" />
                    <span className="text-xs font-medium">Training Schedule</span>
                  </div>
                  <p className="text-xs opacity-80 leading-relaxed">Emergency Response Training: Jan 15-17, 2025. All field personnel required.</p>
                </div>
                

              </div>
            </div>
          </div>
          
          {/* Footer */}
          <div className="relative z-10 pt-6 border-t border-white/20">
            <div className="flex items-center gap-2 text-xs opacity-75">
              <Shield className="h-3 w-3" />
              <span>Department of Social Welfare and Development</span>
            </div>
            <p className="text-xs opacity-55 mt-1">Secure Government Portal • Version 2.1</p>
          </div>
        </aside>
        
        {/* Form Panel */}
        <section className="flex items-center justify-center p-4 md:p-6" role="main" aria-label="Login Form">
          <div className="w-full max-w-sm md:max-w-md">
            <LoginForm />
          </div>
        </section>
      </main>
    </div>
  )
}