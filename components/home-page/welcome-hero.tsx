'use client'

import { 
  Clock, 
  MapPin, 
  Shield,
  Sun,
  Moon
} from 'lucide-react'

interface User {
  id?: string
  username?: string | null
  email?: string | null
  userLevel?: {
    position?: string | null
  } | null
}

interface WelcomeHeroProps {
  user: User
}

export function WelcomeHero({ user }: WelcomeHeroProps) {
  const currentTime = new Date()
  const currentHour = currentTime.getHours()
  
  // Determine greeting based on time
  const getGreeting = () => {
    if (currentHour < 12) return { text: 'Good morning', icon: Sun }
    if (currentHour < 18) return { text: 'Good afternoon', icon: Sun }
    return { text: 'Good evening', icon: Moon }
  }

  const greeting = getGreeting()
  const GreetingIcon = greeting.icon

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="flex items-center gap-4">
        <div className="p-2 bg-gray-100 rounded-lg">
          <GreetingIcon className="w-6 h-6 text-gray-700" />
        </div>
        <div className="flex-1">
          <h1 className="text-xl font-semibold text-gray-900">
            {greeting.text}, {user.username || 'User'}!
          </h1>
          <p className="text-gray-600 text-sm">
            Welcome to DROMIC Information System
          </p>
        </div>
        
        {/* User info on the right */}
        <div className="flex items-center gap-6 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span>{currentTime.toLocaleDateString('en-US', { 
              weekday: 'short',
              month: 'short',
              day: 'numeric'
            })}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            <span>Philippines</span>
          </div>
          {user.userLevel?.position && (
            <div className="flex items-center gap-2 px-3 py-1 bg-gray-100 rounded-full">
              <Shield className="w-4 h-4" />
              <span className="font-medium">{user.userLevel.position}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
