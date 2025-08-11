import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, MapPin, AlertTriangle, ExternalLink } from 'lucide-react';
import { NewsItem } from '@/lib/data/news-data';
import { getStatusColor, getSeverityColor, getRegionFullName } from '@/lib/constants/regions';
import { formatDistanceToNow } from 'date-fns';

interface NewsCardProps {
  news: NewsItem;
  onViewReport?: (reportLink: string) => void;
}

export function NewsCard({ news, onViewReport }: NewsCardProps) {
  const handleViewReport = () => {
    if (news.reportLink && onViewReport) {
      onViewReport(news.reportLink);
    }
  };

  return (
    <Card className="h-full hover:shadow-lg transition-shadow duration-200 border-l-4 border-l-blue-500">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="text-xs font-medium">
              {news.region}
            </Badge>
            <Badge 
              variant="outline" 
              className={`text-xs font-medium ${getStatusColor(news.status)}`}
            >
              {news.status}
            </Badge>
            {news.severity && (
              <Badge 
                variant="outline" 
                className={`text-xs font-medium ${getSeverityColor(news.severity)}`}
              >
                {news.severity}
              </Badge>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <AlertTriangle className="h-4 w-4 text-orange-500" />
          <span className="font-medium text-foreground">{news.disasterType}</span>
        </div>
        
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4" />
          <span>{news.location}</span>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <p className="text-sm text-muted-foreground leading-relaxed mb-4">
          {news.description}
        </p>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>
              Updated {formatDistanceToNow(news.lastUpdated, { addSuffix: true })}
            </span>
          </div>
          
          {news.reportLink && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleViewReport}
              className="text-xs h-8 px-3"
            >
              <ExternalLink className="h-3 w-3 mr-1" />
              View Report
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default NewsCard;