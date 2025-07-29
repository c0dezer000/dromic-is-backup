'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Textarea } from '@/components/ui/textarea'
import { Eye, EyeOff, User, Mail, Lock, Phone, MapPin, Briefcase } from 'lucide-react'
import { registerSchema, step1Schema, step2Schema, step3Schema, type RegisterInput } from '@/lib/validations/auth'

type StepData = Partial<RegisterInput>

export function RegisterForm() {
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [stepData, setStepData] = useState<StepData>({})
  const router = useRouter()

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      firstName: '',
      middleName: '',
      lastName: '',
      nameExt: '',
      dateOfBirth: '',
      phoneNumber: '',
      address: '',
      region: '',
      province: '',
      city: '',
      barangay: '',
      jobTitle: '',
      division: '',
      termsAccepted: false,
      ...stepData,
    },
  })

  const nextStep = async () => {
    let fieldsToValidate: (keyof RegisterInput)[] = []
    
    if (currentStep === 1) {
      fieldsToValidate = ['username', 'email', 'password', 'confirmPassword', 'termsAccepted']
    } else if (currentStep === 2) {
      fieldsToValidate = ['firstName', 'lastName']
    }
    
    const isValid = await form.trigger(fieldsToValidate)
    if (isValid) {
      const currentData = form.getValues()
      setStepData(prev => ({ ...prev, ...currentData }))
      setCurrentStep(prev => prev + 1)
      form.reset({ ...stepData, ...currentData })
    }
  }

  const prevStep = () => {
    const currentData = form.getValues()
    setStepData(prev => ({ ...prev, ...currentData }))
    setCurrentStep(prev => prev - 1)
    form.reset({ ...stepData, ...currentData })
  }

  async function onSubmit(data: RegisterInput) {
    setIsLoading(true)
    setError(null)

    try {
      const finalData = { ...stepData, ...data }
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(finalData),
      })

      const result = await response.json()

      if (!response.ok) {
        setError(result.error || 'Registration failed')
      } else {
        setSuccess(true)
        setTimeout(() => {
          router.push('/login')
        }, 2000)
      }
    } catch (error) {
      setError('An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <div className="w-full space-y-6">
        <Card className="border border-neutral-300 shadow-sm">
          <CardContent className="p-8 text-center">
            <div className="text-success text-lg font-semibold mb-3 leading-7">
              Registration Successful!
            </div>
            <p className="text-base text-neutral-500 leading-6">
              Redirecting to login page...
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const steps = [
    { number: 1, title: 'Account Information', active: currentStep >= 1 },
    { number: 2, title: 'Personal Information', active: currentStep >= 2 },
    { number: 3, title: 'Location & Work', active: currentStep >= 3 },
  ]

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="text-center space-y-6">
        {/* Step Indicators */}
        <div className="flex items-center justify-center space-x-4">
          {steps.map((step, index) => (
            <div key={step.number} className="flex items-center">
              <div className={`
                w-12 h-12 rounded-full flex items-center justify-center text-sm font-semibold transition-colors
                ${step.active ? 'bg-dromic-red-500 text-white' : 'bg-neutral-300 text-neutral-500'}
              `}>
                {step.number}
              </div>
              {index < steps.length - 1 && (
                <div className={`w-16 h-px mx-2 transition-colors ${
                  currentStep > step.number ? 'bg-dromic-red-500' : 'bg-neutral-300'
                }`} />
              )}
            </div>
          ))}
        </div>
        
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 leading-8">Create Account</h1>
          <p className="text-base text-neutral-500 leading-6">
            Step {currentStep}: {steps[currentStep - 1].title}
          </p>
        </div>
      </div>

      {/* Registration Form */}
      <Card className="border border-neutral-300 shadow-sm">
        <CardContent className="p-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(currentStep === 3 ? onSubmit : nextStep)} className="space-y-6">
              {error && (
                <div className="text-sm text-error bg-error/10 p-4 rounded-lg border border-error/20">
                  {error}
                </div>
              )}
              
              {/* Step 1: Account Information */}
              {currentStep === 1 && (
                <>
                  <FormField
                    control={form.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500 h-5 w-5" />
                            <Input 
                              placeholder="Username *"
                              className="pl-10 h-12 border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900 placeholder:text-neutral-500"
                              {...field} 
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500 h-5 w-5" />
                            <Input 
                              type="email"
                              placeholder="Email Address *"
                              className="pl-10 h-12 border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900 placeholder:text-neutral-500"
                              {...field} 
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500 h-5 w-5" />
                            <Input 
                              type={showPassword ? "text" : "password"}
                              placeholder="Password *"
                              className="pl-10 pr-10 h-12 border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900 placeholder:text-neutral-500"
                              {...field} 
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-500 hover:text-neutral-700 transition-colors"
                            >
                              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500 h-5 w-5" />
                            <Input 
                              type={showConfirmPassword ? "text" : "password"}
                              placeholder="Confirm Password *"
                              className="pl-10 pr-10 h-12 border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900 placeholder:text-neutral-500"
                              {...field} 
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-500 hover:text-neutral-700 transition-colors"
                            >
                              {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="termsAccepted"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center space-x-3">
                          <FormControl>
                            <Checkbox 
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              className="border-neutral-300 data-[state=checked]:bg-dromic-blue-500 data-[state=checked]:border-dromic-blue-500"
                            />
                          </FormControl>
                          <label className="text-sm text-neutral-600 cursor-pointer">
                            I agree to the{' '}
                            <Link href="/terms" className="text-dromic-blue-500 hover:text-dromic-blue-700 font-medium transition-colors">
                              Terms and Conditions
                            </Link>
                          </label>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}
              
              {/* Step 2: Personal Information */}
              {currentStep === 2 && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="firstName"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input 
                              placeholder="First Name *"
                              className="h-12 border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900 placeholder:text-neutral-500"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="middleName"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input 
                              placeholder="Middle Name"
                              className="h-12 border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900 placeholder:text-neutral-500"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="lastName"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input 
                              placeholder="Last Name *"
                              className="h-12 border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900 placeholder:text-neutral-500"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="nameExt"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input 
                              placeholder="Name Extension (Jr., Sr., etc.)"
                              className="h-12 border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900 placeholder:text-neutral-500"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="dateOfBirth"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input 
                              type="date"
                              placeholder="Date of Birth"
                              className="h-12 border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900 placeholder:text-neutral-500"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="phoneNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <div className="relative">
                              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500 h-5 w-5" />
                              <Input 
                                placeholder="Phone Number"
                                className="pl-10 h-12 border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900 placeholder:text-neutral-500"
                                {...field} 
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Textarea 
                            placeholder="Complete Address"
                            className="border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900 placeholder:text-neutral-500 min-h-[80px]"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}
              
              {/* Step 3: Location & Work Information */}
              {currentStep === 3 && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="region"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <div className="relative">
                              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500 h-5 w-5" />
                              <Input 
                                placeholder="Region *"
                                className="pl-10 h-12 border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900 placeholder:text-neutral-500"
                                {...field} 
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="province"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input 
                              placeholder="Province *"
                              className="h-12 border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900 placeholder:text-neutral-500"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input 
                              placeholder="City/Municipality *"
                              className="h-12 border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900 placeholder:text-neutral-500"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="barangay"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input 
                              placeholder="Barangay"
                              className="h-12 border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900 placeholder:text-neutral-500"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="jobTitle"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <div className="relative">
                              <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500 h-5 w-5" />
                              <Input 
                                placeholder="Job Title"
                                className="pl-10 h-12 border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900 placeholder:text-neutral-500"
                                {...field} 
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="division"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input 
                              placeholder="Department/Division"
                              className="h-12 border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900 placeholder:text-neutral-500"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </>
              )}
              
              {/* Navigation Buttons */}
              <div className="flex justify-between pt-6">
                {currentStep > 1 && (
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={prevStep}
                    className="px-6 border-neutral-300 text-neutral-700 hover:bg-neutral-50 hover:border-neutral-400 transition-colors"
                  >
                    Back
                  </Button>
                )}
                
                <div className="ml-auto">
                  {currentStep < 3 ? (
                    <Button 
                      type="submit" 
                      className="px-6 bg-dromic-blue-500 hover:bg-dromic-blue-600 text-white transition-colors"
                      disabled={isLoading}
                    >
                      Next
                    </Button>
                  ) : (
                    <Button 
                      type="submit" 
                      className="px-8 bg-dromic-red-500 hover:bg-dromic-red-600 text-white font-medium transition-colors disabled:bg-neutral-400 disabled:cursor-not-allowed" 
                      disabled={isLoading}
                    >
                      {isLoading ? 'Creating Account...' : 'Create Account'}
                    </Button>
                  )}
                </div>
              </div>
              
              {/* Sign In Link */}
              <div className="text-center pt-4">
                <p className="text-sm text-neutral-600">
                  Already have an account?{' '}
                  <Link href="/login" className="text-dromic-blue-500 hover:text-dromic-blue-700 font-medium transition-colors">
                    Sign in
                  </Link>
                </p>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}