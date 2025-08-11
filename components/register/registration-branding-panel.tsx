import Image from 'next/image'
import { AlertCircle, Users, Shield, Bell, UserCheck, FileCheck } from 'lucide-react'

export function RegistrationBrandingPanel() {
  return (
    <div className="h-full flex flex-col justify-between p-3 sm:p-4 lg:p-6 xl:p-8 relative overflow-y-auto min-h-[35vh] sm:min-h-[40vh] lg:min-h-screen">
      <>
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-4 right-4 lg:top-10 lg:right-10 w-16 h-16 lg:w-32 lg:h-32 border border-white/20 rounded-full"></div>
        <div className="absolute bottom-4 left-4 lg:bottom-20 lg:left-10 w-12 h-12 lg:w-24 lg:h-24 border border-white/20 rounded-full"></div>
        <div className="absolute top-1/2 right-1/4 w-8 h-8 lg:w-16 lg:h-16 border border-white/20 rounded-full"></div>
        <div className="absolute top-1/4 left-1/3 w-10 h-10 lg:w-20 lg:h-20 border border-white/20 rounded-full"></div>
      </div>
      
      {/* Main Content */}
      <div className="relative z-10 space-y-4 lg:space-y-8 xl:space-y-10">
        {/* Enhanced Logo and Title Section */}
        <div className="space-y-2 lg:space-y-4 xl:space-y-6">
          <div className="flex items-center gap-2 lg:gap-3 xl:gap-4">
            <div className="relative">
              <Image
                src="/DROMICIS02.png"
                alt="DROMIC-IS Logo"
                width={32}
                height={32}
                className="w-8 h-8 sm:w-10 sm:h-10 lg:w-14 lg:h-14 xl:w-16 xl:h-16 object-contain drop-shadow-lg"
                priority
              />
              <div className="absolute -inset-1 lg:-inset-2 bg-white/10 rounded-full blur-lg"></div>
            </div>
            <div>
              <h1 className="text-lg sm:text-xl lg:text-2xl xl:text-3xl font-bold leading-none tracking-tight">
                DROMIC-IS
              </h1>
              <p className="text-[11px] sm:text-xs lg:text-sm xl:text-base font-medium tracking-wider opacity-90 mt-0.5 lg:mt-1">
                DISASTER RESPONSE OPERATIONS
              </p>
            </div>
          </div>
          
          <div className="w-8 lg:w-16 h-0.5 bg-white/40 rounded-full"></div>
        </div>
        
        {/* Mission Statement */}
        <div className="flex items-start gap-1 lg:gap-2">
          <Bell className="h-3 w-3 lg:h-4 lg:w-4 mt-0.5 text-amber-300 flex-shrink-0" />
          <div>
            <p className="text-[11px] sm:text-xs lg:text-sm leading-relaxed font-normal opacity-90">
              Every second counts when providing aid. <span className="font-semibold text-amber-200">&apos;Service delayed is service denied&apos;</span>—so let&apos;s act fast and make a difference!
            </p>
          </div>
        </div>
        
        {/* Registration Requirements - Hidden on smaller screens, visible on lg+ */}
        <div className="hidden lg:block space-y-3 xl:space-y-4">
          <h3 className="text-xs lg:text-sm xl:text-base font-semibold flex items-center gap-1 lg:gap-2">
              <AlertCircle className="h-3 w-3 lg:h-4 lg:w-4" />
              Important Notice
            </h3>
          
          <div className="space-y-2 lg:space-y-3">
            <div className="bg-white/10 rounded-lg lg:rounded-xl p-2 lg:p-3 border border-white/20 hover:bg-white/15 transition-colors">
                <div className="flex items-center gap-1 mb-1">
                  <UserCheck className="h-3 w-3 lg:h-4 lg:w-4 text-orange-400 flex-shrink-0" />
                  <span className="text-[10px] lg:text-xs font-medium">Admin Approval Required</span>
                  <span className="text-[9px] lg:text-[10px] bg-orange-500/20 text-orange-200 px-1.5 py-0.5 rounded-full ml-auto">
                    Required
                  </span>
                </div>
                <p className="text-[10px] lg:text-xs opacity-85 leading-relaxed">
                  All new registrations require admin approval before account activation. Please allow 24-48 hours for processing.
                </p>
              </div>
            
            <div className="bg-white/10 rounded-lg lg:rounded-xl p-2 lg:p-3 border border-white/20 hover:bg-white/15 transition-colors">
                <div className="flex items-center gap-1 mb-1">
                  <FileCheck className="h-3 w-3 lg:h-4 lg:w-4 text-blue-400 flex-shrink-0" />
                  <span className="text-[10px] lg:text-xs font-medium">GET Application Process</span>
                  <span className="text-[9px] lg:text-[10px] bg-blue-500/20 text-blue-200 px-1.5 py-0.5 rounded-full ml-auto">
                    Special
                  </span>
                </div>
                <p className="text-[10px] lg:text-xs opacity-85 leading-relaxed">
                  Quick Response Team applications need separate admin approval and license verification. Additional documentation required.
                </p>
              </div>


          </div>
        </div>
      </div>
      
      {/* Footer */}
      <div className="relative z-10 pt-2 lg:pt-3 xl:pt-4 border-t border-white/20 mt-auto">
        <div className="flex items-center gap-1 lg:gap-2 text-[9px] sm:text-[10px] lg:text-xs opacity-75 mb-1">
          <Shield className="h-2.5 w-2.5 lg:h-3 lg:w-3 flex-shrink-0" />
          <span className="text-[9px] sm:text-[10px] lg:text-xs">Department of Social Welfare and Development</span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-[8px] sm:text-[9px] lg:text-[10px] opacity-55 space-y-0.5 sm:space-y-0">
          <span>Secure Government Portal • Version 2.1</span>
          <span>© 2025 DSWD</span>
        </div>
      </div>
      </>
    </div>
  )
}