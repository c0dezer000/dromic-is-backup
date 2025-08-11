import Image from 'next/image'
import { AlertCircle, Clock, Users, Shield, Bell } from 'lucide-react'

export function BrandingPanel() {
  return (
    <div className="h-full flex flex-col justify-between p-6 lg:p-8 xl:p-10 relative overflow-y-auto">
      <>
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-10 right-10 w-32 h-32 border border-white/20 rounded-full"></div>
        <div className="absolute bottom-20 left-10 w-24 h-24 border border-white/20 rounded-full"></div>
        <div className="absolute top-1/2 right-1/4 w-16 h-16 border border-white/20 rounded-full"></div>
        <div className="absolute top-1/4 left-1/3 w-20 h-20 border border-white/20 rounded-full"></div>
      </div>
      
      {/* Main Content */}
      <div className="relative z-10 space-y-8 lg:space-y-10">
        {/* Enhanced Logo and Title Section */}
        <div className="space-y-4 lg:space-y-6">
          <div className="flex items-center gap-3 lg:gap-4">
            <div className="relative">
              <Image
                src="/DROMICIS02.png"
                alt="DROMIC-IS Logo"
                width={50}
                height={50}
                className="lg:w-16 lg:h-16 object-contain drop-shadow-lg"
                priority
              />
              <div className="absolute -inset-2 bg-white/10 rounded-full blur-lg"></div>
            </div>
            <div>
              <h1 className="text-lg lg:text-xl xl:text-2xl font-bold leading-none tracking-tight">
                DROMIC-IS
              </h1>
              <p className="text-[10px] lg:text-xs font-medium tracking-wider opacity-90 mt-1">
                DISASTER RESPONSE OPERATIONS
              </p>
            </div>
          </div>
          
          <div className="w-16 h-0.5 bg-white/40 rounded-full"></div>
        </div>
        
        {/* Mission Statement */}
        <div className="flex items-start gap-2">
          <Bell className="h-3 w-3 mt-0.5 text-amber-300 flex-shrink-0" />
          <div>
            <p className="text-[10px] lg:text-xs leading-relaxed font-normal opacity-90">
              Every second counts when providing aid. <span className="font-semibold text-amber-200">&apos;Service delayed is service denied&apos;</span>—so let&apos;s act fast and make a difference!
            </p>
          </div>
        </div>
        
        {/* Important Announcements */}
        <div className="space-y-3 lg:space-y-4">
          <h3 className="text-sm lg:text-base font-semibold flex items-center gap-2">
            <AlertCircle className="h-3 w-3 lg:h-4 lg:w-4" />
            Important Updates
          </h3>
          
          <div className="space-y-2 lg:space-y-3">
            <div className="bg-white/10 rounded-xl p-2 lg:p-3 border border-white/20 hover:bg-white/15 transition-colors">
                <div className="flex items-center gap-1 mb-1">
                  <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse flex-shrink-0"></div>
                  <span className="text-[10px] lg:text-xs font-medium">Weather Advisory</span>
                  <span className="text-[10px] bg-amber-500/20 text-amber-200 px-1 py-0.5 rounded-full ml-auto">
                    Active
                  </span>
                </div>
                <p className="text-[10px] lg:text-xs opacity-85 leading-relaxed pl-2">
                  Tropical Storm Alert: Monitor coastal areas. Emergency teams on standby.
                </p>
              </div>
            
            <div className="bg-white/10 rounded-xl p-2 lg:p-3 border border-white/20 hover:bg-white/15 transition-colors">
                <div className="flex items-center gap-1 mb-1">
                  <Users className="h-3 w-3 lg:h-3 lg:w-3 opacity-70 flex-shrink-0" />
                  <span className="text-[10px] lg:text-xs font-medium">Training Schedule</span>
                  <span className="text-[10px] bg-blue-500/20 text-blue-200 px-1 py-0.5 rounded-full ml-auto">
                    Upcoming
                  </span>
                </div>
                <p className="text-[10px] lg:text-xs opacity-85 leading-relaxed">
                  Emergency Response Training: Jan 15-17, 2025. All field personnel required.
                </p>
              </div>
            

          </div>
        </div>
      </div>
      
      {/* Footer */}
      <div className="relative z-10 pt-3 lg:pt-4 border-t border-white/20">
        <div className="flex items-center gap-2 text-[10px] lg:text-xs opacity-75 mb-1">
          <Shield className="h-3 w-3 lg:h-3 lg:w-3 flex-shrink-0" />
          <span className="text-[10px] lg:text-xs">Department of Social Welfare and Development</span>
        </div>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between text-[10px] opacity-55 space-y-1 lg:space-y-0">
          <span>Secure Government Portal • Version 2.1</span>
          <span>© 2025 DSWD</span>
        </div>
      </div>
      </>
    </div>
  )
}