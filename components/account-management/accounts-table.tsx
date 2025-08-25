'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { MoreHorizontal, Edit, Trash2, Search, Eye, Lock, Unlock, ChevronLeft, ChevronRight } from 'lucide-react'

// Types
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
}

interface UserLevel {
  id: string
  position?: string | null
}

interface ActivityLog {
  log_id: string
  account_id?: string | null
  timestamp: Date
  activity_type: string
  activity_category: string
}

interface Account {
  id: string
  username?: string | null
  email?: string | null
  password?: string | null
  status?: string | null
  profileId?: string | null
  user_levelId?: string | null
  last_login?: Date | null
  created_at?: Date | null
  updated_at?: Date | null
  terms_accepted: boolean
  password_reset_token?: string | null
  password_reset_token_expires_at?: Date | null
  email_verified_at?: Date | null
  last_password_changed_at?: Date | null
  failed_login_attempts: number
  account_locked_until?: Date | null
}

type AccountWithRelations = Account & {
  profile: Profile | null
  user_level: UserLevel | null
  activity_log: ActivityLog[]
}

interface AccountsTableProps {
  accounts: AccountWithRelations[]
  userLevels: UserLevel[]
}

// View Account Details Component
function ViewAccountDetails({ account }: { account: AccountWithRelations }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-gray-600">Username</label>
          <p className="text-sm">{account.username || 'N/A'}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">Email</label>
          <p className="text-sm">{account.email || 'N/A'}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">Status</label>
          <p className="text-sm">{account.status || 'N/A'}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">User Level</label>
          <p className="text-sm">{account.user_level?.position || 'N/A'}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">Last Login</label>
          <p className="text-sm">{account.last_login ? new Date(account.last_login).toLocaleString() : 'Never'}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">Failed Login Attempts</label>
          <p className="text-sm">{account.failed_login_attempts}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">Created At</label>
          <p className="text-sm">{account.created_at ? new Date(account.created_at).toLocaleString() : 'N/A'}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">Terms Accepted</label>
          <p className="text-sm">{account.terms_accepted ? 'Yes' : 'No'}</p>
        </div>
      </div>
      
      {account.profile && (
        <div className="mt-6">
          <h3 className="text-lg font-medium mb-3">Profile Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-600">First Name</label>
              <p className="text-sm">{account.profile.firstname || 'N/A'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600">Last Name</label>
              <p className="text-sm">{account.profile.lastname || 'N/A'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600">Phone</label>
              <p className="text-sm">{account.profile.phone_number || 'N/A'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600">Region</label>
              <p className="text-sm">{account.profile.region || 'N/A'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600">Province</label>
              <p className="text-sm">{account.profile.province || 'N/A'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600">City</label>
              <p className="text-sm">{account.profile.city || 'N/A'}</p>
            </div>
            <div className="col-span-2">
              <label className="text-sm font-medium text-gray-600">Job Title</label>
              <p className="text-sm">{account.profile.job_title || 'N/A'}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Edit Account Form Component
function EditAccountForm({ 
  account, 
  userLevels, 
  onSave, 
  onCancel, 
  isLoading 
}: { 
  account: AccountWithRelations
  userLevels: UserLevel[]
  onSave: (data: Partial<Account>) => void
  onCancel: () => void
  isLoading: boolean
}) {
  const [formData, setFormData] = useState({
    username: account.username || '',
    email: account.email || '',
    status: account.status || 'active',
    user_levelId: account.user_levelId || ''
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-gray-600">Username</label>
          <Input
            value={formData.username}
            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">Email</label>
          <Input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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
        <div>
          <label className="text-sm font-medium text-gray-600">User Level</label>
          <Select
            value={formData.user_levelId}
            onValueChange={(value) => setFormData({ ...formData, user_levelId: value })}
            disabled={isLoading}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {userLevels.map((level) => (
                <SelectItem key={level.id} value={level.id}>
                  {level.position}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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

export function AccountsTable({ accounts, userLevels }: AccountsTableProps) {
  const [isLoading, setIsLoading] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [selectedAccount, setSelectedAccount] = useState<AccountWithRelations | null>(null)
  const [viewMode, setViewMode] = useState<'view' | 'edit' | null>(null)
  const router = useRouter()

  const handleStatusChange = async (accountId: string, newStatus: string) => {
    setIsLoading(accountId)
    try {
      const response = await fetch(`/api/users/${accountId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      })

      if (response.ok) {
        router.refresh()
      } else {
        console.error('Failed to update account status')
      }
    } catch (error) {
      console.error('Error updating account status:', error)
    } finally {
      setIsLoading(null)
    }
  }

  const handleDeleteAccount = async (accountId: string) => {
    // Enhanced confirmation dialog
    const account = accounts.find(acc => acc.id === accountId)
    const accountName = account?.profile?.firstname && account?.profile?.lastname 
      ? `${account.profile.firstname} ${account.profile.lastname} (@${account.username})`
      : account?.username || 'this account'
    
    const confirmed = confirm(
      `⚠️ DELETE ACCOUNT CONFIRMATION\n\n` +
      `Are you sure you want to permanently delete ${accountName}?\n\n` +
      `This action will:\n` +
      `• Remove all account data\n` +
      `• Delete associated profile information\n` +
      `• Remove activity logs\n` +
      `• This action CANNOT be undone\n\n` +
      `Type 'DELETE' in the next prompt to confirm.`
    )
    
    if (!confirmed) return
    
    // Secondary confirmation
    const confirmation = prompt(
      `To confirm deletion of ${accountName}, please type 'DELETE' (case-sensitive):`
    )
    
    if (confirmation !== 'DELETE') {
      alert('Deletion cancelled. The confirmation text did not match.')
      return
    }

    setIsLoading(accountId)
    try {
      const response = await fetch(`/api/users/${accountId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        }
      })

      if (response.ok) {
        alert(`✅ Account ${accountName} has been successfully deleted.`)
        router.refresh()
      } else {
        const errorData = await response.json().catch(() => ({}))
        console.error('Failed to delete account:', errorData)
        alert(`❌ Failed to delete account: ${errorData.message || 'Unknown error occurred'}`)
      }
    } catch (error) {
      console.error('Error deleting account:', error)
      alert('❌ Network error occurred while deleting the account. Please check your connection and try again.')
    } finally {
      setIsLoading(null)
    }
  }

  const handleViewAccount = (account: AccountWithRelations) => {
    setSelectedAccount(account)
    setViewMode('view')
  }

  const handleEditAccount = (account: AccountWithRelations) => {
    setSelectedAccount(account)
    setViewMode('edit')
  }

  const closeModal = () => {
    setSelectedAccount(null)
    setViewMode(null)
  }

  const handleSaveAccount = async (updatedData: Partial<Account>) => {
    if (!selectedAccount) return

    setIsLoading(selectedAccount.id)
    try {
      const response = await fetch(`/api/users/${selectedAccount.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedData),
      })

      if (response.ok) {
        router.refresh()
        closeModal()
      } else {
        console.error('Failed to update account')
        alert('Failed to update account. Please try again.')
      }
    } catch (error) {
      console.error('Error updating account:', error)
      alert('An error occurred while updating the account.')
    } finally {
      setIsLoading(null)
    }
  }

  const filteredAccounts = accounts.filter(account => {
    const matchesSearch = 
      account.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      account.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      account.profile?.firstname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      account.profile?.lastname?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || account.status === statusFilter

    return matchesSearch && matchesStatus
  })

  // Pagination logic
  const totalPages = Math.ceil(filteredAccounts.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedAccounts = filteredAccounts.slice(startIndex, endIndex)

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleItemsPerPageChange = (value: string) => {
    setItemsPerPage(parseInt(value))
    setCurrentPage(1) // Reset to first page when changing items per page
  }

  const getStatusBadge = (status: string | null | undefined) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Active</Badge>
      case 'inactive':
        return <Badge className="bg-red-100 text-red-800 border-red-200">Inactive</Badge>
      default:
        return <Badge variant="outline">Unknown</Badge>
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              placeholder="Search accounts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 w-64"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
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
          Showing {startIndex + 1}-{Math.min(endIndex, filteredAccounts.length)} of {filteredAccounts.length} accounts
        </div>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>User Level</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last Login</TableHead>
              <TableHead>Failed Attempts</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedAccounts.map((account) => (
              <TableRow key={account.id}>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium">
                      {account.profile?.firstname && account.profile?.lastname
                        ? `${account.profile.firstname} ${account.profile.lastname}`
                        : account.username || 'No name'
                      }
                    </span>
                    <span className="text-sm text-gray-500">@{account.username}</span>
                  </div>
                </TableCell>
                <TableCell>{account.email || 'No email'}</TableCell>
                <TableCell>
                  <div className="flex items-center">
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                      {account.user_level?.position || 'No level assigned'}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell>{getStatusBadge(account.status)}</TableCell>
                <TableCell>
                  {account.last_login ? new Date(account.last_login).toLocaleString() : 'Never'}
                </TableCell>
                <TableCell>
                  <span className={`${account.failed_login_attempts > 0 ? 'text-red-600 font-medium' : ''}`}>
                    {account.failed_login_attempts}
                  </span>
                </TableCell>
                <TableCell>
                  {account.created_at ? new Date(account.created_at).toLocaleDateString() : 'N/A'}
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
                        onClick={() => navigator.clipboard.writeText(account.id)}
                      >
                        Copy account ID
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => handleViewAccount(account)}
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        View details
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleEditAccount(account)}
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        Edit account
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => handleStatusChange(account.id, account.status === 'active' ? 'inactive' : 'active')}
                      >
                        {account.status === 'active' ? (
                          <>
                            <Lock className="mr-2 h-4 w-4" />
                            Deactivate
                          </>
                        ) : (
                          <>
                            <Unlock className="mr-2 h-4 w-4" />
                            Activate
                          </>
                        )}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleDeleteAccount(account.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        disabled={isLoading === account.id}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        {isLoading === account.id ? 'Deleting...' : 'Delete account'}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {paginatedAccounts.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                  No accounts found matching your criteria
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-500">
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex items-center space-x-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            
            {/* Page numbers */}
            <div className="flex items-center space-x-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNumber;
                if (totalPages <= 5) {
                  pageNumber = i + 1;
                } else if (currentPage <= 3) {
                  pageNumber = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNumber = totalPages - 4 + i;
                } else {
                  pageNumber = currentPage - 2 + i;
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
                );
              })}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* View/Edit Account Modal */}
      {viewMode && selectedAccount && (
        <div className="fixed inset-0 bg-opacity-30 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gradient-to-br from-gray-50 to-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-800">
                {viewMode === 'view' ? 'Account Details' : 'Edit Account'}
              </h2>
              <Button variant="ghost" size="sm" onClick={closeModal} className="hover:bg-gray-100">
                ×
              </Button>
            </div>
            
            {viewMode === 'view' ? (
              <ViewAccountDetails account={selectedAccount} />
            ) : (
              <EditAccountForm 
                account={selectedAccount} 
                userLevels={userLevels}
                onSave={handleSaveAccount}
                onCancel={closeModal}
                isLoading={isLoading === selectedAccount.id}
              />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
