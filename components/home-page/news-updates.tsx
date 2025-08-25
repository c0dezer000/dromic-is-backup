import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Newspaper,
  Calendar,
  AlertTriangle,
  Info,
  CheckCircle,
  ExternalLink,
  Bell
} from 'lucide-react'

interface NewsUpdate {
  id?: string
  title?: string
  content?: string
  category?: string
  priority?: 'high' | 'medium' | 'low'
  publishedAt?: Date
  author?: string
}

interface NewsUpdatesProps {
  news?: NewsUpdate[]
}

export function NewsUpdates({ news = [] }: NewsUpdatesProps) {
  // Sample news data
  const sampleNews: NewsUpdate[] = [
    {
      id: '1',
      title: 'Enhanced Weather Monitoring System Now Active',
      content: 'The new automated weather monitoring system has been deployed across all regions to provide real-time weather data and early warnings.',
      category: 'System Update',
      priority: 'high',
      publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      author: 'DROMIC Admin'
    },
    {
      id: '2',
      title: 'Training Schedule for Q1 2024 Released',
      content: 'All QRT members and coordinators are required to attend the quarterly training sessions. Registration is now open.',
      category: 'Training',
      priority: 'medium',
      publishedAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
      author: 'Training Coordinator'
    },
    {
      id: '3',
      title: 'System Maintenance Scheduled',
      content: 'Routine system maintenance will be performed on Sunday, 3:00 AM - 6:00 AM PHT. Some services may be temporarily unavailable.',
      category: 'Maintenance',
      priority: 'low',
      publishedAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      author: 'IT Support'
    },
    {
      id: '4',
      title: 'New Emergency Response Protocol',
      content: 'Updated protocols for handling flood-related emergencies have been implemented. All personnel should review the new guidelines.',
      category: 'Emergency Protocol',
      priority: 'high',
      publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      author: 'Response Coordinator'
    }
  ]

  const displayNews = news.length > 0 ? news : sampleNews

  // Helper functions
  const getPriorityIcon = (priority: string | undefined) => {
    switch (priority) {
      case 'high':
        return { icon: AlertTriangle, color: 'text-red-600' }
      case 'medium':
        return { icon: Info, color: 'text-yellow-600' }
      default:
        return { icon: CheckCircle, color: 'text-green-600' }
    }
  }

  const getPriorityBadge = (priority: string | undefined) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      default:
        return 'bg-green-100 text-green-800 border-green-200'
    }
  }

  const getCategoryColor = (category: string | undefined) => {
    switch (category?.toLowerCase()) {
      case 'system update':
        return 'bg-blue-100 text-blue-800'
      case 'training':
        return 'bg-purple-100 text-purple-800'
      case 'maintenance':
        return 'bg-orange-100 text-orange-800'
      case 'emergency protocol':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const formatRelativeTime = (timestamp: Date | undefined): string => {
    if (!timestamp) return 'Unknown time'
    
    const now = new Date()
    const diffInMs = now.getTime() - new Date(timestamp).getTime()
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60))
    const diffInHours = Math.floor(diffInMinutes / 60)
    const diffInDays = Math.floor(diffInHours / 24)

    if (diffInMinutes < 1) return 'Just now'
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    if (diffInHours < 24) return `${diffInHours}h ago`
    if (diffInDays < 30) return `${diffInDays}d ago`
    
    return new Date(timestamp).toLocaleDateString()
  }

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Newspaper className="w-5 h-5 text-blue-600" />
          News & Updates
        </CardTitle>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700">
            <Bell className="w-4 h-4 mr-2" />
            Subscribe
          </Button>
          <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700">
            <ExternalLink className="w-4 h-4 mr-2" />
            View All
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {displayNews.slice(0, 8).map((newsItem, index) => {
            const priorityInfo = getPriorityIcon(newsItem.priority)
            const PriorityIcon = priorityInfo.icon
            
            return (
              <div 
                key={newsItem.id || index} 
                className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200 group cursor-pointer"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-3 flex-1">
                    <PriorityIcon className={`w-5 h-5 mt-0.5 ${priorityInfo.color}`} />
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors duration-200 line-clamp-2">
                        {newsItem.title || 'No title'}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge className={getPriorityBadge(newsItem.priority)}>
                          {newsItem.priority?.toUpperCase() || 'LOW'}
                        </Badge>
                        <Badge variant="secondary" className={getCategoryColor(newsItem.category)}>
                          {newsItem.category || 'General'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                  {newsItem.content || 'No content available'}
                </p>

                {/* Footer */}
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>{formatRelativeTime(newsItem.publishedAt)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span>by {newsItem.author || 'Unknown'}</span>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1 h-auto text-blue-600"
                  >
                    <ExternalLink className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            )
          })}
          
          {/* Empty State */}
          {displayNews.length === 0 && (
            <div className="text-center py-8">
              <Newspaper className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No news updates</p>
              <p className="text-sm text-gray-400">Updates will appear here when available</p>
            </div>
          )}
        </div>
        
        {/* News Summary */}
        <div className="mt-6 pt-4 border-t border-gray-100">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-red-600">
                {displayNews.filter(n => n.priority === 'high').length}
              </p>
              <p className="text-xs text-gray-600">High Priority</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-yellow-600">
                {displayNews.filter(n => n.priority === 'medium').length}
              </p>
              <p className="text-xs text-gray-600">Medium Priority</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">
                {displayNews.filter(n => 
                  n.publishedAt && 
                  new Date(n.publishedAt) > new Date(Date.now() - 24 * 60 * 60 * 1000)
                ).length}
              </p>
              <p className="text-xs text-gray-600">Today&apos;s Updates</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
