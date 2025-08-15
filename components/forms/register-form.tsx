'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { z } from 'zod'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Checkbox } from '@/components/ui/checkbox'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Eye, EyeOff, User, Mail, Lock, Phone, MapPin, Briefcase, Users } from 'lucide-react'
import { registerSchema, step1Schema, step2Schema, step3Schema, type RegisterInput } from '@/lib/validations/auth'
import { toast } from 'sonner'

type StepData = Partial<RegisterInput>

interface UserLevel {
  id: string
  position: string
  abbreviation: string
  userLevel: string
}

export function RegisterForm() {
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [stepData, setStepData] = useState<StepData>({})
  const [userLevels, setUserLevels] = useState<UserLevel[]>([])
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
      position: '',
      jobTitle: '',
      division: '',
      qrtOptIn: false as boolean,
      termsAccepted: false,
      ...stepData,
    },
    mode: 'onSubmit',
    reValidateMode: 'onSubmit'
  })

  // Fetch user levels on component mount
  useEffect(() => {
    const fetchUserLevels = async () => {
      try {
        const response = await fetch('/api/user-levels', { cache: 'no-store' })
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }
        const data = await response.json()
        setUserLevels(Array.isArray(data) ? data : [])
      } catch (error: any) {
        console.error('Failed to fetch user levels:', error)
        toast.error(`Failed to fetch user levels. Please try again later.`)
      }
    }
    fetchUserLevels()
  }, [])

  const nextStep = async () => {
    let schemaToValidate: any = null
    let fieldsToValidate: (keyof RegisterInput)[] = []
    const currentData = form.getValues()

    if (currentStep === 1) {
      schemaToValidate = step1Schema
      fieldsToValidate = ['username', 'email', 'password', 'confirmPassword', 'termsAccepted']
    } else if (currentStep === 2) {
      schemaToValidate = step2Schema
      fieldsToValidate = ['firstName', 'lastName', 'dateOfBirth', 'phoneNumber', 'address']
    } else if (currentStep === 3) {
      schemaToValidate = step3Schema
      fieldsToValidate = ['region', 'province', 'city', 'position', 'jobTitle', 'division', 'qrtOptIn']
    }

    const formData = form.getValues()
    const dataToValidate = {} as any
    fieldsToValidate.forEach(field => {
      dataToValidate[field] = formData[field as keyof RegisterInput]
    })

    const result = schemaToValidate.safeParse(dataToValidate)

    if (result.success) {
      // Additional validation for step 1: check username and email availability
      if (currentStep === 1) {
        try {
          setIsLoading(true)
          const response = await fetch('/api/auth/check-availability', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
               username: currentData.username,
               email: currentData.email,
             }),
          })

          const data = await response.json()

          if (!data.available) {
            if (data.conflicts.includes('username') && data.conflicts.includes('email')) {
              toast.error('Both username and email already exist. Please choose different ones.')
            } else if (data.conflicts.includes('username')) {
              toast.error('Username already exists. Please choose a different username.')
            } else if (data.conflicts.includes('email')) {
              toast.error('Email already exists. Please use a different email address.')
            }
            setIsLoading(false)
            return
          }
        } catch (error) {
          console.error('Error checking availability:', error)
          toast.error('Unable to verify username and email availability. Please try again.')
          setIsLoading(false)
          return
        } finally {
          setIsLoading(false)
        }
      }

      // Additional validation for step 2: check phone number availability
      if (currentStep === 2) {
        try {
          setIsLoading(true)
          const response = await fetch('/api/auth/check-availability', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
               phone_number: currentData.phoneNumber,
             }),
          })

          const data = await response.json()

          if (!data.available) {
            if (data.conflicts.includes('phone number')) {
              toast.error('Phone number already exists. Please use a different phone number.')
            }
            setIsLoading(false)
            return
          }
        } catch (error) {
          console.error('Error checking phone number availability:', error)
          toast.error('Unable to verify phone number availability. Please try again.')
          setIsLoading(false)
          return
        } finally {
          setIsLoading(false)
        }
      }

      const newStepData = { ...stepData, ...currentData }
      setStepData(newStepData)
      setCurrentStep(prev => prev + 1)
      form.reset(newStepData) // Reset the form with the new step data
    } else {
      const safeError = (result as any).error
      // ZodError uses `.issues` rather than `.errors`; fallback for compatibility
      const issues = Array.isArray(safeError?.issues) ? safeError.issues : (Array.isArray(safeError?.errors) ? safeError.errors : [])

      const errorMessages = issues.map((err: any) => {
        let message = err.message
        if (err.path?.[0] === 'termsAccepted' && message === 'Required') {
          message = 'You must accept the terms and conditions'
        }
        return message
      })

      // If for some reason we couldn\'t extract detailed messages, fall back to a generic one
      if (errorMessages.length === 0) {
        errorMessages.push('Validation failed. Please review your input.')
      }
      
      toast.error(
        errorMessages.length === 1 
          ? errorMessages[0] 
          : `${errorMessages.length} validation error${errorMessages.length > 1 ? 's' : ''} found`,
        {
          description: errorMessages.join('\n'),
          duration: 5000,
          position: 'top-right',
          style: {
            maxWidth: '400px',
            whiteSpace: 'pre-line'
          }
        }
      )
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
        toast.error(result.error || 'Registration failed')
      } else {
        setSuccess(true)
        toast.success('Account created successfully! Welcome to DROMIC-IS.')
        setTimeout(() => {
          router.push('/login')
        }, 2000)
      }
    } catch (error) {
      setError('An unexpected error occurred')
      toast.error('An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  function onSubmitInvalid(errors: any) {
    const errorMessages: string[] = []
    
    // Get current step fields to validate
    let currentStepFields: string[] = []
    if (currentStep === 1) {
      currentStepFields = ['username', 'email', 'password', 'confirmPassword', 'termsAccepted']
    } else if (currentStep === 2) {
      currentStepFields = ['firstName', 'lastName', 'dateOfBirth', 'phoneNumber', 'address']
    } else if (currentStep === 3) {
      currentStepFields = ['region', 'province', 'city', 'position', 'jobTitle', 'division', 'qrtOptIn']
    }
    
    // Collect error messages only for current step fields
    currentStepFields.forEach(field => {
      if (errors[field]?.message) {
        let message = errors[field].message
        if (field === 'termsAccepted' && message === 'Required') {
          message = 'You must accept the terms and conditions'
        }
        errorMessages.push(message)
      }
    })
    
    if (errorMessages.length > 0) {
      // Display errors in a single toast
      const errorText = errorMessages.length === 1 
        ? errorMessages[0] 
        : `${errorMessages.length} validation error${errorMessages.length > 1 ? 's' : ''} found`
      
      toast.error(errorText, {
        description: errorMessages.join('\n'),
        duration: 5000,
        position: 'top-right',
        style: {
          maxWidth: '400px',
          whiteSpace: 'pre-line'
        }
      })
    }
  }

  if (success) {
    return (
      <div className="w-full space-y-4">
        <div className="bg-white border border-neutral-300 shadow-sm rounded-lg p-6 text-center">
          <div className="text-success text-lg font-semibold mb-3 leading-7">
            Registration Successful!
          </div>
          <p className="text-sm text-neutral-500 leading-6">
            Redirecting to login page...
          </p>
        </div>
      </div>
    )
  }

  const steps = [
    { number: 1, title: 'Account Information', active: currentStep >= 1 },
    { number: 2, title: 'Personal Information', active: currentStep >= 2 },
    { number: 3, title: 'Location & Work', active: currentStep >= 3 },
  ]

  return (
    <div className="w-full space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="text-center space-y-4 sm:space-y-6 pt-1 sm:pt-2">
        {/* Step Indicators */}
        <div className="flex items-center justify-center space-x-2 sm:space-x-3">
          {steps.map((step, index) => (
            <div key={step.number} className="flex items-center">
              <div className={`
                w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold transition-all duration-200
                ${step.active ? 'bg-secondary-500 text-white shadow-md' : 'bg-neutral-200 text-neutral-400 border border-neutral-300'}
              `}>
                {step.number}
              </div>
              {index < steps.length - 1 && (
                <div className={`w-8 sm:w-12 h-0.5 mx-1.5 sm:mx-2 transition-all duration-200 ${
                  currentStep > step.number ? 'bg-secondary-500' : 'bg-neutral-200'
                }`} />
              )}
            </div>
          ))}
        </div>
        
        <div className="space-y-1">
          <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-neutral-900">Create Account</h1>
          <p className="text-xs sm:text-sm lg:text-base text-neutral-600">
            Step {currentStep}: {steps[currentStep - 1].title}
          </p>
        </div>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit, onSubmitInvalid)} className="space-y-3" role="form" aria-label="Registration form">
            {error && (
              <div className="text-sm text-error bg-error/10 p-4 rounded-lg border border-error/20">
                {error}
              </div>
            )}
              
            {/* Step 1: Account Information */}
            {currentStep === 1 && (
              <div className="space-y-2">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor="username" className="text-xs sm:text-sm font-medium text-neutral-700">
                        Username
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 h-4 w-4 sm:h-5 sm:w-5" />
                          <Input 
                            id="username"
                            placeholder="e.g. john.doe or jdoe"
                            className="pl-9 sm:pl-10 h-9 sm:h-10 border-neutral-300 focus:border-secondary-500 focus:ring-2 focus:ring-secondary-700 focus:ring-opacity-20 text-neutral-900 placeholder:text-neutral-500 text-xs sm:text-sm transition-all rounded-lg"
                            autoComplete="username"
                            aria-invalid={!!form.formState.errors.username}
                            {...field} 
                          />
                        </div>
                      </FormControl>

                    </FormItem>
                  )}
                />
                  
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor="email" className="text-xs sm:text-sm font-medium text-neutral-700">
                        Email Address
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 h-4 w-4 sm:h-5 sm:w-5" />
                          <Input 
                            id="email"
                            type="email"
                            placeholder="e.g. name@agency.gov.ph"
                            className="pl-9 sm:pl-10 h-9 sm:h-10 border-neutral-300 focus:border-secondary-500 focus:ring-2 focus:ring-secondary-700 focus:ring-opacity-20 text-neutral-900 placeholder:text-neutral-500 text-xs sm:text-sm transition-all rounded-lg"
                            autoComplete="email"
                            aria-invalid={!!form.formState.errors.email}
                            {...field} 
                          />
                        </div>
                      </FormControl>
                    </FormItem>
                  )}
                />
                  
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
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            className="pl-9 sm:pl-10 pr-9 sm:pr-10 h-9 sm:h-10 border-neutral-300 focus:border-secondary-500 focus:ring-2 focus:ring-secondary-700 focus:ring-opacity-20 text-neutral-900 placeholder:text-neutral-500 text-xs sm:text-sm transition-all rounded-lg"
                            autoComplete="new-password"
                            aria-invalid={!!form.formState.errors.password}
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
                    </FormItem>
                  )}
                />
                  
                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor="confirmPassword" className="text-xs sm:text-sm font-medium text-neutral-700">
                        Confirm Password
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 h-4 w-4 sm:h-5 sm:w-5" />
                          <Input 
                            id="confirmPassword"
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="Confirm your password"
                            className="pl-9 sm:pl-10 pr-9 sm:pr-10 h-9 sm:h-10 border-neutral-300 focus:border-secondary-500 focus:ring-2 focus:ring-secondary-700 focus:ring-opacity-20 text-neutral-900 placeholder:text-neutral-500 text-xs sm:text-sm transition-all rounded-lg"
                            autoComplete="new-password"
                            aria-invalid={!!form.formState.errors.confirmPassword}
                            {...field} 
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400 hover:text-neutral-600 transition-colors"
                            aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                          >
                            {showConfirmPassword ? <EyeOff className="h-4 w-4 sm:h-5 sm:w-5" /> : <Eye className="h-4 w-4 sm:h-5 sm:w-5" />}
                          </button>
                        </div>
                      </FormControl>
                    </FormItem>
                  )}
                />
                  
                <FormField
                  control={form.control}
                  name="termsAccepted"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center space-x-1.5 sm:space-x-2 py-1">
                        <FormControl>
                          <Checkbox 
                            id="terms"
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            className="h-3.5 w-3.5 sm:h-4 sm:w-4 border-secondary-500 text-secondary-500 data-[state=checked]:bg-secondary-500 data-[state=checked]:border-secondary-500"
                          />
                        </FormControl>
                        <label htmlFor="terms" className="text-xs sm:text-sm text-neutral-700 cursor-pointer">
                          I agree to the{' '}
                          <button 
                            type="button" 
                            onClick={(e) => {
                              e.preventDefault();
                              document.getElementById('terms-modal')?.classList.remove('hidden');
                            }}
                            className="text-secondary-700 hover:text-secondary-500 font-medium hover:underline transition-colors duration-200"
                          >
                            Terms and Conditions
                          </button>
                        </label>
                      </div>
                    </FormItem>
                  )}
                />
              </div>
              )}
              
              {/* Terms and Conditions Modal */}
              <div id="terms-modal" className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 hidden">
                <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
                  <div className="p-6">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold text-neutral-900">Terms and Conditions</h3>
                      <button 
                        type="button" 
                        onClick={() => document.getElementById('terms-modal')?.classList.add('hidden')}
                        className="text-neutral-500 hover:text-neutral-700"
                      >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                    
                    <div className="prose prose-sm max-w-none text-neutral-600 mb-6">
                      <h4>DROMIC-IS Terms and Conditions</h4>
                      <p>By using this system, you agree to the following terms:</p>
                      
                      <h5>1. System Usage</h5>
                      <p>This system is provided for official disaster response operations and humanitarian aid coordination. Users must only access and use the system for legitimate disaster response purposes.</p>
                      
                      <h5>2. Data Privacy</h5>
                      <p>All personal information collected will be used solely for disaster response coordination and will be protected according to Philippine data privacy laws. You consent to the collection and processing of your data for these purposes.</p>
                      
                      <h5>3. Account Security</h5>
                      <p>You are responsible for maintaining the confidentiality of your account credentials and must immediately report any unauthorized access or security concerns to system administrators.</p>
                      
                      <h5>4. Information Accuracy</h5>
                      <p>Users must provide accurate and truthful information. Any false or misleading information may result in account suspension or termination.</p>
                      
                      <h5>5. System Compliance</h5>
                      <p>Users must comply with all applicable laws, regulations, and DSWD policies when using this system. Unauthorized use or misuse of the system may result in legal action.</p>
                      
                      <h5>6. Service Availability</h5>
                      <p>While we strive for continuous availability, the system may be temporarily unavailable for maintenance or due to technical issues. We are not liable for any losses resulting from system downtime.</p>
                    </div>
                    
                    <div className="flex justify-end space-x-3">
                      <button 
                        type="button" 
                        onClick={() => document.getElementById('terms-modal')?.classList.add('hidden')}
                        className="px-4 py-2 text-sm font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-md transition-colors"
                      >
                        Cancel
                      </button>
                      <button 
                        type="button" 
                        onClick={() => {
                          form.setValue('termsAccepted', true);
                          document.getElementById('terms-modal')?.classList.add('hidden');
                        }}
                        className="px-4 py-2 text-sm font-medium text-white bg-secondary-500 hover:bg-secondary-600 rounded-md transition-colors"
                      >
                        I Accept
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              
            {/* Step 2: Personal Information */}
            {currentStep === 2 && (
              <div className="space-y-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel htmlFor="firstName" className="text-xs sm:text-sm font-medium text-neutral-700">
                          First Name
                        </FormLabel>
                        <FormControl>
                          <Input 
                            id="firstName"
                            placeholder="e.g. Juan"
                            className="h-9 sm:h-10 border-neutral-300 focus:border-secondary-500 focus:ring-2 focus:ring-secondary-700 focus:ring-opacity-20 text-neutral-900 placeholder:text-neutral-500 text-xs sm:text-sm transition-all rounded-lg"
                            autoComplete="given-name"
                            {...field} 
                          />
                        </FormControl>

                      </FormItem>
                    )}
                  />
                    
                  <FormField
                    control={form.control}
                    name="middleName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel htmlFor="middleName" className="text-xs sm:text-sm font-medium text-neutral-700">
                          Middle Name
                        </FormLabel>
                        <FormControl>
                          <Input 
                            id="middleName"
                            placeholder="e.g. Santos (optional)"
                            className="h-9 sm:h-10 border-neutral-300 focus:border-secondary-500 focus:ring-2 focus:ring-secondary-700 focus:ring-opacity-20 text-neutral-900 placeholder:text-neutral-500 text-xs sm:text-sm transition-all rounded-lg"
                            autoComplete="additional-name"
                            {...field} 
                          />
                        </FormControl>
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
                          <FormLabel htmlFor="dateOfBirth" className="text-xs sm:text-sm font-medium text-neutral-700">
                            Date of Birth *
                          </FormLabel>
                          <FormControl>
                            <Input 
                              id="dateOfBirth"
                              type="date"
                              placeholder="Select your date of birth"
                              className="h-12 border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900 placeholder:text-neutral-500"
                              {...field} 
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="phoneNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel htmlFor="phoneNumber" className="text-xs sm:text-sm font-medium text-neutral-700">
                            Phone Number *
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500 h-5 w-5" />
                              <Input 
                                id="phoneNumber"
                                placeholder="e.g. 09123456789 or 639123456789"
                                className="pl-10 h-12 border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900 placeholder:text-neutral-500"
                                {...field} 
                              />
                            </div>
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel htmlFor="address" className="text-xs sm:text-sm font-medium text-neutral-700">
                          Complete Address *
                        </FormLabel>
                        <FormControl>
                          <Textarea 
                            id="address"
                            placeholder="e.g. 123 Main Street, Barangay Example, City"
                            className="border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900 placeholder:text-neutral-500 min-h-[80px]"
                            {...field} 
                          />
                        </FormControl>
                      </FormItem>
                    )
                  }
                  />
              </div>
              )}
              
              {/* Step 3: Location & Work Information */}
            {currentStep === 3 && (
              <div className="space-y-2">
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
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="position"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <div className="relative">
                              <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500 h-5 w-5 z-10" />
                              <Select onValueChange={field.onChange} value={field.value}>
                                <SelectTrigger aria-label="Select position" className="pl-10 h-12 w-full rounded-lg border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900 !h-12">
                                  <SelectValue placeholder="Select your position *" />
                                </SelectTrigger>
                                <SelectContent className="w-full">
                                  {userLevels.map((level) => (
                                    <SelectItem key={level.id} value={level.id} className="truncate max-w-full">
                                      <span className="truncate block">
                                        {level.position.length > 25 ? `${level.position.substring(0, 25)}...` : level.position} ({level.abbreviation})
                                      </span>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </FormControl>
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
                      </FormItem>
                      )}
                    />
                  </div>
                  
                  {/* QRT Opt-in Checkbox */}
                  <FormField
                    control={form.control}
                    name="qrtOptIn"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center space-x-2 py-2">
                          <FormControl>
                            <Checkbox 
                              id="qrtOptIn"
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              className="h-4 w-4 border-secondary-500 text-secondary-500 data-[state=checked]:bg-secondary-500 data-[state=checked]:border-secondary-500"
                            />
                          </FormControl>
                          <FormLabel htmlFor="qrtOptIn" className="text-xs sm:text-sm text-neutral-700 cursor-pointer">
                            I want to join the Quick Response Team (QRT)
                          </FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />
              </div>
              )}
              
            {/* Terms, Navigation Buttons, and Sign In Link */}
             <div className="space-y-3 pt-2">
               {/* Navigation Buttons */}
               <div className="flex gap-4">
                 {currentStep > 1 && (
                   <Button 
                     type="button" 
                     variant="outline" 
                     onClick={prevStep}
                     className="flex-1 px-4 sm:px-6 h-9 sm:h-10 text-xs sm:text-sm border-neutral-300 text-neutral-700 hover:bg-neutral-50 hover:border-neutral-400 transition-colors rounded-lg"
                   >
                     Back
                   </Button>
                 )}
                 
                 <div className={currentStep > 1 ? "flex-1" : "w-full"}>
                   {currentStep < 3 ? (
                     <Button 
                       type="button" 
                       onClick={nextStep}
                       className="w-full px-4 sm:px-6 h-9 sm:h-10 text-xs sm:text-sm bg-secondary-500 hover:bg-secondary-300 text-white transition-colors rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-secondary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                       disabled={isLoading}
                     >
                       {isLoading ? 'Processing...' : 'Next'}
                     </Button>
                   ) : (
                     <Button 
                       type="submit" 
                       className="w-full px-6 sm:px-8 h-9 sm:h-10 text-xs sm:text-sm bg-secondary-500 hover:bg-secondary-300 text-white font-medium transition-colors rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-secondary-700 disabled:opacity-50 disabled:cursor-not-allowed" 
                       disabled={isLoading}
                     >
                       {isLoading ? 'Creating Account...' : 'Create Account'}
                     </Button>
                   )}
                 </div>
               </div>
              
              {/* Sign In Link */}
              <div className="text-center">
                <p className="text-xs sm:text-sm text-neutral-600">
                  Already have an account?{' '}
                  <Link href="/login" className="text-secondary-700 hover:text-secondary-500 font-medium hover:underline transition-colors duration-200">
                    Sign in
                  </Link>
                </p>
              </div>
            </div>
        </form>
      </Form>
    </div>
  )
}