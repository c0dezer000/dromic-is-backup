'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { 
  Eye, 
  MapPin,
  Phone,
  Mail,
  CheckCircle,
  Clock,
  Users,
  Search,
  ChevronLeft,
  ChevronRight,
  Shield,
  Award,
  Activity,
  UserCheck
} from 'lucide-react'

// Types
interface UserLevel {
  id: string
  position?: string | null
}

interface Account {
  id: string
  username?: string | null
  email?: string | null
  status?: string | null
  user_level: UserLevel | null
}

interface Profile {
  id: string
  firstname?: string | null
  middlename?: string | null
  lastname?: string | null
  name_ext?: string | null
  image_url?: string | null
  status?: string | null
  region?: string | null
  province?: string | null
  city?: string | null
  barangay?: string | null
  date_of_birth?: Date | null
  phone_number?: string | null
  address?: string | null
  job_title?: string | null
  division?: string | null
  QRT?: boolean | null
  qrt_member_status?: string | null
  qrt_specialization?: string | null
  qrt_certification_date?: Date | null
  qrt_last_training_date?: Date | null
  qrt_next_training_due?: Date | null
  qrt_availability_status?: string | null
  qrt_deployment_count?: number | null
  account: Account | null
}

interface QRTProfilesTableProps {
  profiles: Profile[]
}

