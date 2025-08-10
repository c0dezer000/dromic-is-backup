'use client'
import { QuickAccessDashboard } from '@/components/landing/quick-access-dashboard'
import { BreadcrumbNavigation } from '@/components/navigation/breadcrumb-navigation'
import { MobileNavigation } from '@/components/navigation/mobile-navigation'
import { MegaMenu } from '@/components/navigation/mega-menu'
import { SearchNavigation } from '@/components/navigation/search-navigation'
import { Button } from '@/components/ui/button'
import { Shield, ArrowUp } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useState, useEffect } from 'react'

export default function DashboardAccessPage() {
  const [showBackToTop, setShowBackToTop] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  return (
    <div className="min-h-screen bg-neutral-100">
      {/* First Header - Government Banner */}
      <div className="bg-[#1849a9] text-white py-2.5 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-start">
            <span className="flex items-center gap-2 text-sm font-normal">
              <Shield className="w-4 h-4" />
              An official website of the Republic of the Philippines
            </span>
          </div>
        </div>
      </div>

      {/* Enhanced Header with Navigation */}
      <header className="bg-white text-neutral-900 border-b border-neutral-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          {/* First Row - Logo, Department Name, and Utilities */}
          <div className="flex items-center justify-between py-4 border-b border-neutral-100">
            {/* Logo and Department Section */}
            <div className="flex items-center gap-5">
              <Link href="/">
                <Image
                  src="/DROMICIS02.png"
                  alt="DROMIC-IS Logo - Disaster Response Operations Monitoring and Information Center"
                  width={72}
                  height={72}
                  className="object-contain cursor-pointer"
                  priority
                />
              </Link>
              <div>
                <Link href="/">
                  <h1 className="text-[32px] font-bold text-neutral-900 tracking-tight cursor-pointer hover:text-[#1849a9] transition-colors">DROMIC-IS</h1>
                </Link>
                <p className="text-base text-neutral-600 font-normal">Department of Social Welfare and Development</p>
              </div>
            </div>
            
            {/* Right Side - Utilities (Sign In & Search) + Mobile Menu */}
            <div className="flex items-center gap-4">
              {/* Desktop Sign In and Search */}
              <div className="hidden lg:flex flex-col items-end gap-2">
                {/* Sign In Button */}
                <Link href="/login">
                  <Button variant="outline" className="border-[#1849a9] text-[#1849a9] hover:bg-[#1849a9] hover:text-white px-4 py-2 text-sm font-semibold rounded-md transition-all focus:outline-none focus:ring-2 focus:ring-[#1849a9] focus:ring-offset-2 cursor-pointer">
                    Sign In to DROMIC-IS
                  </Button>
                </Link>
                
                {/* Search */}
                <SearchNavigation />
              </div>
              
              {/* Mobile Navigation */}
              <MobileNavigation />
            </div>
          </div>
          
          {/* Second Row - Main Navigation Only */}
          <div className="hidden lg:flex items-center justify-center py-3">
            {/* Centered Desktop Navigation */}
            <MegaMenu />
          </div>
        </div>
      </header>

      {/* Skip Navigation Link */}
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary-500 text-white px-4 py-2 rounded-md z-50">
        Skip to main content
      </a>

      {/* Breadcrumb Navigation */}
      <BreadcrumbNavigation />

      <main id="main-content" className="flex-grow">
        {/* Page Header */}
        <section className="bg-gradient-to-br from-green-50 to-emerald-100 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h1 className="text-4xl font-bold text-neutral-900 mb-4">
                Quick Access Dashboard
              </h1>
              <p className="text-xl text-neutral-600 max-w-3xl mx-auto leading-relaxed">
                Access essential DROMIC-IS tools and services quickly. Find shortcuts to key features, reports, and administrative functions.
              </p>
            </div>
          </div>
        </section>

        {/* Quick Access Dashboard */}
        <QuickAccessDashboard />
      </main>

      {/* Footer */}
      <footer className="bg-neutral-800 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-neutral-400 text-sm">
              © 2024 Department of Social Welfare and Development. All rights reserved.
            </p>
            <p className="text-neutral-500 text-xs mt-1">
              Republic of the Philippines | Official Government Website
            </p>
          </div>
        </div>
      </footer>

      {/* Back to Top Button */}
      {showBackToTop && (
        <button
          onClick={scrollToTop}
          className="fixed right-6 bottom-6 bg-[#1849a9] text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition-all duration-300 hover:scale-110 z-50"
          aria-label="Back to top"
        >
          <ArrowUp className="w-6 h-6" />
        </button>
      )}
    </div>
  )
}