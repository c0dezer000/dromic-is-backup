'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { User, Settings, LogOut, Menu, X, ChevronDown } from 'lucide-react'

interface UserLevel {
  id: string
  position?: string | null
}

interface DashboardNavProps {
  user: {
    name?: string | null
    email?: string | null
    userLevel?: UserLevel | null
  }
}

const navigation = [
  { name: 'Home', href: '/dashboard/home' },
  { name: 'Response & Incidents', href: '/dashboard/incident-management' },
  { name: 'Dashboard', href: '/dashboard' },
  { name: 'Profile', href: '/dashboard/profile' },
  { name: 'Account Management', href: '/dashboard/account-management', adminOnly: true },
  { name: 'Users', href: '/dashboard/users', adminOnly: true },
]

export function DashboardNav({ user }: DashboardNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [incidentHoverOpen, setIncidentHoverOpen] = useState(false)
  const [incidentPinned, setIncidentPinned] = useState(false)
  const [mobileIncidentOpen, setMobileIncidentOpen] = useState(false)
  const pathname = usePathname()
  const incidentMenuRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    function handleDocClick(e: MouseEvent) {
      if (!incidentMenuRef.current) return
      if (incidentPinned && !incidentMenuRef.current.contains(e.target as Node)) {
        setIncidentPinned(false)
      }
    }
    document.addEventListener('click', handleDocClick)
    return () => document.removeEventListener('click', handleDocClick)
  }, [incidentPinned])
  
  // Updated to include 'Admin' as well as 'National' and 'Regional'
  const isAdmin = user.userLevel?.position === 'National' || 
                  user.userLevel?.position === 'Regional' ||
                  user.userLevel?.position === 'Admin'

  const filteredNavigation = navigation.filter(item => 
    !item.adminOnly || isAdmin
  )

  const incidentChildren = [
  { name: 'Incident Management', href: '/dashboard/incident-management' },
  { name: 'Evacuation Center Management', href: '/dashboard/evacuation' },
  ]

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <Link href="/dashboard" className="text-xl font-bold text-gray-900">
                DROMIC-IS
              </Link>
            </div>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8 items-center">
              {filteredNavigation.map((item) => {
                // Render the Response & Incidents dropdown
                if (item.href === '/dashboard/incident-management') {
                  // Desktop: open on hover; clicking the trigger pins (keeps open) until user clicks outside
                  const open = incidentHoverOpen || incidentPinned
                  return (
                    <div
                      key={item.name}
                      ref={incidentMenuRef}
                      onMouseEnter={() => setIncidentHoverOpen(true)}
                      onMouseLeave={() => setIncidentHoverOpen(false)}
                      className="relative"
                    >
                      <button
                        onClick={(e) => {
                          // toggle pinned state; prevent the document click handler from immediately closing
                          e.stopPropagation()
                          setIncidentPinned((v) => !v)
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            setIncidentPinned((v) => !v)
                          }
                        }}
                        className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                          (pathname === item.href || incidentChildren.some(c => pathname.startsWith(c.href)))
                            ? 'border-blue-500 text-gray-900'
                            : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                        }`}
                        aria-expanded={open}
                        aria-haspopup="true"
                      >
                        <span>{item.name}</span>
                        <ChevronDown className={`ml-1 h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
                      </button>

                      {/* Dropdown panel */}
                      {open && (
                        <div className="absolute left-0 mt-2 w-56 bg-white border rounded-md shadow-lg z-50">
                          <div className="py-1">
                            <div className="px-3 py-2 text-xs text-muted-foreground font-medium">Response &amp; Incidents</div>
                            <div className="border-t" />
                            {incidentChildren.map((child) => (
                              <Link
                                key={child.name}
                                href={child.href}
                                onClick={() => { setIncidentPinned(false); setIncidentHoverOpen(false) }}
                                className={`block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50`}
                              >
                                {child.name}
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                }

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                      pathname === item.href
                        ? 'border-blue-500 text-gray-900'
                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                    }`}
                  >
                    {item.name}
                  </Link>
                )
              })}
            </div>
          </div>
          
          <div className="hidden sm:ml-6 sm:flex sm:items-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <User className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user.email}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user.userLevel?.position || 'No position assigned'}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/profile">
                    <Settings className="mr-2 h-4 w-4" />
                    Profile Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => signOut({ callbackUrl: '/login' })}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          
          <div className="-mr-2 flex items-center sm:hidden">
            <Button
              variant="ghost"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
            >
              {mobileMenuOpen ? (
                <X className="block h-6 w-6" />
              ) : (
                <Menu className="block h-6 w-6" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="sm:hidden">
          <div className="pt-2 pb-3 space-y-1">
            {filteredNavigation.map((item) => {
              // Special-case the Response & Incidents entry to be expandable in mobile
              if (item.href === '/dashboard/incident-management') {
                return (
                  <div key={item.name} className="space-y-1">
                    <button
                      onClick={() => setMobileIncidentOpen((v) => !v)}
                      className={`w-full flex items-center justify-between pl-3 pr-4 py-2 border-l-4 text-base font-medium ${
                        (pathname === item.href || incidentChildren.some(c => pathname.startsWith(c.href)))
                          ? 'bg-blue-50 border-blue-500 text-blue-700'
                          : 'border-transparent text-gray-500 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700'
                      }`}
                    >
                      <span>{item.name}</span>
                      <ChevronDown className={`ml-2 h-4 w-4 transition-transform ${mobileIncidentOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {mobileIncidentOpen && (
                      <div className="space-y-1">
                        {incidentChildren.map((child) => (
                          <Link
                            key={child.name}
                            href={child.href}
                            className={`block pl-6 pr-4 py-2 text-base font-medium text-gray-700 hover:bg-gray-50`}
                            onClick={() => { setMobileMenuOpen(false); setMobileIncidentOpen(false) }}
                          >
                            {child.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )
              }

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${
                    pathname === item.href
                      ? 'bg-blue-50 border-blue-500 text-blue-700'
                      : 'border-transparent text-gray-500 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700'
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.name}
                </Link>
              )
            })}
          </div>
          <div className="pt-4 pb-3 border-t border-gray-200">
            <div className="flex items-center px-4">
              <div className="flex-shrink-0">
                <User className="h-8 w-8 text-gray-400" />
              </div>
              <div className="ml-3">
                <div className="text-base font-medium text-gray-800">{user.name}</div>
                <div className="text-sm font-medium text-gray-500">{user.email}</div>
                <div className="text-sm font-medium text-gray-500">{user.userLevel?.position || 'No position assigned'}</div>
              </div>
            </div>
            <div className="mt-3 space-y-1">
              <Link
                href="/dashboard/profile"
                className="block px-4 py-2 text-base font-medium text-gray-500 hover:text-gray-800 hover:bg-gray-100"
                onClick={() => setMobileMenuOpen(false)}
              >
                Profile Settings
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="block w-full text-left px-4 py-2 text-base font-medium text-gray-500 hover:text-gray-800 hover:bg-gray-100"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}