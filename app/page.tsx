'use client'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Shield, Users, BarChart3, MapPin, Activity, AlertTriangle, Clock, Database, Globe, Zap, HeartHandshake, ExternalLink, Phone, Mail, Menu, ChevronRight, X } from 'lucide-react'
import { useState } from 'react'

export default function Home() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-uswds-gray-5">
      {/* First Header - Government Banner */}
      <div className="bg-uswds-blue-60 text-white py-2.5 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-start">
            <span className="flex items-center gap-2 text-sm font-medium">
              <Shield className="w-4 h-4" />
              An official website of the Republic of the Philippines
            </span>
          </div>
        </div>
      </div>

      {/* Second Header - Language, Logo, Emergency & Auth */}
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between py-4">
            {/* Logo Section - Enhanced */}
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
                <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">DROMIC-IS</h1>
                <p className="text-sm text-neutral-600 font-medium">Department of Social Welfare and Development</p>
              </div>
            </div>
            

            
            {/* Right - Emergency & Auth */}
            <div className="flex items-center gap-4">
              <Link href="tel:911" className="hidden sm:flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-md text-sm font-semibold hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-all shadow-sm">
                <Phone className="w-4 h-4" />
                911
              </Link>
              
              <div className="hidden md:flex items-center gap-3">
                <Link href="/login">
                  <Button variant="outline" className="border-neutral-900 text-neutral-900 hover:bg-uswds-blue-60 hover:text-white px-4 py-2 text-sm font-semibold rounded-md transition-all focus:outline-none focus:ring-2 focus:ring-neutral-990 focus:ring-offset-2 cursor-pointer">
                    Sign In to DROMIC-IS
                  </Button>
                </Link>
              </div>
              
              <button 
                className="md:hidden p-2 rounded-md hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                aria-expanded={isMobileMenuOpen}
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                <span className="sr-only">{isMobileMenuOpen ? 'Close main menu' : 'Open main menu'}</span>
                {isMobileMenuOpen ? <X className="w-5 h-5 text-neutral-700" /> : <Menu className="w-5 h-5 text-neutral-700" />}
              </button>
            </div>
            
            {/* Mobile Menu Dropdown */}
            {isMobileMenuOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-neutral-200 shadow-lg z-50">
                <div className="max-w-7xl mx-auto px-4 py-4 space-y-2">
                  <Link 
                    href="#services" 
                    className="block text-neutral-900 font-semibold text-base px-4 py-3 hover:bg-neutral-50 transition-colors rounded-md"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Services
                  </Link>
                  <Link 
                    href="#about" 
                    className="block text-neutral-900 font-semibold text-base px-4 py-3 hover:bg-neutral-50 transition-colors rounded-md"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    About DROMIC
                  </Link>
                  <Link 
                    href="#emergency" 
                    className="block text-neutral-900 font-semibold text-base px-4 py-3 hover:bg-neutral-50 transition-colors rounded-md"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Emergency
                  </Link>
                  <Link 
                    href="#contact" 
                    className="block text-neutral-900 font-semibold text-base px-4 py-3 hover:bg-neutral-50 transition-colors rounded-md"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Contact
                  </Link>
                  <div className="border-t border-neutral-200 pt-2 mt-2">
                    <Link 
                      href="/login" 
                      className="block text-uswds-blue-60 font-semibold text-base px-4 py-3 hover:bg-neutral-50 transition-colors rounded-md"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Sign In to DROMIC-IS
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Desktop Navigation */}
      <nav className="hidden md:block bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-center py-1">
            <div className="flex items-center space-x-8">
              <Link href="#services" className="text-neutral-900 font-semibold text-base px-4 py-2 relative group transition-colors">
                Services
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-uswds-blue-60 transition-all duration-300 group-hover:w-full"></span>
              </Link>
              <Link href="#about" className="text-neutral-900 font-semibold text-base px-4 py-2 relative group transition-colors">
                About DROMIC
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-uswds-blue-60 transition-all duration-300 group-hover:w-full"></span>
              </Link>
              <Link href="#emergency" className="text-neutral-900 font-semibold text-base px-4 py-2 relative group transition-colors">
                Emergency
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-uswds-blue-60 transition-all duration-300 group-hover:w-full"></span>
              </Link>
              <Link href="#contact" className="text-neutral-900 font-semibold text-base px-4 py-2 relative group transition-colors">
                Contact
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-uswds-blue-60 transition-all duration-300 group-hover:w-full"></span>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Skip Navigation Link */}
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-20 focus:left-4 bg-uswds-blue-60 text-white px-4 py-2 rounded z-50">
        Skip to main content
      </a>

      {/* Main Content */}
      <main id="main-content" className="min-h-screen">
        <div className="max-w-7xl mx-auto px-4 py-8 space-y-16">
          
          {/* Hero Section */}
          <section className="text-center space-y-8 py-12">
            <div className="space-y-6">
              <h1 className="text-4xl md:text-5xl font-bold text-neutral-900 leading-tight">
                Disaster Response Operations Monitoring and Information Center
              </h1>
              <p className="text-xl text-uswds-gray-70 max-w-4xl mx-auto leading-relaxed">
                The official Virtual Operations Center of the Department of Social Welfare and Development (DSWD) Philippines. 
                Empowering resilient Filipino communities through comprehensive disaster response coordination, real-time monitoring, and transparent information management.
              </p>
            </div>
            

          </section>

          {/* DSWD Mission & Vision */}
          <section id="about" className="bg-white border border-neutral-300 rounded-lg p-8 shadow-sm" aria-labelledby="mission-vision">
            <div className="text-center space-y-8">
              <div className="flex items-center justify-center gap-3 mb-6">
                <Shield className="w-8 h-8 text-uswds-blue-60" />
                <h2 id="mission-vision" className="text-3xl font-bold text-uswds-blue-60">DSWD Mission & Vision</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-uswds-blue-60">Mission</h3>
                  <blockquote className="text-base text-uswds-gray-70 leading-relaxed font-medium border-l-4 border-uswds-blue-60 pl-4">
                    "To lead in the formulation, implementation and coordination of social welfare and development policies and programs for and with the poor, vulnerable and disadvantaged."
                  </blockquote>
                </div>
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-uswds-blue-60">DRMB Vision 2024</h3>
                  <blockquote className="text-base text-uswds-gray-70 leading-relaxed font-medium border-l-4 border-uswds-blue-60 pl-4">
                    "Enhanced resiliency of Filipino families and communities on disasters and climate change, with secured and equitable access to basic services toward sustainable development."
                  </blockquote>
                </div>
              </div>
              
              {/* Statistics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-8" role="region" aria-label="DROMIC Statistics">
                <div className="text-center">
                  <Clock className="w-6 h-6 text-uswds-blue-60 mx-auto mb-2" aria-hidden="true" />
                  <div className="text-2xl font-bold text-uswds-blue-60">20+</div>
                  <p className="text-sm font-medium text-uswds-gray-70">Years DROMIC</p>
                </div>
                <div className="text-center">
                  <MapPin className="w-6 h-6 text-uswds-blue-60 mx-auto mb-2" aria-hidden="true" />
                  <div className="text-2xl font-bold text-uswds-blue-60">17</div>
                  <p className="text-sm font-medium text-uswds-gray-70">Regions Covered</p>
                </div>
                <div className="text-center">
                  <Users className="w-6 h-6 text-uswds-blue-60 mx-auto mb-2" aria-hidden="true" />
                  <div className="text-2xl font-bold text-uswds-blue-60">Vice Chair</div>
                  <p className="text-sm font-medium text-uswds-gray-70">NDRRMC Response</p>
                </div>
                <div className="text-center">
                  <Globe className="w-6 h-6 text-uswds-blue-60 mx-auto mb-2" aria-hidden="true" />
                  <div className="text-2xl font-bold text-uswds-blue-60">24/7</div>
                  <p className="text-sm font-medium text-uswds-gray-70">Operations</p>
                </div>
              </div>
            </div>
          </section>

          {/* Service Feature Cards */}
          <section aria-labelledby="services">
            <h2 id="services" className="text-3xl font-bold text-center text-neutral-900 mb-12">Key Services & Features</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <Card className="group hover:shadow-lg transition-all duration-200 border-2 border-neutral-300 hover:border-uswds-blue-60 bg-white min-h-[280px]">
                <CardHeader className="text-center pb-4">
                  <div className="w-16 h-16 bg-uswds-blue-60 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <Database className="w-8 h-8 text-white" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-xl font-semibold text-neutral-900">Situation Reports</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-uswds-gray-70 leading-relaxed">
                    Comprehensive disaster situation reports with real-time updates on affected populations, damages, and response operations nationwide.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="group hover:shadow-lg transition-all duration-200 border-2 border-neutral-300 hover:border-uswds-blue-60 bg-white min-h-[280px]">
                <CardHeader className="text-center pb-4">
                  <div className="w-16 h-16 bg-uswds-blue-60 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <Users className="w-8 h-8 text-white" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-xl font-semibold text-neutral-900">QRT Registry</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-uswds-gray-70 leading-relaxed">
                    Quick Response Team registry system for efficient deployment and coordination of disaster response personnel across all regions.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="group hover:shadow-lg transition-all duration-200 border-2 border-neutral-300 hover:border-uswds-blue-60 bg-white min-h-[280px]">
                <CardHeader className="text-center pb-4">
                  <div className="w-16 h-16 bg-uswds-blue-60 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <Globe className="w-8 h-8 text-white" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-xl font-semibold text-neutral-900">Virtual OpCen</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-uswds-gray-70 leading-relaxed">
                    24/7 Virtual Operations Center providing transparent access to disaster information, e-Reklamo complaint system, and public services.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="group hover:shadow-lg transition-all duration-200 border-2 border-neutral-300 hover:border-uswds-blue-60 bg-white min-h-[280px]">
                <CardHeader className="text-center pb-4">
                  <div className="w-16 h-16 bg-uswds-blue-60 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <HeartHandshake className="w-8 h-8 text-white" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-xl font-semibold text-neutral-900">CCCM Cluster</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-uswds-gray-70 leading-relaxed">
                    Camp Coordination and Camp Management cluster leadership ensuring dignified living conditions for internally displaced persons.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="group hover:shadow-lg transition-all duration-200 border-2 border-neutral-300 hover:border-uswds-blue-60 bg-white min-h-[280px]">
                <CardHeader className="text-center pb-4">
                  <div className="w-16 h-16 bg-uswds-blue-60 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <Zap className="w-8 h-8 text-white" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-xl font-semibold text-neutral-900">Quick Response Fund</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-uswds-gray-70 leading-relaxed">
                    Rapid deployment of financial resources for immediate disaster response and relief operations through the National Disaster Response Plan 2024.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="group hover:shadow-lg transition-all duration-200 border-2 border-neutral-300 hover:border-uswds-blue-60 bg-white min-h-[280px]">
                <CardHeader className="text-center pb-4">
                  <div className="w-16 h-16 bg-uswds-blue-60 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <BarChart3 className="w-8 h-8 text-white" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-xl font-semibold text-neutral-900">Multi-Agency Coordination</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-uswds-gray-70 leading-relaxed">
                    Seamless coordination with NDRRMC member agencies, LGUs, and international partners for comprehensive disaster response and recovery.
                  </CardDescription>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Trust & Security Section */}
          <section className="bg-white border border-neutral-300 rounded-lg p-8 shadow-sm" aria-labelledby="trust-security">
            <h2 id="trust-security" className="text-2xl font-bold text-center text-neutral-900 mb-8">Trust & Security</h2>
            <div className="grid md:grid-cols-3 gap-8 text-center">
              <div className="space-y-4">
                <Shield className="w-12 h-12 text-uswds-green-50 mx-auto" aria-hidden="true" />
                <h3 className="text-lg font-semibold text-neutral-900">Secure Platform</h3>
                <p className="text-sm text-uswds-gray-70">Government-grade security with encrypted data transmission and secure authentication protocols.</p>
              </div>
              <div className="space-y-4">
                <Globe className="w-12 h-12 text-uswds-green-50 mx-auto" aria-hidden="true" />
                <h3 className="text-lg font-semibold text-neutral-900">Official Domain</h3>
                <p className="text-sm text-uswds-gray-70">Verified government domain (dromic.dswd.gov.ph) ensuring authentic access to official services.</p>
              </div>
              <div className="space-y-4">
                <Activity className="w-12 h-12 text-uswds-green-50 mx-auto" aria-hidden="true" />
                <h3 className="text-lg font-semibold text-neutral-900">24/7 Monitoring</h3>
                <p className="text-sm text-uswds-gray-70">Continuous system monitoring and real-time updates for reliable disaster response operations.</p>
              </div>
            </div>
          </section>

          {/* Emergency Contact & Resources */}
          <section id="emergency" className="grid md:grid-cols-2 gap-8" aria-labelledby="emergency-resources">
            <div className="bg-uswds-red-50 text-white rounded-lg p-8 text-center">
              <AlertTriangle className="w-12 h-12 mx-auto mb-4" aria-hidden="true" />
              <h3 id="emergency-resources" className="text-2xl font-bold mb-4">Emergency Hotline</h3>
              <div className="space-y-2">
                <p className="text-4xl font-bold">911</p>
                <p className="text-lg">National Emergency Hotline</p>
                <p className="text-sm opacity-90">Available 24/7 for immediate assistance</p>
              </div>
            </div>
            
            <div className="bg-white border border-neutral-300 rounded-lg p-8">
              <div className="flex items-center gap-3 mb-6">
                <Globe className="w-8 h-8 text-uswds-blue-60" aria-hidden="true" />
                <h3 className="text-xl font-semibold text-neutral-900">Official Resources</h3>
              </div>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-uswds-gray-70">DROMIC Portal:</span>
                  <span className="text-uswds-blue-60 font-medium">dromic.dswd.gov.ph</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-uswds-gray-70">e-Reklamo System:</span>
                  <span className="text-uswds-green-50 font-medium">Available 24/7</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-uswds-gray-70">Virtual OpCen:</span>
                  <span className="text-uswds-green-50 font-medium">Real-time Access</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Enhanced Footer */}
      <footer className="bg-neutral-900 text-white py-12 mt-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h4 className="font-semibold text-lg mb-4">About DROMIC-IS</h4>
              <p className="text-sm text-neutral-300 leading-relaxed mb-4">
                The Disaster Response Operations Monitoring and Information Center serves as the central hub for coordinating disaster response activities nationwide.
              </p>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" aria-hidden="true" />
                <span className="text-xs">Official DSWD System</span>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold text-lg mb-4">Key Functions</h4>
              <ul className="text-sm text-neutral-300 space-y-2">
                <li>• Real-time disaster monitoring</li>
                <li>• Evacuation center management</li>
                <li>• Resource coordination</li>
                <li>• Situational reporting</li>
                <li>• Multi-agency collaboration</li>
              </ul>
            </div>
            
            <div id="contact">
              <h4 className="font-semibold text-lg mb-4">Contact Information</h4>
              <div className="text-sm text-neutral-300 space-y-2">
                <p>DSWD Central Office</p>
                <p>Batasan Pambansa Complex</p>
                <p>Constitution Hills, Quezon City</p>
                <div className="flex items-center gap-2 mt-3">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  <span className="text-uswds-blue-300">dromic@dswd.gov.ph</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold text-lg mb-4">Quick Links</h4>
              <ul className="text-sm text-neutral-300 space-y-2">
                <li><Link href="#accessibility" className="hover:text-white focus:outline-none focus:ring-2 focus:ring-white rounded">Accessibility Statement</Link></li>
                <li><Link href="#privacy" className="hover:text-white focus:outline-none focus:ring-2 focus:ring-white rounded">Privacy Policy</Link></li>
                <li><Link href="#feedback" className="hover:text-white focus:outline-none focus:ring-2 focus:ring-white rounded">Feedback</Link></li>
                <li><Link href="https://www.dswd.gov.ph" className="hover:text-white focus:outline-none focus:ring-2 focus:ring-white rounded flex items-center gap-1">
                  DSWD Official Website <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </Link></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-neutral-700 mt-8 pt-8 text-center">
            <p className="text-sm text-neutral-300 mb-2">
              © 2024 Department of Social Welfare and Development | Republic of the Philippines
            </p>
            <p className="text-xs text-neutral-400">
              Official Government System • Committed to transparency, accountability, and public service
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
