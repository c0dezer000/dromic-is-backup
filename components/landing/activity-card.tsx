import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, AlertTriangle, FileText, UserPlus, RefreshCw } from 'lucide-react';
import { RecentActivity } from '@/lib/data/quick-access-data';
import { formatDistanceToNow } from 'date-fns';

interface ActivityCardProps {
  activity: RecentActivity;
  onClick?: () => void;
}

export function ActivityCard({ activity, onClick }: ActivityCardProps) {
  const getActivityIcon = (type: RecentActivity['type']) => {
    switch (type) {
      case 'incident':
        return AlertTriangle;
      case 'report':
        return FileText;
      case 'registration':
        return UserPlus;
      case 'update':
        return RefreshCw;
      default:
        return FileText;
    }
  };

  const getActivityColor = (type: RecentActivity['type']) => {
    switch (type) {
      case 'incident':
        return 'text-red-600 bg-red-100';
      case 'report':
        return 'text-blue-600 bg-blue-100';
      case 'registration':
        return 'text-green-600 bg-green-100';
      case 'update':
        return 'text-orange-600 bg-orange-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status?: RecentActivity['status']) => {
    switch (status) {
      case 'active':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTypeLabel = (type: RecentActivity['type']) => {
    switch (type) {
      case 'incident':
        return 'Incident';
      case 'report':
        return 'Report';
      case 'registration':
        return 'Registration';
      case 'update':
        return 'Update';
      default:
        return 'Activity';
    }
  };

  const IconComponent = getActivityIcon(activity.type);
  const activityColor = getActivityColor(activity.type);

  return (
    <Card 
      className={`
        transition-all duration-200 cursor-pointer hover:shadow-md
        ${onClick ? 'hover:bg-gray-50' : ''}
      `}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          {/* Activity Icon */}
          <div className={`p-2 rounded-lg ${activityColor}`}>
            <IconComponent className="h-4 w-4" />
          </div>
          
          {/* Activity Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h4 className="font-medium text-sm text-gray-900 truncate">
                {activity.title}
              </h4>
              
              <div className="flex items-center gap-2 flex-shrink-0">
                {activity.region && (
                  <Badge variant="outline" className="text-xs">
                    {activity.region}
                  </Badge>
                )}
                
                {activity.status && (
                  <Badge 
                    variant="outline" 
                    className={`text-xs ${getStatusColor(activity.status)}`}
                  >
                    {activity.status}
                  </Badge>
                )}
              </div>
            </div>
            
            <p className="text-xs text-gray-600 leading-relaxed mb-3">
              {activity.description}
            </p>
            
            <div className="flex items-center justify-between">
              <Badge variant="secondary" className="text-xs">
                {getTypeLabel(activity.type)}
              </Badge>
              
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <Clock className="h-3 w-3" />
                <span>
                  {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default ActivityCard;