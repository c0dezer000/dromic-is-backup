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
  // userLevel in the DB is numeric; keep it optional and typed safely
  userLevel?: number | string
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

  // Location data for chained selects (PSGC)
  const [regions, setRegions] = useState<any[]>([])
  const [provinces, setProvinces] = useState<any[]>([])
  const [cities, setCities] = useState<any[]>([])
  const [filteredProvinces, setFilteredProvinces] = useState<any[]>([])
  const [filteredCities, setFilteredCities] = useState<any[]>([])
  const [locationsLoading, setLocationsLoading] = useState(true)
  
  // Load PSGC data using fetch (same approach as AddBarangayForm)
  useEffect(() => {
  const base = '/psgc'
  // Try multiple URL variants to avoid dev-server path issues (origin-prefixed, absolute, relative)
    const read = async (path: string) => {
      const candidates = []
      try {
        if (typeof window !== 'undefined' && window.location && window.location.origin) {
          candidates.push(`${window.location.origin}${path.startsWith('/') ? path : '/' + path}`)
        }
      } catch (_) {}
      candidates.push(path.startsWith('/') ? path : '/' + path)
      candidates.push(path.replace(/^\//, ''))

      for (const url of candidates) {
        try {
          const res = await fetch(url)
          if (!res.ok) {
            console.debug('PSGC fetch not OK', { url, status: res.status })
            continue
          }
          const json = await res.json().catch(() => null)
          if (Array.isArray(json) && json.length > 0) {
            console.debug('PSGC read success', { url, length: json.length })
            return json
          }
          // If the file exists but is empty array, continue to try next
        } catch (e) {
          console.debug('PSGC fetch failed for', url, e)
          continue
        }
      }
      console.warn('PSGC read: no data found for', path, 'tried', candidates)
      return []
    }

    const normalize = (items: any[], codeKeys: string[], nameKeys: string[], parentKeys: string[] = []) => {
      return (items || []).map((it: any) => {
        const find = (cands: string[]) => {
          for (const k of cands) if (it[k] !== undefined) return it[k]
          return undefined
        }
        const code = find(codeKeys) ?? find(['code', 'psgc_id', 'psgc']) ?? undefined
        const name = find(nameKeys) ?? find(['name']) ?? undefined
        let parent = ''
        if (parentKeys.length) {
          parent = (find(parentKeys) ?? '')
        } else if (code) {
          const lvl = (it.geographic_level || it.geographicLevel || '').toString().toLowerCase()
          const c = String(code)
          if (lvl.startsWith('reg')) {
            parent = ''
          } else if (lvl.startsWith('prov')) {
            parent = c.slice(0,2) + '00000000'
          } else if (lvl.startsWith('city') || lvl.startsWith('mun') || lvl.startsWith('m')) {
            parent = c.slice(0,4) + '000000'
          } else if (lvl.startsWith('bgy') || lvl.startsWith('barangay')) {
            parent = c.slice(0,7) + '000'
          }
        }
        const cleanCode = code ? String(code).trim() : ''
        const cleanName = name ? String(name).trim() : ''
        return { code: cleanCode, name: cleanName, parent: parent ? String(parent).trim() : '' }
      }).filter((x: any) => x.code && x.name)
    }

    Promise.all([
      // read directly from the public/psgc JSON files (client-side)
      read(`${base}/region.json`),
      read(`${base}/province.json`),
      // prefer psgc_city_1q23 but fallback to municipal-city
      read(`${base}/psgc_city_1q23.json`).then(d => (Array.isArray(d) && d.length) ? d : read(`${base}/municipal-city.json`)).catch(() => [])
    ])
      .then(([regionData, provinceData, cityData]) => {
        try {
          const regs = normalize(regionData, ['region_code', 'regioncode', 'psgc_id', 'code'], ['region_name', 'name', 'region']).sort((a: any,b: any) => a.name.localeCompare(b.name))
          const provs = normalize(provinceData, ['province_code', 'provincecode', 'psgc_id', 'code'], ['province_name', 'name', 'province'])
          const cits = normalize(cityData, ['city_code', 'citycode', 'psgc_id', 'code'], ['city_name', 'name', 'city_municipality', 'city'])
          setRegions(regs)
          setProvinces(provs)
          setCities(cits)
          console.info('PSGC loaded (register):', { regions: regs.length, provinces: provs.length, cities: cits.length })
          // show small samples for debugging
          console.debug('PSGC sample (regions)', regs.slice(0,6))
          console.debug('PSGC sample (provinces)', provs.slice(0,6))
          console.debug('PSGC sample (cities)', cits.slice(0,6))

          // Pre-filter if form has preset values
          const initialRegion = form.getValues().region
          const initialProvince = form.getValues().province
          if (initialRegion) {
            const prefix = String(initialRegion).slice(0,2)
            const opts = provs.filter((p: any) => String(p.code || '').startsWith(prefix))
            setFilteredProvinces(opts)
            if ((opts || []).length === 0) {
              const cityOpts = cits.filter((c: any) => String(c.code || '').startsWith(prefix))
              setFilteredCities(cityOpts)
            }
          }
          if (initialProvince) {
            const prefix = String(initialProvince).slice(0,4)
            const opts = cits.filter((c: any) => String(c.code || '').startsWith(prefix))
            setFilteredCities(opts)
          }
        } catch (e) {
          console.error('PSGC normalize failed', e)
        }
      })
      .catch(e => {
        console.error('Failed to load PSGC data', e)
      })
    .finally(async () => {
      // last-resort: if regions ended up empty, try the public/psgc file explicitly
      try {
        if (!regions || regions.length === 0) {
          const fallback = await read(`${base}/region.json`)
          if (Array.isArray(fallback) && fallback.length) {
            const regs = normalize(fallback, ['region_code', 'regioncode', 'psgc_id', 'code'], ['region_name', 'name', 'region']).sort((a: any,b: any) => a.name.localeCompare(b.name))
            setRegions(regs)
            console.info('PSGC fallback loaded regions from /psgc/region.json', regs.length)
          }
        }
      } catch (e) {
        console.debug('PSGC fallback failed', e)
      }
      setLocationsLoading(false)
    })
  }, [])

  const handleRegionChange = (code: string) => {
    // clear dependent form fields
    form.setValue('province', '')
    form.setValue('city', '')
    setFilteredProvinces([])
    setFilteredCities([])
    if (!code) return
    
    // Filter client-side by constructing expected region parent code and matching
    try {
      const prefix = String(code).slice(0,2)
      console.debug('provinces sample', provinces.slice(0,6).map(p=>({code:p.code,name:p.name,parent:p.parent})))
      const opts = provinces.filter((p: any) => String(p.code || '').startsWith(prefix))
      console.debug('handleRegionChange', { region: code, prefix, provinces: provinces.length, matches: opts.length })
      setFilteredProvinces(opts)
      if ((opts || []).length === 0) {
        // Region has no provinces (e.g., NCR) — load cities directly under region
        const cityOpts = cities.filter((c: any) => String(c.code || '').startsWith(prefix))
        console.debug('region has no provinces, loading region-level cities', { region: code, prefix, cityMatches: cityOpts.length })
        setFilteredCities(cityOpts)
      } else {
        setFilteredCities([])
      }
    } catch (e) {
      console.warn('handleRegionChange fallback', e)
      const opts = provinces.filter((p: any) => p.parent === code || String(p.code || '').startsWith(String(code).slice(0,2)))
      setFilteredProvinces(opts)
    }
  }

  const handleProvinceChange = (code: string) => {
    // clear dependent city field
    form.setValue('city', '')
    setFilteredCities([])
    if (!code) return
    
    try {
      const prefix = String(code).slice(0,4)
      console.debug('cities sample', cities.slice(0,6).map(c=>({code:c.code,name:c.name,parent:c.parent})))
      const opts = cities.filter((c: any) => String(c.code || '').startsWith(prefix))
      console.debug('handleProvinceChange', { province: code, prefix, cities: cities.length, matches: opts.length })
      setFilteredCities(opts)
    } catch (e) {
      console.warn('handleProvinceChange fallback', e)
      const opts = cities.filter((c: any) => c.parent === code || String(c.code || '').startsWith(String(code).slice(0,4)))
      setFilteredCities(opts)
    }
  }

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
      // For regions that have no provinces (e.g., NCR), the province field should not be required.
      // Decide at runtime whether province is required by checking filteredProvinces for the selected region.
      const selectedRegion = form.getValues().region
      const provinceRequired = Boolean(selectedRegion) ? (filteredProvinces.length > 0) : true

      if (provinceRequired) {
        schemaToValidate = step3Schema
        fieldsToValidate = ['region', 'province', 'city', 'position', 'jobTitle', 'division', 'qrtOptIn']
      } else {
        // Omit province from validation when there are no provinces for the selected region.
        schemaToValidate = step3Schema.omit({ province: true })
        fieldsToValidate = ['region', 'city', 'position', 'jobTitle', 'division', 'qrtOptIn']
      }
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
      // Extract zod-like issues and show a concise toast
      const safeError = (result as any).error
      const issues = Array.isArray(safeError?.issues) ? safeError.issues : (Array.isArray(safeError?.errors) ? safeError.errors : [])
      const messages = issues.map((err: any) => {
        let message = err?.message || 'Invalid input'
        if (err?.path?.[0] === 'termsAccepted' && message === 'Required') {
          message = 'You must accept the terms and conditions'
        }
        return message
      })

      const toastText = messages.length === 0 ? 'Validation failed. Please review your input.' : (messages.length === 1 ? messages[0] : `${messages.length} validation errors found`)
      toast.error(toastText, {
        description: messages.join('\n'),
        duration: 5000,
        position: 'top-right',
        style: { maxWidth: '400px', whiteSpace: 'pre-line' }
      })
      return
    }

  }

  // Navigate to previous step
  function prevStep() {
    setCurrentStep(s => Math.max(1, s - 1))
    const current = form.getValues()
    setStepData(prev => ({ ...prev, ...current }))
  }

  // Final form submission handler
  async function onSubmit(values: RegisterInput) {
    if (isLoading) return
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      const json = await response.json().catch(() => ({}))
      if (!response.ok) {
        const err = json?.error || 'Registration failed'
        toast.error(err)
        setError(err)
        return
      }
      toast.success('Account created. Redirecting...')
      setSuccess(true)
      setTimeout(() => router.push('/login'), 800)
    } catch (e) {
      console.error('Registration error:', e)
      toast.error('Unexpected error during registration')
      setError('Unexpected error during registration')
    } finally {
      setIsLoading(false)
    }
  }

  function onSubmitInvalid(errors: any) {
    const firstError = Object.values(errors)[0] as any
    if (firstError?.message) {
      toast.error(firstError.message)
    } else {
      toast.error('Please correct the highlighted fields and try again.')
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
              {/* non-clickable step indicator - visual only */}
              <div
                className={`
                  w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold transition-all duration-200
                  ${step.active ? 'bg-secondary-500 text-white shadow-md' : 'bg-neutral-200 text-neutral-400 border border-neutral-300'}
                `}
                aria-hidden={true}
              >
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
                
                  <div className="grid grid-cols-1 gap-4">
                    <FormField
                      control={form.control}
                      name="region"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <div className="relative">
                              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500 h-5 w-5" />
                              <Select value={field.value} onValueChange={(v) => { field.onChange(v); handleRegionChange(v); }}>
                                <SelectTrigger className="pl-10 h-12 border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900">
                                  <SelectValue placeholder="Select Region *" />
                                </SelectTrigger>
                                <SelectContent>
                                  {locationsLoading ? (
                                    <SelectItem value="__placeholder_loading_region" disabled>Loading regions...</SelectItem>
                                  ) : regions.length === 0 ? (
                                    <SelectItem value="__placeholder_no_regions" disabled>No regions found</SelectItem>
                                  ) : (
                                    regions.map((r) => (
                                      <SelectItem key={r.code} value={r.code}>{r.name}</SelectItem>
                                    ))
                                  )}
                                </SelectContent>
                              </Select>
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
                            <Select value={field.value} onValueChange={(v) => { field.onChange(v); handleProvinceChange(v); }}>
                              <SelectTrigger className="h-12 border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900">
                                <SelectValue placeholder="Select Province *" />
                              </SelectTrigger>
                              <SelectContent>
                                {locationsLoading ? (
                                  <SelectItem value="__placeholder_loading_province" disabled>Loading provinces...</SelectItem>
                                ) : form.getValues().region ? (
                                  filteredProvinces.length === 0 ? (
                                    <SelectItem value="__placeholder_no_province" disabled>No provinces for selected region</SelectItem>
                                  ) : (
                                    filteredProvinces.map((p) => (
                                      <SelectItem key={p.code} value={p.code}>{p.name}</SelectItem>
                                    ))
                                  )
                                ) : provinces.length === 0 ? (
                                  <SelectItem value="__placeholder_no_province" disabled>No provinces found</SelectItem>
                                ) : (
                                  provinces.map((p) => (
                                    <SelectItem key={p.code} value={p.code}>{p.name}</SelectItem>
                                  ))
                                )}
                              </SelectContent>
                            </Select>
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 gap-4">
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Select value={field.value} onValueChange={(v) => field.onChange(v)}>
                              <SelectTrigger className="h-12 border-neutral-300 focus:border-dromic-blue-500 focus:ring-2 focus:ring-dromic-blue-500/20 text-neutral-900">
                                <SelectValue placeholder="Select City/Municipality *" />
                              </SelectTrigger>
                              <SelectContent>
                                {locationsLoading ? (
                                  <SelectItem value="__placeholder_loading_city" disabled>Loading cities...</SelectItem>
                                ) : ((filteredCities.length ? filteredCities : cities).length === 0 ? (
                                  <SelectItem value="__placeholder_select_parent" disabled>Select province/region first</SelectItem>
                                ) : (
                                  (filteredCities.length ? filteredCities : cities).map((c) => (
                                    <SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>
                                  ))
                                ))}
                              </SelectContent>
                            </Select>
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
                                  {userLevels.length === 0 ? (
                                    <SelectItem value="__placeholder_no_positions" disabled>No positions found</SelectItem>
                                  ) : (
                                    userLevels.map((level) => (
                                      <SelectItem key={level.id} value={level.id} className="truncate max-w-full">
                                        <span className="truncate block">
                                          {level.position.length > 25 ? `${level.position.substring(0, 25)}...` : level.position} ({level.abbreviation})
                                        </span>
                                      </SelectItem>
                                    ))
                                  )}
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