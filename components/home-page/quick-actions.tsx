'use client'

import { useRouter } from 'next/navigation'
import { 
  AlertTriangle,
  Users,
  Shield,
  FileText,
  MapPin,
  Settings,
  BarChart3,
  Plus,
  Search,
  Bell,
  Download
} from 'lucide-react'

interface QuickActionsProps {
  userLevel?: {
    position?: string | null
  } | null
  isCompact?: boolean
}

export function QuickActions({ userLevel, isCompact = false }: QuickActionsProps) {
  const router = useRouter()

  // Define actions based on user level
  const getAllActions = () => {
    const baseActions = [
      {
        title: 'Incident Management',
        description: 'Report and manage disaster incidents',
        icon: AlertTriangle,
  href: '/dashboard/incident-management',
        color: 'bg-red-50 border-red-200 text-red-700',
        buttonColor: 'bg-red-600 hover:bg-red-700',
        badge: 'Critical',
        badgeColor: 'bg-red-100 text-red-800'
      },
      {
        title: 'View Reports',
        description: 'Access incident and response reports',
        icon: FileText,
        href: '/dashboard/reports',
        color: 'bg-blue-50 border-blue-200 text-blue-700',
        buttonColor: 'bg-blue-600 hover:bg-blue-700',
        badge: 'Reports',
        badgeColor: 'bg-blue-100 text-blue-800'
      },
      {
        title: 'Resource Directory',
        description: 'Find evacuation centers and resources',
        icon: MapPin,
        href: '/dashboard/resources',
        color: 'bg-green-50 border-green-200 text-green-700',
        buttonColor: 'bg-green-600 hover:bg-green-700',
        badge: 'Resources',
        badgeColor: 'bg-green-100 text-green-800'
      },
      {
        title: 'News & Updates',
        description: 'Latest disaster response updates',
        icon: Bell,
        href: '/news',
        color: 'bg-purple-50 border-purple-200 text-purple-700',
        buttonColor: 'bg-purple-600 hover:bg-purple-700',
        badge: 'Updates',
        badgeColor: 'bg-purple-100 text-purple-800'
      }
    ]

    const adminActions = [
      {
        title: 'User Management',
        description: 'Manage system users and permissions',
        icon: Users,
        href: '/dashboard/users',
        color: 'bg-indigo-50 border-indigo-200 text-indigo-700',
        buttonColor: 'bg-indigo-600 hover:bg-indigo-700',
        badge: 'Admin',
        badgeColor: 'bg-indigo-100 text-indigo-800'
      },
      {
        title: 'QRT Profiles',
        description: 'Manage Quick Response Team members',
        icon: Shield,
        href: '/dashboard/qrt-profiles',
        color: 'bg-orange-50 border-orange-200 text-orange-700',
        buttonColor: 'bg-orange-600 hover:bg-orange-700',
        badge: 'QRT',
        badgeColor: 'bg-orange-100 text-orange-800'
      },
      {
        title: 'System Analytics',
        description: 'View comprehensive system reports',
        icon: BarChart3,
        href: '/dashboard/analytics',
        color: 'bg-teal-50 border-teal-200 text-teal-700',
        buttonColor: 'bg-teal-600 hover:bg-teal-700',
        badge: 'Analytics',
        badgeColor: 'bg-teal-100 text-teal-800'
      },
      {
        title: 'System Settings',
        description: 'Configure system parameters',
        icon: Settings,
        href: '/dashboard/settings',
        color: 'bg-gray-50 border-gray-200 text-gray-700',
        buttonColor: 'bg-gray-600 hover:bg-gray-700',
        badge: 'Config',
        badgeColor: 'bg-gray-100 text-gray-800'
      }
    ]

    // Return actions based on user level
    const position = userLevel?.position?.toLowerCase()
    if (position === 'admin' || position === 'national' || position === 'regional') {
      return [...baseActions, ...adminActions]
    }
    
    return baseActions
  }

  const quickActions = [
    {
      title: 'Report Incident',
      description: 'Quickly report a new incident',
      icon: Plus,
  action: () => router.push('/dashboard/incident-management'),
      color: 'bg-red-600 hover:bg-red-700 text-white'
    },
    {
      title: 'Search Resources',
      description: 'Find evacuation centers',
      icon: Search,
      action: () => router.push('/dashboard/resources'),
      color: 'bg-blue-600 hover:bg-blue-700 text-white'
    },
    {
      title: 'Export Data',
      description: 'Download reports and data',
      icon: Download,
      action: () => {
        // Handle export functionality
        console.log('Export data clicked')
      },
      color: 'bg-green-600 hover:bg-green-700 text-white'
    }
  ]

  const actions = getAllActions()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">Quick Actions</h2>
          <p className="text-sm text-gray-600">Shortcuts to key features</p>
        </div>
        <div className="px-3 py-1 bg-blue-50 rounded-xl border border-blue-100">
          <span className="text-xs font-medium text-blue-700">{actions.length} Available</span>
        </div>
      </div>

      {/* Quick Action Buttons - Minimal Design */}
      <div className="grid grid-cols-1 gap-3 mb-6">
        {quickActions.slice(0, 4).map((action, index) => {
          const IconComponent = action.icon
          return (
            <button
              key={index}
              onClick={action.action}
              className="group w-full p-4 bg-white hover:bg-gray-50 rounded-2xl border border-gray-100 hover:border-gray-200 transition-all duration-300 hover:shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className={`p-2.5 rounded-xl ${action.color} group-hover:scale-105 transition-transform duration-200`}>
                  <IconComponent className="w-5 h-5" />
                </div>
                <div className="flex-1 text-left">
                  <div className="font-semibold text-gray-900 mb-1">{action.title}</div>
                  <div className="text-xs text-gray-500">{action.description}</div>
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <div className="w-6 h-6 bg-gray-100 rounded-lg flex items-center justify-center">
                    <svg className="w-3 h-3 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {/* Main Actions Grid - Minimal Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {actions.slice(0, 4).map((action, index) => {
          const IconComponent = action.icon
          
          return (
            <div
              key={index}
              onClick={() => router.push(action.href)}
              className="group cursor-pointer bg-white hover:bg-gray-50 rounded-2xl p-5 border border-gray-100 hover:border-gray-200 transition-all duration-300 hover:shadow-sm"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl ${action.color} group-hover:scale-105 transition-transform duration-200`}>
                  <IconComponent className="w-6 h-6" />
                </div>
                <div className={`px-2 py-1 rounded-lg text-xs font-medium ${action.badgeColor}`}>
                  {action.badge}
                </div>
              </div>
              
              <div className="space-y-2">
                <h3 className="font-semibold text-gray-900 text-lg">
                  {action.title}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {action.description}
                </p>
              </div>
              
              <div className="mt-4 pt-3 border-t border-gray-50">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-500">Click to access</span>
                  <div className="opacity-0 group-hover:opacity-100 transition-all duration-200 transform group-hover:translate-x-1">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Emergency Contact Card - Minimal Design */}
      <div className="mt-8 p-6 bg-gradient-to-br from-red-50/80 via-white to-red-50/80 rounded-2xl border border-red-100/50">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-red-100 rounded-xl">
            <AlertTriangle className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <h3 className="font-bold text-red-900">Emergency Contacts</h3>
            <p className="text-xs text-red-700">24/7 available hotlines</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: 'NDRRMC Hotline', number: '911 / (02) 8911-1406' },
            { title: 'Philippine Red Cross', number: '143 / (02) 8527-0000' },
            { title: 'PAGASA Weather', number: '(02) 8284-0800' }
          ].map((contact, index) => (
            <div key={index} className="p-3 bg-white/60 rounded-xl border border-red-100/50">
              <p className="font-semibold text-red-900 text-sm mb-1">{contact.title}</p>
              <p className="text-red-700 text-xs font-medium">{contact.number}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
