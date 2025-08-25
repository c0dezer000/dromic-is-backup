'use client'

import { useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Search, Activity, User, Database, Settings, AlertTriangle } from 'lucide-react'

// Types
interface Profile {
  id: string
  firstname?: string | null
  lastname?: string | null
}

interface UserLevel {
  id: string
  position?: string | null
}

interface Account {
  id: string
  username?: string | null
  email?: string | null
  profile: Profile | null
  user_level: UserLevel | null
}

interface ActivityLog {
  log_id: string
  account_id?: string | null
  user_level?: string | null
  timestamp: Date
  activity_type: string
  activity_category: string
  target_table?: string | null
  target_id?: string | null
  target_name?: string | null
  action_details?: Record<string, unknown> | null
  status?: string | null
  notes?: string | null
  ip_address?: string | null
  device_info?: string | null
  account: Account | null
}

interface ActivityLogsTableProps {
  activityLogs: ActivityLog[]
}

export function ActivityLogsTable({ activityLogs }: ActivityLogsTableProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [activityFilter, setActivityFilter] = useState<string>('all')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  const filteredLogs = activityLogs.filter(log => {
    const matchesSearch = 
      log.activity_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.activity_category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.target_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.account?.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.account?.email?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesActivity = activityFilter === 'all' || log.activity_type === activityFilter
    const matchesCategory = categoryFilter === 'all' || log.activity_category === categoryFilter
    const matchesStatus = statusFilter === 'all' || log.status === statusFilter

    return matchesSearch && matchesActivity && matchesCategory && matchesStatus
  })

  // Pagination logic
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedLogs = filteredLogs.slice(startIndex, endIndex)

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleItemsPerPageChange = (value: string) => {
    setItemsPerPage(parseInt(value))
    setCurrentPage(1)
  }

  const getActivityIcon = (activityType: string) => {
    const type = activityType.toLowerCase();
    
    // Authentication activities
    if (['login', 'logout'].includes(type)) {
      return <User className="h-4 w-4 text-blue-500" />
    }
    
    // Account management activities
    if (['create_account', 'update_account', 'delete_account'].includes(type)) {
      return <User className="h-4 w-4 text-purple-500" />
    }
    
    // General CRUD activities
    if (['create', 'update', 'delete'].includes(type)) {
      return <Database className="h-4 w-4 text-green-500" />
    }
    
    // Report activities
    if (['submit_report', 'approve_report', 'reject_report', 'generate_report', 'generate_narrative'].includes(type)) {
      return <Activity className="h-4 w-4 text-orange-500" />
    }
    
    // Evacuation activities
    if (['create_evacuation', 'update_evacuation', 'delete_evacuation'].includes(type)) {
      return <AlertTriangle className="h-4 w-4 text-red-500" />
    }
    
    // Assistance activities
    if (['assistance_create', 'assistance_update', 'assistance_delete', 'assistance_view', 
         'assistance_validate', 'assistance_approve', 'assistance_reject', 'assistance_request_created',
         'assistance_request_updated', 'assistance_request_validated'].includes(type)) {
      return <Settings className="h-4 w-4 text-cyan-500" />
    }
    
    // Validation comment activities
    if (['validation_comment_submit', 'validation_comment_update', 'validation_comment_reply',
         'validation_comment_delete', 'validation_reply_delete', 'assistance_validation_comment_submit',
         'assistance_validation_comment_update', 'assistance_validation_comment_reply',
         'assistance_validation_comment_delete', 'assistance_validation_reply_delete'].includes(type)) {
      return <Activity className="h-4 w-4 text-indigo-500" />
    }
    
    return <Activity className="h-4 w-4 text-gray-500" />
  }

  const getStatusBadge = (status: string | null | undefined) => {
    switch (status?.toLowerCase()) {
      case 'success':
      case 'completed':
      case 'approved':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Success</Badge>
      case 'failed':
      case 'error':
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800 border-red-200">Failed</Badge>
      case 'pending':
      case 'in_progress':
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Pending</Badge>
      case 'warning':
      case 'caution':
        return <Badge className="bg-orange-100 text-orange-800 border-orange-200">Warning</Badge>
      case 'info':
      case 'information':
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Info</Badge>
      case 'validated':
        return <Badge className="bg-purple-100 text-purple-800 border-purple-200">Validated</Badge>
      default:
        return <Badge variant="outline">{status || 'Unknown'}</Badge>
    }
  }

  const uniqueActivityTypes = [...new Set(activityLogs.map(log => log.activity_type))].filter(Boolean)
  
  // All valid activity types from database constraints
  const validActivityTypes = [
    'LOGIN', 'LOGOUT', 'create', 'update', 'delete', 'create_account', 
    'update_account', 'delete_account', 'submit_report', 'approve_report', 
    'reject_report', 'create_evacuation', 'update_evacuation', 'delete_evacuation',
    'validation_comment_submit', 'validation_comment_update', 'validation_comment_reply',
    'validation_comment_delete', 'validation_reply_delete', 'generate_report', 
    'generate_narrative', 'assistance_create', 'assistance_update', 'assistance_delete',
    'assistance_view', 'assistance_validate', 'assistance_approve', 'assistance_reject',
    'assistance_request_created', 'assistance_request_updated', 'assistance_request_validated',
    'assistance_validation_comment_submit', 'assistance_validation_comment_update',
    'assistance_validation_comment_reply', 'assistance_validation_comment_delete',
    'assistance_validation_reply_delete'
  ]
  
  // Combine actual activity types with valid ones for comprehensive filtering
  const allActivityTypes = [...new Set([...uniqueActivityTypes, ...validActivityTypes])].sort()
  
  // All valid activity categories from database constraints
  const validActivityCategories = [
    'account', 'incident', 'authentication', 'session', 
    'incident validation communication', 'evacuation', 
    'assistance validation communication', 'assistance management',
    'assistance creation', 'assistance update', 'assistance deletion'
  ]
  
  const uniqueActivityCategories = [...new Set(activityLogs.map(log => log.activity_category))].filter(Boolean)
  const allActivityCategories = [...new Set([...uniqueActivityCategories, ...validActivityCategories])].sort()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              placeholder="Search activity logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 w-64"
            />
          </div>
          <Select value={activityFilter} onValueChange={setActivityFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by activity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Activities</SelectItem>
              {allActivityTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {allActivityCategories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="success">Success</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
              <SelectItem value="error">Error</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="warning">Warning</SelectItem>
              <SelectItem value="caution">Caution</SelectItem>
              <SelectItem value="info">Info</SelectItem>
              <SelectItem value="information">Information</SelectItem>
              <SelectItem value="validated">Validated</SelectItem>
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
          Showing {startIndex + 1}-{Math.min(endIndex, filteredLogs.length)} of {filteredLogs.length} logs
        </div>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12"></TableHead>
              <TableHead>User</TableHead>
              <TableHead>Activity</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Target</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Timestamp</TableHead>
              <TableHead>IP Address</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedLogs.map((log) => (
              <TableRow key={log.log_id}>
                <TableCell>
                  {getActivityIcon(log.activity_type)}
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium">
                      {log.account?.profile?.firstname && log.account?.profile?.lastname
                        ? `${log.account.profile.firstname} ${log.account.profile.lastname}`
                        : log.account?.username || 'System'
                      }
                    </span>
                    <span className="text-sm text-gray-500">
                      {log.user_level || log.account?.user_level?.position || 'N/A'}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="font-medium">
                    {log.activity_type?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {log.activity_category?.charAt(0).toUpperCase() + log.activity_category?.slice(1)}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    {log.target_name && (
                      <span className="font-medium text-sm">{log.target_name}</span>
                    )}
                    {log.target_table && (
                      <span className="text-xs text-gray-500">{log.target_table}</span>
                    )}
                  </div>
                </TableCell>
                <TableCell>{getStatusBadge(log.status)}</TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="text-sm">
                      {new Date(log.timestamp).toLocaleDateString()}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-sm font-mono text-gray-600">
                    {log.ip_address || 'N/A'}
                  </span>
                </TableCell>
              </TableRow>
            ))}
            {paginatedLogs.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                  No activity logs found matching your criteria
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
            Showing {startIndex + 1} to {Math.min(endIndex, filteredLogs.length)} of {filteredLogs.length} entries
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
    </div>
  )
}
