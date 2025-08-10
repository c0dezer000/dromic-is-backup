import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowRight, Lock } from 'lucide-react';
import { QuickAccessItem } from '@/lib/data/quick-access-data';

interface QuickAccessCardProps {
  item: QuickAccessItem;
  userRole?: string;
  isAuthenticated?: boolean;
  onClick?: () => void;
}

export function QuickAccessCard({ 
  item, 
  userRole, 
  isAuthenticated = false, 
  onClick 
}: QuickAccessCardProps) {
  const IconComponent = item.icon;
  
  // Check if user has access to this item
  const hasAccess = () => {
    if (!item.requiresAuth) return true;
    if (!isAuthenticated) return false;
    if (!item.roles || !userRole) return false;
    return item.roles.includes(userRole);
  };

  const isAccessible = hasAccess();
  const needsAuth = item.requiresAuth && !isAuthenticated;

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'public':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'responder':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'admin':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'reports':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'public':
        return 'Public Access';
      case 'responder':
        return 'Responder Only';
      case 'admin':
        return 'Admin Only';
      case 'reports':
        return 'Reports & Analytics';
      default:
        return category;
    }
  };

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (isAccessible) {
      // Handle navigation - in a real app, this would use Next.js router
      console.log('Navigating to:', item.href);
    }
  };

  return (
    <Card 
      className={`
        h-full transition-all duration-200 cursor-pointer group
        ${isAccessible 
          ? 'hover:shadow-lg hover:scale-[1.02] border-l-4 border-l-blue-500' 
          : 'opacity-60 cursor-not-allowed border-l-4 border-l-gray-300'
        }
      `}
      onClick={handleClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className={`
              p-2 rounded-lg transition-colors duration-200
              ${isAccessible 
                ? 'bg-blue-100 text-blue-600 group-hover:bg-blue-200' 
                : 'bg-gray-100 text-gray-400'
              }
            `}>
              <IconComponent className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h3 className={`
                font-semibold text-sm transition-colors duration-200
                ${isAccessible 
                  ? 'text-gray-900 group-hover:text-blue-600' 
                  : 'text-gray-500'
                }
              `}>
                {item.title}
              </h3>
            </div>
          </div>
          
          {needsAuth && (
            <Lock className="h-4 w-4 text-gray-400" />
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <Badge 
            variant="outline" 
            className={`text-xs ${getCategoryColor(item.category)}`}
          >
            {getCategoryLabel(item.category)}
          </Badge>
          
          {item.isExternal && (
            <Badge variant="outline" className="text-xs">
              External
            </Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <p className={`
          text-sm leading-relaxed mb-4
          ${isAccessible ? 'text-gray-600' : 'text-gray-400'}
        `}>
          {item.description}
        </p>
        
        <div className="flex items-center justify-between">
          {needsAuth ? (
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Lock className="h-3 w-3" />
              <span>Login Required</span>
            </div>
          ) : !isAccessible ? (
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Lock className="h-3 w-3" />
              <span>Access Restricted</span>
            </div>
          ) : (
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-xs h-8 px-3 group-hover:bg-blue-50 group-hover:text-blue-600"
            >
              <span>Access</span>
              <ArrowRight className="h-3 w-3 ml-1 transition-transform group-hover:translate-x-1" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default QuickAccessCard;