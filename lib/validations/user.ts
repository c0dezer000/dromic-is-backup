import { z } from 'zod'

export const userProfileSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(30),
  lastName: z.string().min(1, 'Last name is required').max(30),
  email: z.string().email('Invalid email format'),
  phoneNumber: z.string().optional(),
  region: z.string().min(1, 'Region is required'),
  province: z.string().min(1, 'Province is required'),
  city: z.string().min(1, 'City is required'),
  barangay: z.string().optional(),
  jobTitle: z.string().optional(),
  division: z.string().optional(),
})

export type UserProfile = z.infer<typeof userProfileSchema>