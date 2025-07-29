import Link from 'next/link'
import Image from 'next/image'
import { LoginForm } from '@/components/forms/login-form'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex">
      {/* Left Panel - DROMIC Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-dromic-red-500 text-white p-12 flex-col justify-center">
        <div className="max-w-md mx-auto text-center space-y-8">
          {/* DROMIC Logo */}
          <div className="space-y-6">
            <div className="flex justify-center mb-4">
              <Image
                src="https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=DROMIC%20logo%20official%20government%20Philippines%20disaster%20management%20white%20monochrome%20circular%20emblem%20professional&image_size=square"
                alt="DROMIC Logo"
                width={80}
                height={80}
                className="object-contain"
              />
            </div>
            <div className="text-4xl font-bold leading-10">
              DROMIC
            </div>
            <div className="text-sm font-normal tracking-wide opacity-90 leading-5">
              DISASTER RISK REDUCTION
            </div>
          </div>
          
          <div className="text-2xl font-bold leading-8">
            INTEGRATED<br />SYSTEM
          </div>
          
          <div className="w-24 h-px bg-white/30 mx-auto"></div>
          
          <div className="text-sm leading-5 opacity-90">
            Every second counts when providing aid<br />
            'Service delayed is service denied'—so let's act<br />
            fast and make a difference!
          </div>
        </div>
      </div>
      
      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center bg-neutral-100 p-8">
        <div className="w-full max-w-md">
          <LoginForm />
        </div>
      </div>
    </div>
  )
}