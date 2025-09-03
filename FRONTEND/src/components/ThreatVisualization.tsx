import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp, 
  Target,
  Activity,
  Zap,
  Eye,
  Lock,
  Network,
  Users,
  FileText
} from "lucide-react";
import { ThreatModelData } from "@/services/threatDataService";

interface ThreatVisualizationProps {
  data: ThreatModelData;
}

const ThreatVisualization = ({ data }: ThreatVisualizationProps) => {
  // Prepare data for charts
  const threatSeverityData = Object.values(data.threats).reduce((acc, threat) => {
    const severity = threat.cvss_severity.toLowerCase();
    acc[severity] = (acc[severity] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const severityChartData = Object.entries(threatSeverityData).map(([severity, count]) => ({
    severity: severity.charAt(0).toUpperCase() + severity.slice(1),
    count,
    color: getSeverityColor(severity)
  }));

  const cvssScoreData = Object.values(data.threats)
    .map(threat => ({ score: threat.cvss_score, name: threat.name }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  const scorecardMetrics = Object.entries(data.scorecard).map(([key, metric]) => ({
    key,
    name: formatMetricName(key),
    score: metric.score,
    status: getStatusFromScore(metric.score),
    icon: getMetricIcon(key)
  }));

  const controlsByPriority = Object.values(data.controls).reduce((acc, control) => {
    const priority = control.weighted_priority;
    acc[priority] = (acc[priority] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const controlsChartData = Object.entries(controlsByPriority).map(([priority, count]) => ({
    priority,
    count,
    color: getPriorityColor(priority)
  }));

  function getSeverityColor(severity: string): string {
    switch (severity.toLowerCase()) {
      case "critical": return "#ef4444";
      case "high": return "#f97316";
      case "medium": return "#eab308";
      case "low": return "#22c55e";
      default: return "#6b7280";
    }
  }

  function getPriorityColor(priority: string): string {
    switch (priority.toLowerCase()) {
      case "high": return "#ef4444";
      case "medium": return "#f97316";
      case "low": return "#22c55e";
      default: return "#6b7280";
    }
  }

  function getStatusFromScore(score: string | number): 'good' | 'warning' | 'danger' {
    if (typeof score === 'number') {
      if (score >= 80) return 'good';
      if (score >= 60) return 'warning';
      return 'danger';
    }
    
    const scoreStr = score.toString().toLowerCase();
    if (scoreStr.includes('yes') || scoreStr.includes('100')) return 'good';
    if (scoreStr.includes('no') || scoreStr === '0') return 'danger';
    return 'warning';
  }

  function formatMetricName(key: string): string {
    return key.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  }

  function getMetricIcon(key: string) {
    if (key.includes('encryption')) return <Lock className="h-4 w-4" />;
    if (key.includes('identity') || key.includes('iam')) return <Users className="h-4 w-4" />;
    if (key.includes('network')) return <Network className="h-4 w-4" />;
    if (key.includes('event') || key.includes('api')) return <FileText className="h-4 w-4" />;
    return <Shield className="h-4 w-4" />;
  }

  const totalThreats = Object.keys(data.threats).length;
  const criticalThreats = Object.values(data.threats).filter(t => t.cvss_severity.toLowerCase() === 'critical').length;
  const highThreats = Object.values(data.threats).filter(t => t.cvss_severity.toLowerCase() === 'high').length;
  const totalControls = Object.keys(data.controls).length;

  return (
    <div className="space-y-6">
      {/* Key Metrics Overview */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-red-700">{criticalThreats}</div>
                <p className="text-sm text-red-600 font-medium">Critical Threats</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Target className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-700">{highThreats}</div>
                <p className="text-sm text-orange-600 font-medium">High Threats</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Shield className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-700">{totalControls}</div>
                <p className="text-sm text-blue-600 font-medium">Total Controls</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Activity className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-green-700">{totalThreats}</div>
                <p className="text-sm text-green-600 font-medium">Total Threats</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Visualizations */}
      <Tabs defaultValue="threats" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="threats">Threat Distribution</TabsTrigger>
          <TabsTrigger value="cvss">CVSS Scores</TabsTrigger>
          <TabsTrigger value="controls">Controls</TabsTrigger>
          <TabsTrigger value="scorecard">Scorecard</TabsTrigger>
        </TabsList>

        <TabsContent value="threats" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Threat Severity Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Threat Severity Distribution
                </CardTitle>
                <CardDescription>
                  Breakdown of threats by CVSS severity level
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={severityChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ severity, count }) => `${severity}: ${count}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {severityChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Threat Count by Feature Class */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Threats by Feature Class
                </CardTitle>
                <CardDescription>
                  Number of threats associated with each feature class
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={Object.entries(data.feature_classes).map(([key, fc]) => ({
                    name: fc.name,
                    threats: Object.values(data.threats).filter(t => t.feature_class === key).length
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="threats" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="cvss" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Top 10 CVSS Scores
              </CardTitle>
              <CardDescription>
                Highest CVSS scores across all identified threats
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={cvssScoreData} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" domain={[0, 10]} />
                  <YAxis dataKey="name" width={200} />
                  <Tooltip />
                  <Bar dataKey="score" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="controls" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Controls by Priority */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Controls by Priority
                </CardTitle>
                <CardDescription>
                  Distribution of security controls by priority level
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={controlsChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ priority, count }) => `${priority}: ${count}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {controlsChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Controls by Effort */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Controls by Effort
                </CardTitle>
                <CardDescription>
                  Implementation effort required for each control
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={Object.values(data.controls).reduce((acc, control) => {
                    const effort = control.effort;
                    acc[effort] = (acc[effort] || 0) + 1;
                    return acc;
                  }, {} as Record<string, number>)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="effort" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="scorecard" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security Scorecard Metrics
              </CardTitle>
              <CardDescription>
                Detailed breakdown of security posture metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {scorecardMetrics.map((metric) => (
                  <div key={metric.key} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {metric.icon}
                        <span className="text-sm font-medium">{metric.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium truncate max-w-32" 
                              dangerouslySetInnerHTML={{ __html: metric.score.toString() }} />
                        <Badge variant="outline" className={`
                          ${metric.status === 'good' ? 'border-success text-success' : ''}
                          ${metric.status === 'warning' ? 'border-warning text-warning' : ''}
                          ${metric.status === 'danger' ? 'border-danger text-danger' : ''}
                        `}>
                          {metric.status}
                        </Badge>
                      </div>
                    </div>
                    <Progress 
                      value={getProgressValue(metric.score, metric.status)} 
                      className={`h-2 ${
                        metric.status === 'good' ? '[&>div]:bg-success' : 
                        metric.status === 'warning' ? '[&>div]:bg-warning' : 
                        '[&>div]:bg-danger'
                      }`}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

function getProgressValue(score: string | number, status: string): number {
  if (typeof score === 'number') {
    return Math.min(score, 100);
  }
  
  if (status === 'good') return 100;
  if (status === 'warning') return 50;
  return 0;
}

export default ThreatVisualization;
