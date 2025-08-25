'use client'

import { useState, useEffect } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import { MoreHorizontal, Edit, Eye, Search, MapPin, Phone, Briefcase } from 'lucide-react'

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
  account: Account[]
}

interface ProfilesTableProps {
  profiles: Profile[]
}

// View Profile Details Component
function ViewProfileDetails({ profile }: { profile: Profile }) {
  const fullName = `${profile.firstname || ''} ${profile.middlename || ''} ${profile.lastname || ''} ${profile.name_ext || ''}`.trim()
  
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-gray-600">Full Name</label>
          <p className="text-sm">{fullName || 'N/A'}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">Date of Birth</label>
          <p className="text-sm">{profile.date_of_birth ? new Date(profile.date_of_birth).toLocaleDateString() : 'N/A'}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">Phone Number</label>
          <p className="text-sm">{profile.phone_number || 'N/A'}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">Job Title</label>
          <p className="text-sm">{profile.job_title || 'N/A'}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">Division</label>
          <p className="text-sm">{profile.division || 'N/A'}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">Status</label>
          <p className="text-sm">{profile.status || 'N/A'}</p>
        </div>
        <div className="col-span-2">
          <label className="text-sm font-medium text-gray-600">Address</label>
          <p className="text-sm">{profile.address || 'N/A'}</p>
        </div>
      </div>
      
      <div className="mt-6">
        <h3 className="text-lg font-medium mb-3">Location Information</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-600">Region</label>
            <p className="text-sm">{profile.region || 'N/A'}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600">Province</label>
            <p className="text-sm">{profile.province || 'N/A'}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600">City</label>
            <p className="text-sm">{profile.city || 'N/A'}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600">Barangay</label>
            <p className="text-sm">{profile.barangay || 'N/A'}</p>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <h3 className="text-lg font-medium mb-3">QRT Information</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-600">QRT Member</label>
            <p className="text-sm">{profile.QRT ? 'Yes' : 'No'}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600">QRT Status</label>
            <p className="text-sm">{profile.qrt_member_status || 'N/A'}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// Edit Profile Form Component
function EditProfileForm({ 
  profile, 
  onSave, 
  onCancel, 
  isLoading 
}: { 
  profile: Profile
  onSave: (data: Partial<Profile>) => void
  onCancel: () => void
  isLoading: boolean
}) {
  const [formData, setFormData] = useState({
    firstname: profile.firstname || '',
    middlename: profile.middlename || '',
    lastname: profile.lastname || '',
    name_ext: profile.name_ext || '',
    phone_number: profile.phone_number || '',
    job_title: profile.job_title || '',
    division: profile.division || '',
    status: profile.status || 'active',
    address: profile.address || ''
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-gray-600">First Name</label>
          <Input
            value={formData.firstname}
            onChange={(e) => setFormData({ ...formData, firstname: e.target.value })}
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">Middle Name</label>
          <Input
            value={formData.middlename}
            onChange={(e) => setFormData({ ...formData, middlename: e.target.value })}
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">Last Name</label>
          <Input
            value={formData.lastname}
            onChange={(e) => setFormData({ ...formData, lastname: e.target.value })}
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">Name Extension</label>
          <Input
            value={formData.name_ext}
            onChange={(e) => setFormData({ ...formData, name_ext: e.target.value })}
            disabled={isLoading}
            placeholder="Jr., Sr., III, etc."
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">Phone Number</label>
          <Input
            value={formData.phone_number}
            onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">Job Title</label>
          <Input
            value={formData.job_title}
            onChange={(e) => setFormData({ ...formData, job_title: e.target.value })}
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">Division</label>
          <Input
            value={formData.division}
            onChange={(e) => setFormData({ ...formData, division: e.target.value })}
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">Status</label>
          <Select
            value={formData.status}
            onValueChange={(value) => setFormData({ ...formData, status: value })}
            disabled={isLoading}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="col-span-2">
          <label className="text-sm font-medium text-gray-600">Address</label>
          <Input
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            disabled={isLoading}
          />
        </div>
      </div>

      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </form>
  )
}

// QRT Management Component
function QRTManagement({ 
  profile, 
  onUpdate, 
  onCancel, 
  isLoading 
}: { 
  profile: Profile
  onUpdate: (data: { QRT: boolean; qrt_member_status?: string }) => void
  onCancel: () => void
  isLoading: boolean
}) {
  const [qrtData, setQrtData] = useState({
    QRT: profile.QRT || false,
    qrt_member_status: profile.qrt_member_status || 'active'
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onUpdate(qrtData)
  }

  return (
    <div className="space-y-4">
      <div className="p-4 bg-blue-50 rounded-lg">
        <h3 className="text-lg font-medium mb-2">Quick Response Team Management</h3>
        <p className="text-sm text-gray-600">
          Manage QRT membership and status for {profile.firstname} {profile.lastname}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-600">QRT Member</label>
            <Select
              value={qrtData.QRT.toString()}
              onValueChange={(value) => setQrtData({ ...qrtData, QRT: value === 'true' })}
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="false">No</SelectItem>
                <SelectItem value="true">Yes</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {qrtData.QRT && (
            <div>
              <label className="text-sm font-medium text-gray-600">QRT Status</label>
              <Select
                value={qrtData.qrt_member_status}
                onValueChange={(value) => setQrtData({ ...qrtData, qrt_member_status: value })}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="training">Training</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div className="flex justify-end space-x-2 pt-4">
          <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Updating...' : 'Update QRT Status'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export function ProfilesTable({ profiles }: ProfilesTableProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [regionFilter, setRegionFilter] = useState<string>('all')
  const [qrtFilter, setQrtFilter] = useState<string>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null)
  const [viewMode, setViewMode] = useState<'view' | 'edit' | 'qrt' | null>(null)
  const [isLoading, setIsLoading] = useState<string | null>(null)

  const filteredProfiles = profiles.filter(profile => {
    const fullName = `${profile.firstname || ''} ${profile.middlename || ''} ${profile.lastname || ''}`.trim()
    const matchesSearch = 
      fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      profile.job_title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      profile.division?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      profile.region?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      profile.province?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      profile.city?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesRegion = regionFilter === 'all' || profile.region === regionFilter
    const matchesQrt = qrtFilter === 'all' || 
      (qrtFilter === 'true' && profile.QRT === true) ||
      (qrtFilter === 'false' && profile.QRT !== true)

    return matchesSearch && matchesRegion && matchesQrt
  })

  // Pagination logic
  const totalPages = Math.ceil(filteredProfiles.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedProfiles = filteredProfiles.slice(startIndex, endIndex)

  // Reset current page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, regionFilter, qrtFilter])

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleItemsPerPageChange = (value: string) => {
    setItemsPerPage(Number(value))
    setCurrentPage(1)
  }

  const handleViewProfile = (profile: Profile) => {
    setSelectedProfile(profile)
    setViewMode('view')
  }

  const handleEditProfile = (profile: Profile) => {
    setSelectedProfile(profile)
    setViewMode('edit')
  }

  const handleQRTManagement = (profile: Profile) => {
    setSelectedProfile(profile)
    setViewMode('qrt')
  }

  const closeModal = () => {
    setSelectedProfile(null)
    setViewMode(null)
  }

  const handleSaveProfile = async (updatedData: Partial<Profile>) => {
    if (!selectedProfile) return

    setIsLoading(selectedProfile.id)
    try {
      const response = await fetch(`/api/profiles/${selectedProfile.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedData),
      })

      if (response.ok) {
        await response.json() // Parse response but don't need to store it
        alert('✅ Profile updated successfully!')
        closeModal()
        // Refresh the page to show updated data
        window.location.reload()
      } else {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        console.error('Profile update failed:', errorData)
        alert(`❌ Failed to update profile: ${errorData.error || errorData.message || 'Server error'}`)
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      alert('❌ Network error occurred while updating the profile. Please check your connection.')
    } finally {
      setIsLoading(null)
    }
  }

  const handleQRTUpdate = async (qrtData: { QRT: boolean; qrt_member_status?: string }) => {
    if (!selectedProfile) return

    setIsLoading(selectedProfile.id)
    try {
      const response = await fetch(`/api/profiles/${selectedProfile.id}/qrt`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(qrtData),
      })

      if (response.ok) {
        await response.json() // Parse response but don't need to store it
        alert('✅ QRT status updated successfully!')
        closeModal()
        window.location.reload()
      } else {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        console.error('QRT update failed:', errorData)
        alert(`❌ Failed to update QRT status: ${errorData.error || errorData.message || 'Server error'}`)
      }
    } catch (error) {
      console.error('Error updating QRT status:', error)
      alert('❌ Network error occurred while updating QRT status. Please check your connection.')
    } finally {
      setIsLoading(null)
    }
  }

  const getQRTBadge = (isQRT: boolean | null | undefined, status?: string | null) => {
    if (isQRT) {
      const qrtStatus = status?.toLowerCase() || 'active'
      switch (qrtStatus) {
        case 'active':
          return <Badge className="bg-blue-100 text-blue-800 border-blue-200">QRT Active</Badge>
        case 'inactive':
          return <Badge className="bg-gray-100 text-gray-800 border-gray-200">QRT Inactive</Badge>
        case 'training':
          return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">QRT Training</Badge>
        default:
          return <Badge className="bg-blue-100 text-blue-800 border-blue-200">QRT Member</Badge>
      }
    }
    return <Badge variant="outline">Regular</Badge>
  }

  const getStatusBadge = (status: string | null | undefined) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Active</Badge>
      case 'inactive':
        return <Badge className="bg-red-100 text-red-800 border-red-200">Inactive</Badge>
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Pending</Badge>
      default:
        return <Badge variant="outline">Unknown</Badge>
    }
  }

  const uniqueRegions = [...new Set(profiles.map(p => p.region).filter(Boolean))]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              placeholder="Search profiles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 w-64"
            />
          </div>
          <Select value={regionFilter} onValueChange={setRegionFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter by region" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Regions</SelectItem>
              {uniqueRegions.map((region) => region && (
                <SelectItem key={region} value={region}>
                  {region}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={qrtFilter} onValueChange={setQrtFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="QRT Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="true">QRT Members</SelectItem>
              <SelectItem value="false">Regular</SelectItem>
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
        <div className="text-sm text-gray-500">
          Showing {startIndex + 1}-{Math.min(endIndex, filteredProfiles.length)} of {filteredProfiles.length} profiles
        </div>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Position</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>QRT Status</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Account Info</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedProfiles.map((profile) => {
              const fullName = `${profile.firstname || ''} ${profile.middlename || ''} ${profile.lastname || ''} ${profile.name_ext || ''}`.trim()
              const primaryAccount = profile.account?.[0]
              
              return (
                <TableRow key={profile.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {fullName || 'No name'}
                      </span>
                      {profile.date_of_birth && (
                        <span className="text-sm text-gray-500">
                          Born: {new Date(profile.date_of_birth).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      {profile.job_title && (
                        <span className="font-medium text-sm">{profile.job_title}</span>
                      )}
                      {profile.division && (
                        <span className="text-sm text-gray-500">{profile.division}</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-start space-x-1">
                      <MapPin className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div className="flex flex-col text-sm">
                        {profile.region && <span>{profile.region}</span>}
                        {profile.province && <span className="text-gray-500">{profile.province}</span>}
                        {profile.city && <span className="text-gray-500">{profile.city}</span>}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-start space-x-1">
                      <Phone className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{profile.phone_number || 'N/A'}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getQRTBadge(profile.QRT, profile.qrt_member_status)}
                  </TableCell>
                  <TableCell>{getStatusBadge(profile.status)}</TableCell>
                  <TableCell>
                    {primaryAccount ? (
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">@{primaryAccount.username}</span>
                        <span className="text-xs text-gray-500">
                          {primaryAccount.user_level?.position || 'No level'}
                        </span>
                        <Badge 
                          variant="outline" 
                          className={`text-xs w-fit mt-1 ${
                            primaryAccount.status === 'active' 
                              ? 'border-green-200 text-green-700' 
                              : 'border-red-200 text-red-700'
                          }`}
                        >
                          {primaryAccount.status || 'Unknown'}
                        </Badge>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-500">No account</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem
                          onClick={() => navigator.clipboard.writeText(profile.id)}
                        >
                          Copy profile ID
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => handleViewProfile(profile)}
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          View profile
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleEditProfile(profile)}
                        >
                          <Edit className="mr-2 h-4 w-4" />
                          Edit profile
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => handleQRTManagement(profile)}
                        >
                          <Briefcase className="mr-2 h-4 w-4" />
                          QRT Management
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )
            })}
            {paginatedProfiles.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                  No profiles found matching your criteria
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Showing {startIndex + 1} to {Math.min(endIndex, filteredProfiles.length)} of {filteredProfiles.length} entries
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(1)}
              disabled={currentPage === 1}
            >
              First
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <div className="flex items-center space-x-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNumber
                if (totalPages <= 5) {
                  pageNumber = i + 1
                } else if (currentPage <= 3) {
                  pageNumber = i + 1
                } else if (currentPage >= totalPages - 2) {
                  pageNumber = totalPages - 4 + i
                } else {
                  pageNumber = currentPage - 2 + i
                }
                
                return (
                  <Button
                    key={pageNumber}
                    variant={currentPage === pageNumber ? "default" : "outline"}
                    size="sm"
                    onClick={() => handlePageChange(pageNumber)}
                    className="w-8 h-8 p-0"
                  >
                    {pageNumber}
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
              Next
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(totalPages)}
              disabled={currentPage === totalPages}
            >
              Last
            </Button>
          </div>
        </div>
      )}

      {/* Modal */}
      {selectedProfile && viewMode && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(147, 51, 234, 0.1))',
            backdropFilter: 'blur(8px)'
          }}
        >
          <div 
            className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  {viewMode === 'view' && 'Profile Details'}
                  {viewMode === 'edit' && 'Edit Profile'}
                  {viewMode === 'qrt' && 'QRT Management'}
                </h2>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedProfile(null)
                    setViewMode(null)
                    setIsLoading(null)
                  }}
                >
                  ×
                </Button>
              </div>

              {viewMode === 'view' && (
                <ViewProfileDetails profile={selectedProfile} />
              )}

              {viewMode === 'edit' && (
                <EditProfileForm
                  profile={selectedProfile}
                  onSave={handleSaveProfile}
                  onCancel={() => {
                    setSelectedProfile(null)
                    setViewMode(null)
                    setIsLoading(null)
                  }}
                  isLoading={isLoading === selectedProfile.id}
                />
              )}

              {viewMode === 'qrt' && (
                <QRTManagement
                  profile={selectedProfile}
                  onUpdate={handleQRTUpdate}
                  onCancel={() => {
                    setSelectedProfile(null)
                    setViewMode(null)
                    setIsLoading(null)
                  }}
                  isLoading={isLoading === selectedProfile.id}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
