import { z } from 'zod'

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email or username is required')
    .refine(
      (value) => {
        // Check if it's a valid email or username (alphanumeric + underscore/dot)
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        const usernameRegex = /^[a-zA-Z0-9._]{3,30}$/
        return emailRegex.test(value) || usernameRegex.test(value)
      },
      {
        message: 'Please enter a valid email address or username (3-30 characters, letters, numbers, dots, and underscores only)'
      }
    ),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters long')
    .max(128, 'Password must not exceed 128 characters')
    .refine(
      (password) => {
        // Check for at least one uppercase, one lowercase, one number
        const hasUppercase = /[A-Z]/.test(password)
        const hasLowercase = /[a-z]/.test(password)
        const hasNumber = /\d/.test(password)
        return hasUppercase && hasLowercase && hasNumber
      },
      {
        message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
      }
    ),
})

export const registerSchema = z.object({
  // Step 1: Account Information
  username: z.string().min(3, 'Username must be at least 3 characters').max(50),
  email: z.string().email('Invalid email address').max(50),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must not exceed 128 characters')
    .refine(
      (password) => {
        const hasUppercase = /[A-Z]/.test(password)
        const hasLowercase = /[a-z]/.test(password)
        const hasNumber = /\d/.test(password)
        const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
        return hasUppercase && hasLowercase && hasNumber && hasSpecialChar
      },
      {
        message: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
      }
    ),
  confirmPassword: z.string(),
  
  // Step 2: Personal Information
  firstName: z.string().min(1, 'First name is required').max(30),
  middleName: z.string().max(30).optional(),
  lastName: z.string().min(1, 'Last name is required').max(30),
  nameExt: z.string().max(10).optional(),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  phoneNumber: z.string()
    .regex(/^((09\d{9})|(63\d{10}))$/, 'Phone number must start with 09 or 63 and be 11-12 digits')
    .optional(),
  address: z.string().min(1, 'Complete address is required'),
  
  // Step 3: Location & Work Information
  region: z.string().min(1, 'Region is required').max(50),
  province: z.string().min(1, 'Province is required').max(50),
  city: z.string().min(1, 'City/Municipality is required').max(50),
  position: z.string().min(1, 'Position is required'),
  jobTitle: z.string().max(100).optional(),
  division: z.string().max(100).optional(),
  qrtOptIn: z.boolean().default(false),
  
  // Terms acceptance
  termsAccepted: z.boolean().refine(val => val === true, {
    message: 'You must accept the terms and conditions'
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})

// Step schemas for multi-step form
export const step1Schema = registerSchema.pick({
  username: true,
  email: true,
  password: true,
  confirmPassword: true,
  termsAccepted: true,
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})

export const step2Schema = registerSchema.pick({
  firstName: true,
  middleName: true,
  lastName: true,
  nameExt: true,
  dateOfBirth: true,
  phoneNumber: true,
  address: true,
}).refine((data) => {
  if (!data.dateOfBirth) return true
  const birthDate = new Date(data.dateOfBirth)
  const today = new Date()
  const age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    return age - 1 >= 18
  }
  return age >= 18
}, {
  message: 'You must be 18 years or older to register',
  path: ['dateOfBirth'],
})

export const step3Schema = registerSchema.pick({
  region: true,
  province: true,
  city: true,
  position: true,
  jobTitle: true,
  division: true,
  qrtOptIn: true,
})

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>