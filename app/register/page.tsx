import { RegisterForm } from '@/components/forms/register-form'

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Panel - DROMIC Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-red-600 to-red-700 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative z-10 flex flex-col justify-center items-center p-12 text-center">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">DROMIC</h1>
            <div className="w-24 h-1 bg-white mx-auto mb-4" />
            <h2 className="text-2xl font-semibold tracking-wide">
              INTEGRATED
            </h2>
            <h2 className="text-2xl font-semibold tracking-wide">
              SYSTEM
            </h2>
          </div>
          
          <div className="max-w-md space-y-4">
            <p className="text-lg leading-relaxed">
              Join DROMIC-IS to start making a difference.
              Your contributions will help those in need receive
              timely support.
            </p>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 mt-8">
              <div className="flex items-center text-yellow-300 mb-2">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <span className="font-semibold">IMPORTANT NOTICE</span>
              </div>
              <p className="text-sm text-white/90">
                All new registrations require admin approval before account
                activation.
              </p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
              <div className="flex items-center text-green-300 mb-2">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="font-semibold">GET APPLICATION:</span>
              </div>
              <p className="text-sm text-white/90">
                GET (Quick Response Team) applications need separate
                admin approval and license verification.
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Right Panel - Registration Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <RegisterForm />
        </div>
      </div>
    </div>
  )
}