// View QRT Member Profile Component
function ViewQRTProfile({ profile, onClose }: { profile: Profile; onClose: () => void }) {
  const fullName = `${profile.firstname || ''} ${profile.middlename || ''} ${profile.lastname || ''} ${profile.name_ext || ''}`.trim()
  
  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(147, 51, 234, 0.1))',
        backdropFilter: 'blur(8px)'
      }}
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                <Shield className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">QRT Member Profile</h2>
                <p className="text-gray-600">{fullName}</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={onClose}>
              ×
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Personal Information */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-blue-600" />
                Personal Information
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Full Name:</span>
                  <span className="font-medium text-gray-900">{fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Email:</span>
                  <span className="font-medium text-gray-900">{profile.account?.email || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Phone:</span>
                  <span className="font-medium text-gray-900">{profile.phone_number || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Date of Birth:</span>
                  <span className="font-medium text-gray-900">
                    {profile.date_of_birth ? new Date(profile.date_of_birth).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Job Title:</span>
                  <span className="font-medium text-gray-900">{profile.job_title || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Division:</span>
                  <span className="font-medium text-gray-900">{profile.division || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">User Level:</span>
                  <span className="font-medium text-gray-900">{profile.account?.user_level?.position || 'N/A'}</span>
                </div>
              </div>
            </div>

            {/* QRT Information */}
            <div className="bg-blue-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-600" />
                QRT Information
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">QRT Status:</span>
                  <div>
                    {profile.qrt_member_status === 'active' && (
                      <Badge className="bg-green-100 text-green-800 border-green-200">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Active
                      </Badge>
                    )}
                    {profile.qrt_member_status === 'inactive' && (
                      <Badge className="bg-gray-100 text-gray-800 border-gray-200">
                        <Clock className="w-3 h-3 mr-1" />
                        Inactive
                      </Badge>
                    )}
                    {profile.qrt_member_status === 'training' && (
                      <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                        <Users className="w-3 h-3 mr-1" />
                        Training
                      </Badge>
                    )}
                    {!profile.qrt_member_status && (
                      <Badge className="bg-gray-100 text-gray-800 border-gray-200">Not Set</Badge>
                    )}
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Specialization:</span>
                  <span className="font-medium text-gray-900">{profile.qrt_specialization || 'General Response'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Availability:</span>
                  <span className="font-medium text-gray-900">{profile.qrt_availability_status || 'Available'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Deployments:</span>
                  <span className="font-medium text-gray-900">{profile.qrt_deployment_count || 0} missions</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Certification:</span>
                  <span className="font-medium text-gray-900">
                    {profile.qrt_certification_date ? 
                      new Date(profile.qrt_certification_date).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Last Training:</span>
                  <span className="font-medium text-gray-900">
                    {profile.qrt_last_training_date ? 
                      new Date(profile.qrt_last_training_date).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            {/* Location Information */}
            <div className="bg-green-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-green-600" />
                Location & Assignment
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Region:</span>
                  <span className="font-medium text-gray-900">{profile.region || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Province:</span>
                  <span className="font-medium text-gray-900">{profile.province || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">City:</span>
                  <span className="font-medium text-gray-900">{profile.city || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Barangay:</span>
                  <span className="font-medium text-gray-900">{profile.barangay || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Address:</span>
                  <span className="font-medium text-gray-900">{profile.address || 'N/A'}</span>
                </div>
              </div>
            </div>

            {/* Training & Certifications */}
            <div className="bg-yellow-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                <Award className="w-5 h-5 text-yellow-600" />
                Training & Certifications
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Next Training Due:</span>
                  <span className="font-medium text-gray-900">
                    {profile.qrt_next_training_due ? 
                      new Date(profile.qrt_next_training_due).toLocaleDateString() : 'Not scheduled'}
                  </span>
                </div>
                
                <div>
                  <span className="text-gray-600 block mb-2">Certifications:</span>
                  <div className="flex flex-wrap gap-2">
                    <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                      Emergency Response
                    </Badge>
                    <Badge className="bg-green-100 text-green-800 border-green-200">
                      First Aid Certified
                    </Badge>
                    <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                      Search & Rescue
                    </Badge>
                    <Badge className="bg-orange-100 text-orange-800 border-orange-200">
                      Crisis Communication
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function QRTProfilesTable({ profiles }: QRTProfilesTableProps) {
  // Filter to only show QRT members
  const qrtMembers = profiles.filter(profile => profile.QRT === true)
  
  // State management
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [regionFilter, setRegionFilter] = useState<string>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null)

  // Filtering logic
  const filteredMembers = qrtMembers.filter(profile => {
    const fullName = `${profile.firstname || ''} ${profile.middlename || ''} ${profile.lastname || ''}`.toLowerCase()
    const matchesSearch = searchTerm === '' || 
      fullName.includes(searchTerm.toLowerCase()) ||
      (profile.account?.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (profile.job_title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (profile.qrt_specialization || '').toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || profile.qrt_member_status === statusFilter
    const matchesRegion = regionFilter === 'all' || profile.region === regionFilter
    
    return matchesSearch && matchesStatus && matchesRegion
  })

  // Pagination
  const totalPages = Math.ceil(filteredMembers.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedMembers = filteredMembers.slice(startIndex, endIndex)

  // Get unique values for filters
  const uniqueStatuses = [...new Set(qrtMembers.map(m => m.qrt_member_status).filter(Boolean))]
  const uniqueRegions = [...new Set(qrtMembers.map(m => m.region).filter(Boolean))]

  // Handlers
  const handleViewProfile = (profile: Profile) => {
    setSelectedProfile(profile)
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleItemsPerPageChange = (value: string) => {
    setItemsPerPage(parseInt(value))
    setCurrentPage(1)
  }

  const getStatusBadge = (status: string | null | undefined) => {
    switch (status) {
      case 'active':
        return (
          <Badge className="bg-green-100 text-green-800 border-green-200">
            <CheckCircle className="w-3 h-3 mr-1" />
            Active
          </Badge>
        )
      case 'inactive':
        return (
          <Badge className="bg-gray-100 text-gray-800 border-gray-200">
            <Clock className="w-3 h-3 mr-1" />
            Inactive
          </Badge>
        )
      case 'training':
        return (
          <Badge className="bg-blue-100 text-blue-800 border-blue-200">
            <Users className="w-3 h-3 mr-1" />
            Training
          </Badge>
        )
      default:
        return <Badge variant="outline">Not Set</Badge>
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Shield className="w-6 h-6 text-blue-600" />
            QRT Member Profiles
          </h2>
          <p className="text-gray-600 mt-1">View detailed profiles of Quick Response Team members</p>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 bg-blue-50 rounded-lg border border-blue-200">
          <Activity className="w-5 h-5 text-blue-600" />
          <div className="text-center">
            <div className="text-lg font-bold text-blue-700">{qrtMembers.length}</div>
            <div className="text-xs text-blue-600">QRT Members</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg border border-gray-200 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search QRT members by name, email, job title, or specialization..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          
          <div className="flex gap-3">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                {uniqueStatuses.map(status => (
                  <SelectItem key={status} value={status || ''}>{status || 'Unknown'}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={regionFilter} onValueChange={setRegionFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Region" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Regions</SelectItem>
                {uniqueRegions.map(region => (
                  <SelectItem key={region} value={region || ''}>{region || 'Unknown'}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={itemsPerPage.toString()} onValueChange={handleItemsPerPageChange}>
              <SelectTrigger className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex justify-between items-center text-sm text-gray-600">
          <span>
            Showing {startIndex + 1} to {Math.min(endIndex, filteredMembers.length)} of {filteredMembers.length} QRT members
          </span>
        </div>
      </div>

      {/* QRT Members Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {paginatedMembers.map((profile) => {
          const fullName = `${profile.firstname || ''} ${profile.middlename || ''} ${profile.lastname || ''} ${profile.name_ext || ''}`.trim()
          
          return (
            <div key={profile.id} className="bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
              <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                      <Shield className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-sm">{fullName}</h3>
                      <p className="text-xs text-gray-600">{profile.job_title || 'QRT Member'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    {getStatusBadge(profile.qrt_member_status)}
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Mail className="w-3 h-3 mr-2 text-gray-400" />
                    <span className="truncate">{profile.account?.email || 'N/A'}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Phone className="w-3 h-3 mr-2 text-gray-400" />
                    <span>{profile.phone_number || 'N/A'}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="w-3 h-3 mr-2 text-gray-400" />
                    <span className="truncate">{profile.city || 'N/A'}, {profile.region || 'N/A'}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Award className="w-3 h-3 mr-2 text-gray-400" />
                    <span className="truncate">{profile.qrt_specialization || 'General Response'}</span>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex justify-between items-center mb-4 p-2 bg-gray-50 rounded">
                  <div className="text-center">
                    <div className="text-sm font-semibold text-gray-900">{profile.qrt_deployment_count || 0}</div>
                    <div className="text-xs text-gray-600">Deployments</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-semibold text-gray-900">
                      {profile.qrt_certification_date ? 'Certified' : 'N/A'}
                    </div>
                    <div className="text-xs text-gray-600">Status</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-semibold text-gray-900">
                      {profile.qrt_availability_status || 'Available'}
                    </div>
                    <div className="text-xs text-gray-600">Availability</div>
                  </div>
                </div>

                {/* Action */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleViewProfile(profile)}
                  className="w-full"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  View Full Profile
                </Button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Empty State */}
      {filteredMembers.length === 0 && (
        <div className="text-center py-12">
          <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No QRT Members Found</h3>
          <p className="text-gray-600">No QRT members match your current filters.</p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2 bg-white p-4 rounded-lg border border-gray-200">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          
          <div className="flex items-center space-x-1">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const pageNum = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i
              return (
                <Button
                  key={pageNum}
                  variant={currentPage === pageNum ? "default" : "outline"}
                  size="sm"
                  onClick={() => handlePageChange(pageNum)}
                  className="min-w-[2.5rem]"
                >
                  {pageNum}
                </Button>
              )
            })}
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* View Profile Modal */}
      {selectedProfile && (
        <ViewQRTProfile 
          profile={selectedProfile} 
          onClose={() => setSelectedProfile(null)} 
        />
      )}
    </div>
  )
}
