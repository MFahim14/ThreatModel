import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Shield, Lock, Network, FileText, Users } from "lucide-react";

interface SecurityScorecardProps {
  scorecard: Record<string, { score: string | number }>;
}

const SecurityScorecard = ({ scorecard }: SecurityScorecardProps) => {
  const getIcon = (metric: string) => {
    if (metric.includes('encryption')) return <Lock className="h-5 w-5" />;
    if (metric.includes('identity') || metric.includes('iam')) return <Users className="h-5 w-5" />;
    if (metric.includes('network')) return <Network className="h-5 w-5" />;
    if (metric.includes('event') || metric.includes('api')) return <FileText className="h-5 w-5" />;
    return <Shield className="h-5 w-5" />;
  };

  const getMetricName = (key: string) => {
    return key.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const getStatusFromScore = (score: string | number) => {
    if (typeof score === 'number') {
      if (score >= 80) return 'good';
      if (score >= 60) return 'warning';
      return 'danger';
    }
    
    const scoreStr = score.toString().toLowerCase();
    if (scoreStr.includes('yes') || scoreStr.includes('100')) return 'good';
    if (scoreStr.includes('no') || scoreStr === '0') return 'danger';
    return 'warning';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Security Scorecard
        </CardTitle>
        <CardDescription>
          Security posture assessment across key domains
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {Object.entries(scorecard).map(([key, metric]) => {
            const status = getStatusFromScore(metric.score);
            const numericScore = typeof metric.score === 'number' ? metric.score : 
              metric.score.toString().includes('%') ? parseInt(metric.score) : 
              status === 'good' ? 100 : status === 'warning' ? 50 : 0;
            
            return (
              <div key={key} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getIcon(key)}
                    <span className="text-sm font-medium">{getMetricName(key)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium truncate max-w-32" dangerouslySetInnerHTML={{ __html: metric.score.toString() }} />
                    <Badge variant="outline" className={`
                      ${status === 'good' ? 'border-success text-success' : ''}
                      ${status === 'warning' ? 'border-warning text-warning' : ''}
                      ${status === 'danger' ? 'border-danger text-danger' : ''}
                    `}>
                      {status}
                    </Badge>
                  </div>
                </div>
                <Progress 
                  value={numericScore} 
                  className={`h-2 ${
                    status === 'good' ? '[&>div]:bg-success' : 
                    status === 'warning' ? '[&>div]:bg-warning' : 
                    '[&>div]:bg-danger'
                  }`}
                />
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default SecurityScorecard;