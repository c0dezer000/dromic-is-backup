'use client'

import { 
  LucideIcon,
  Download, 
  FileText, 
  Shield, 
  Map,
  AlertTriangle,
  BookOpen,
  ExternalLink
} from 'lucide-react'

interface DownloadResource {
  id: string
  title: string
  description: string
  type: 'pdf' | 'doc' | 'xls' | 'map' | 'guide'
  size: string
  downloadCount: number
  category: string
  icon: LucideIcon
}

interface DownloadResourcesProps {
  className?: string
}

export function DownloadResources({ className = '' }: DownloadResourcesProps) {
  // Sample resource data - in real app, this would come from props or API
  const resources: DownloadResource[] = [
    {
      id: '1',
      title: 'Emergency Response Manual',
      description: 'Complete guide for emergency response procedures',
      type: 'pdf',
      size: '2.5 MB',
      downloadCount: 245,
      category: 'Manual',
      icon: BookOpen
    },
    {
      id: '2', 
      title: 'Evacuation Center Directory',
      description: 'List of all evacuation centers in the region',
      type: 'xls',
      size: '1.2 MB',
      downloadCount: 189,
      category: 'Directory',
      icon: Shield
    },
    {
      id: '3',
      title: 'Hazard Maps Collection',
      description: 'Regional hazard and risk assessment maps',
      type: 'map',
      size: '8.7 MB',
      downloadCount: 156,
      category: 'Maps',
      icon: Map
    },
    {
      id: '4',
      title: 'Incident Report Template',
      description: 'Standard template for incident reporting',
      type: 'doc',
      size: '0.5 MB',
      downloadCount: 320,
      category: 'Template',
      icon: FileText
    },
    {
      id: '5',
      title: 'Safety Guidelines',
      description: 'Public safety guidelines and protocols',
      type: 'pdf',
      size: '1.8 MB',
      downloadCount: 278,
      category: 'Guidelines',
      icon: AlertTriangle
    }
  ]

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'pdf': return 'bg-red-100 text-red-800'
      case 'doc': return 'bg-blue-100 text-blue-800'
      case 'xls': return 'bg-green-100 text-green-800'
      case 'map': return 'bg-purple-100 text-purple-800'
      case 'guide': return 'bg-orange-100 text-orange-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Main Resources Card */}
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-sm border border-gray-100/50 p-6 hover:shadow-md transition-all duration-500">
        {/* Elegant Header */}
        <div className="flex items-center gap-4 mb-6">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-2xl blur-md opacity-20"></div>
            <div className="relative p-3 bg-gradient-to-br from-blue-50 via-white to-indigo-50 rounded-2xl border border-blue-100/50">
              <Download className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900 tracking-tight mb-1">Resources</h3>
            <p className="text-sm text-gray-600">Download essential documents</p>
          </div>
        </div>

        {/* Resources List */}
        <div className="space-y-3">
          {resources.map((resource) => {
            const IconComponent = resource.icon
            return (
              <div
                key={resource.id}
                className="group p-4 rounded-2xl border border-gray-50 hover:border-blue-100 hover:bg-gradient-to-r hover:from-blue-50/30 hover:to-indigo-50/30 transition-all duration-300 cursor-pointer"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 p-2.5 bg-blue-50 rounded-xl border border-blue-100/50 group-hover:scale-105 transition-transform duration-200">
                    <IconComponent className="w-4 h-4 text-blue-600" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 text-sm mb-1 line-clamp-1">
                          {resource.title}
                        </h4>
                        <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                          {resource.description}
                        </p>
                      </div>
                      <button className="opacity-0 group-hover:opacity-100 p-2 hover:bg-blue-50 rounded-xl transition-all duration-200">
                        <Download className="w-4 h-4 text-blue-600" />
                      </button>
                    </div>
                    
                    <div className="flex items-center gap-3 pt-2 border-t border-gray-50">
                      <div className={`px-2 py-1 rounded-lg text-xs font-medium ${getTypeColor(resource.type)}`}>
                        {resource.type.toUpperCase()}
                      </div>
                      <span className="text-xs text-gray-500 font-medium">{resource.size}</span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-500">{resource.downloadCount} downloads</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        
        {/* View All Button */}
        <div className="mt-6 pt-4 border-t border-gray-100/50">
          <button className="w-full p-3 bg-gradient-to-r from-gray-50 to-gray-100 hover:from-blue-50 hover:to-indigo-50 rounded-2xl font-medium text-sm text-gray-700 hover:text-blue-700 transition-all duration-300 flex items-center justify-center gap-2 group">
            <ExternalLink className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
            View All Resources
          </button>
        </div>
      </div>
      
      {/* Stats Card */}
      <div className="bg-gradient-to-br from-gray-50/80 via-white to-gray-50/80 rounded-3xl p-6 border border-gray-100/50">
        <h4 className="font-bold text-gray-900 mb-4 text-sm">Resource Statistics</h4>
        <div className="space-y-4">
          {[
            { label: 'Total Downloads', value: '1,188', color: 'from-blue-400 to-blue-500' },
            { label: 'Available Resources', value: '24', color: 'from-green-400 to-green-500' },
            { label: 'Categories', value: '6', color: 'from-purple-400 to-purple-500' }
          ].map((stat, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-white/60 rounded-2xl border border-gray-100/50">
              <span className="text-sm font-medium text-gray-700">{stat.label}</span>
              <div className={`text-lg font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                {stat.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
