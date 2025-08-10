'use client'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Shield, Users, BarChart3, MapPin, Activity, AlertTriangle, Clock, Database, Globe, Zap, HeartHandshake, ExternalLink, Phone, Mail, Menu, ChevronRight, X, CheckCircle, Lock, ArrowUp } from 'lucide-react'
import { useState, useEffect } from 'react'
import { HeroSlideshow } from '@/components/landing/hero-slideshow'
import { StatsDashboard } from '@/components/landing/stats-dashboard'
// Removed RegionalNewsSection and QuickAccessDashboard - moved to separate pages
import { MobileNavigation } from '@/components/navigation/mobile-navigation'
import { MegaMenu } from '@/components/navigation/mega-menu'
import { SearchNavigation } from '@/components/navigation/search-navigation'
import { BreadcrumbNavigation } from '@/components/navigation/breadcrumb-navigation'
import { slideshowData } from '@/lib/data/slideshow-data'

export default function Home() {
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
              <Image
                src="/DROMICIS02.png"
                alt="DROMIC-IS Logo - Disaster Response Operations Monitoring and Information Center"
                width={72}
                height={72}
                className="object-contain"
                priority
              />
              <div>
                <h1 className="text-[32px] font-bold text-neutral-900 tracking-tight">DROMIC-IS</h1>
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
        {/* Hero Section - Enhanced with Slideshow */}
        <section className="relative bg-neutral-100 text-neutral-900 overflow-hidden">
          {/* Hero Slideshow */}
          <div className="mb-8">
            <HeroSlideshow 
              slides={slideshowData}
              autoAdvanceInterval={6000}
              className="mx-4 sm:mx-6 lg:mx-8 mt-4"
            />
          </div>
          
          {/* Mission Statement */}
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
            <div className="text-center space-y-6">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl text-neutral-900">
                Disaster Response Operations
                <span className="block text-neutral-700">Monitoring & Information Center</span>
              </h2>
              <p className="text-xl text-neutral-600 leading-relaxed max-w-4xl mx-auto">
                DROMIC serves as the official Virtual Operations Center of the Department of Social Welfare and Development (DSWD) Philippines, operating under the Disaster Response Assistance and Management Bureau (DReAMB). As Vice Chair for Response and Early Recovery Pillar of the National Disaster Risk Reduction and Management Council (NDRRMC), DSWD ensures coordinated, protocol-driven disaster response that is clearly communicated to the public.
              </p>
              <p className="text-lg text-neutral-500 leading-relaxed max-w-3xl mx-auto">
                Through comprehensive disaster response coordination, real-time monitoring, and transparent information management, DROMIC empowers resilient Filipino communities and promotes accountability in government disaster response efforts.
              </p>
            </div>
          </div>
        </section>
        
        {/* Real-time Statistics Dashboard */}
        <StatsDashboard 
          className="-mt-8 relative z-10"
          title="Real-time Operations Dashboard"
          subtitle="Live statistics from disaster response operations across the Philippines"
          showDescriptions={true}
          animated={true}
        />

        {/* Featured Services Section */}
        <section className="py-16 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl mb-6">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-4xl font-bold text-neutral-900 mb-4">Featured Services</h2>
              <p className="text-xl text-neutral-600 max-w-3xl mx-auto leading-relaxed">
                Quick access to essential DROMIC-IS services for emergency response and community engagement.
              </p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
              {/* Responder Registry */}
              <Card className="group hover:shadow-2xl hover:-translate-y-3 transition-all duration-500 border-0 bg-white overflow-hidden">
                <CardHeader className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-8">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <Users className="w-8 h-8 text-white" />
                    </div>
                    <ExternalLink className="w-5 h-5 text-white/80 group-hover:text-white transition-colors" />
                  </div>
                  <CardTitle className="text-2xl font-bold mb-2">Responder Registry</CardTitle>
                  <CardDescription className="text-blue-100 text-base leading-relaxed">
                    Register as an emergency responder or search for available response teams in your area.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-8">
                  <div className="space-y-4 mb-6">
                    <div className="flex items-center text-neutral-600">
                      <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                      <span>Quick registration process</span>
                    </div>
                    <div className="flex items-center text-neutral-600">
                      <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                      <span>Team coordination tools</span>
                    </div>
                    <div className="flex items-center text-neutral-600">
                      <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                      <span>Real-time availability status</span>
                    </div>
                  </div>
                  <Link href="/registry/responders">
                    <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-all duration-300 group-hover:scale-105">
                      Access Responder Registry
                      <ChevronRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              {/* e-Reklamo System */}
              <Card className="group hover:shadow-2xl hover:-translate-y-3 transition-all duration-500 border-0 bg-white overflow-hidden">
                <CardHeader className="bg-gradient-to-br from-green-500 to-green-600 text-white p-8">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <Mail className="w-8 h-8 text-white" />
                    </div>
                    <ExternalLink className="w-5 h-5 text-white/80 group-hover:text-white transition-colors" />
                  </div>
                  <CardTitle className="text-2xl font-bold mb-2">e-Reklamo System</CardTitle>
                  <CardDescription className="text-green-100 text-base leading-relaxed">
                    Submit complaints, feedback, or report issues related to disaster response operations.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-8">
                  <div className="space-y-4 mb-6">
                    <div className="flex items-center text-neutral-600">
                      <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                      <span>Anonymous reporting option</span>
                    </div>
                    <div className="flex items-center text-neutral-600">
                      <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                      <span>Real-time status tracking</span>
                    </div>
                    <div className="flex items-center text-neutral-600">
                      <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                      <span>Direct government response</span>
                    </div>
                  </div>
                  <Link href="/e-reklamo">
                    <Button className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition-all duration-300 group-hover:scale-105">
                      Submit e-Reklamo Report
                      <ChevronRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Our Services Section */}
        <section id="services" className="py-20 bg-gradient-to-b from-neutral-50 to-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-neutral-900 mb-6">Our Services</h2>
              <div className="w-24 h-1 bg-secondary-500 mx-auto mb-8"></div>
              <p className="text-xl text-neutral-600 max-w-3xl mx-auto leading-relaxed">
                DROMIC-IS provides integrated disaster response management through streamlined incident tracking, evacuation center monitoring, assistance distribution, and multi-level validation workflows to support effective humanitarian aid across the Philippines.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {/* Incident Management Card */}
              <Card className="group hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border-0 bg-white">
                <CardHeader className="text-center pb-4">
                  <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <AlertTriangle className="w-10 h-10 text-white" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-neutral-900 mb-2">Incident Management</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <CardDescription className="text-neutral-600 leading-relaxed text-base">
                    Comprehensive incident tracking and management system for major disaster events including typhoons, earthquakes, and armed conflicts with hierarchical data organization from national to barangay level.
                  </CardDescription>
                </CardContent>
              </Card>

              {/* Evacuation Center Monitoring Card */}
              <Card className="group hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border-0 bg-white">
                <CardHeader className="text-center pb-4">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <Users className="w-10 h-10 text-white" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-neutral-900 mb-2">Evacuation Center Monitoring</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <CardDescription className="text-neutral-600 leading-relaxed text-base">
                    Real-time tracking of evacuation centers including capacity, demographics of evacuees, facility status, and specific needs assessment for effective camp coordination and management.
                  </CardDescription>
                </CardContent>
              </Card>

              {/* Assistance Distribution Tracking Card */}
              <Card className="group hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border-0 bg-white">
                <CardHeader className="text-center pb-4">
                  <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <HeartHandshake className="w-10 h-10 text-white" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-neutral-900 mb-2">Assistance Distribution Tracking</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <CardDescription className="text-neutral-600 leading-relaxed text-base">
                    Comprehensive logging and tracking of relief goods distribution including food and non-food items, quantities, values, and linkage to specific disaster-affected areas for transparent aid management.
                  </CardDescription>
                </CardContent>
              </Card>

              {/* Data Validation & Communication Card */}
              <Card className="group hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border-0 bg-white">
                <CardHeader className="text-center pb-4">
                  <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <CheckCircle className="w-10 h-10 text-white" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-neutral-900 mb-2">Data Validation & Communication</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <CardDescription className="text-neutral-600 leading-relaxed text-base">
                    Multi-level validation workflows with communication threads between LGU, Field Officers, and Central Office users ensuring data accuracy and creating auditable trails for all disaster response information.
                  </CardDescription>
                </CardContent>
              </Card>

              {/* Reporting & Analytics Card */}
              <Card className="group hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border-0 bg-white">
                <CardHeader className="text-center pb-4">
                  <div className="w-20 h-20 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <BarChart3 className="w-10 h-10 text-white" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-neutral-900 mb-2">Reporting & Analytics</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <CardDescription className="text-neutral-600 leading-relaxed text-base">
                    Flexible report generation capabilities for LGU, provincial, regional, and national levels with both narrative and spreadsheet formats supporting strategic decision-making and public transparency.
                  </CardDescription>
                </CardContent>
              </Card>

              {/* Role-Based Access Control Card */}
              <Card className="group hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border-0 bg-white">
                <CardHeader className="text-center pb-4">
                  <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <Lock className="w-10 h-10 text-white" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-neutral-900 mb-2">Role-Based Access Control</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <CardDescription className="text-neutral-600 leading-relaxed text-base">
                    Secure user management system with jurisdiction-based access controls for LGU, Field Officer, and Central Office users ensuring appropriate data entry, validation, and viewing permissions.
                  </CardDescription>
                </CardContent>
              </Card>
            </div>
        </div>
      </section>



      {/* Emergency Contact & Resources Section */}
      <section id="emergency" className="py-20 bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-red-600 to-orange-600 rounded-2xl mb-6">
              <Phone className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-4xl font-bold text-neutral-900 mb-6">Emergency Contact & Resources</h2>
            <p className="text-xl text-neutral-600 max-w-4xl mx-auto leading-relaxed">
              Quick access to emergency contacts and essential resources for disaster response and recovery operations. Available 24/7 for immediate assistance.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {/* Emergency Hotline */}
            <div className="group bg-gradient-to-br from-red-500 to-red-600 p-8 rounded-2xl text-white shadow-2xl hover:shadow-3xl transition-all duration-300 hover:-translate-y-2 hover:scale-105">
              <div className="flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                <Phone className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Emergency Hotline</h3>
              <div className="text-5xl font-black mb-4 tracking-wider">911</div>
              <p className="text-red-100 text-lg leading-relaxed">
                24/7 National Emergency Response - Immediate assistance for all emergencies
              </p>
              <div className="mt-6 pt-6 border-t border-white/20">
                <p className="text-sm text-red-100">Free from all networks</p>
              </div>
            </div>
            
            {/* DSWD Hotline */}
            <div className="group bg-gradient-to-br from-blue-500 to-blue-600 p-8 rounded-2xl text-white shadow-2xl hover:shadow-3xl transition-all duration-300 hover:-translate-y-2 hover:scale-105">
              <div className="flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                <HeartHandshake className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4">DSWD Hotline</h3>
              <div className="text-3xl font-bold mb-4">(02) 8931-8101</div>
              <p className="text-blue-100 text-lg leading-relaxed">
                Department of Social Welfare and Development - Social services and assistance
              </p>
              <div className="mt-6 pt-6 border-t border-white/20">
                <p className="text-sm text-blue-100">Monday to Friday, 8AM-5PM</p>
              </div>
            </div>
            
            {/* NDRRMC Portal */}
            <div className="group bg-gradient-to-br from-green-500 to-green-600 p-8 rounded-2xl text-white shadow-2xl hover:shadow-3xl transition-all duration-300 hover:-translate-y-2 hover:scale-105">
              <div className="flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                <Globe className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4">NDRRMC Portal</h3>
              <div className="text-2xl font-bold mb-4">ndrrmc.gov.ph</div>
              <p className="text-green-100 text-lg leading-relaxed">
                National Disaster Risk Reduction and Management Council - Official updates and resources
              </p>
              <div className="mt-6 pt-6 border-t border-white/20">
                <p className="text-sm text-green-100">Real-time disaster information</p>
              </div>
            </div>
          </div>
          
          {/* Additional Resources */}
          <div className="bg-white rounded-2xl p-8 shadow-lg">
            <h3 className="text-2xl font-bold text-neutral-900 mb-6 text-center">Additional Emergency Resources</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center p-4">
                <div className="text-2xl font-bold text-blue-600 mb-2">117</div>
                <div className="text-neutral-600">Philippine Red Cross</div>
              </div>
              <div className="text-center p-4">
                <div className="text-2xl font-bold text-green-600 mb-2">143</div>
                <div className="text-neutral-600">Philippine National Police</div>
              </div>
              <div className="text-center p-4">
                <div className="text-2xl font-bold text-red-600 mb-2">116</div>
                <div className="text-neutral-600">Bureau of Fire Protection</div>
              </div>
              <div className="text-center p-4">
                <div className="text-2xl font-bold text-purple-600 mb-2">122</div>
                <div className="text-neutral-600">Metropolitan Manila Development Authority</div>
              </div>
            </div>
          </div>
        </div>
      </section>
      </main>

      {/* Footer/Contact Us Section */}
      <footer id="contact" className="bg-neutral-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Main Footer Content */}
          <div className="py-16">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Brand Section */}
              <div>
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 bg-[#1849a9] rounded-xl flex items-center justify-center mr-4">
                    <Shield className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold">DROMIC-IS</h3>
                    <p className="text-neutral-300 text-sm">Information System</p>
                  </div>
                </div>
                <p className="text-neutral-300 text-base leading-relaxed mb-6">
                  Disaster Response Operations Monitoring and Information Center - Empowering communities through technology-driven disaster response and recovery solutions.
                </p>
              </div>
              
              {/* Contact Information */}
              <div>
                <h4 className="text-xl font-bold mb-6 text-white">Contact Information</h4>
                <div className="space-y-4">
                  <div className="group flex items-start text-neutral-300 hover:text-white transition-colors duration-300">
                    <MapPin className="w-5 h-5 mr-3 mt-1 flex-shrink-0 group-hover:scale-110 transition-transform" />
                    <div>
                      <p className="font-medium">DSWD Central Office</p>
                      <p className="text-sm">Batasan Pambansa Complex, Constitution Hills, Quezon City 1126</p>
                    </div>
                  </div>
                  <div className="group flex items-center text-neutral-300 hover:text-white transition-colors duration-300">
                    <Phone className="w-5 h-5 mr-3 flex-shrink-0 group-hover:scale-110 transition-transform" />
                    <div>
                      <p className="font-medium">(02) 8931-8101</p>
                      <p className="text-sm">Main Hotline</p>
                    </div>
                  </div>
                  <div className="group flex items-center text-neutral-300 hover:text-white transition-colors duration-300">
                    <Mail className="w-5 h-5 mr-3 flex-shrink-0 group-hover:scale-110 transition-transform" />
                    <div>
                      <p className="font-medium">dromic@dswd.gov.ph</p>
                      <p className="text-sm">General Inquiries</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Footer Bottom */}
          <div className="border-t border-neutral-600 py-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="text-center md:text-left mb-4 md:mb-0">
                <p className="text-neutral-400 text-sm">
                  © 2024 Department of Social Welfare and Development. All rights reserved.
                </p>
                <p className="text-neutral-500 text-xs mt-1">
                  Republic of the Philippines | Official Government Website
                </p>
              </div>
              <div className="flex items-center space-x-6">
                <a href="#" className="text-neutral-400 hover:text-white transition-colors text-sm">Privacy Policy</a>
                <a href="#" className="text-neutral-400 hover:text-white transition-colors text-sm">Terms of Service</a>
                <a href="#" className="text-neutral-400 hover:text-white transition-colors text-sm">Accessibility</a>
              </div>
            </div>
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
