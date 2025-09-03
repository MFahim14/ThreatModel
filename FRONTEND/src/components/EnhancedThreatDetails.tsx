import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  AlertTriangle, 
  ExternalLink, 
  Shield, 
  Target, 
  Users, 
  Network, 
  FileText,
  Zap,
  Clock,
  AlertCircle,
  CheckCircle,
  Info,
  ArrowUpRight,
  Lock,
  Eye
} from "lucide-react";
import { ThreatModelData } from "@/services/threatDataService";

interface EnhancedThreatDetailsProps {
  data: ThreatModelData;
  selectedThreat: string | null;
  onThreatSelect: (threatId: string | null) => void;
}

const EnhancedThreatDetails = ({ data, selectedThreat, onThreatSelect }: EnhancedThreatDetailsProps) => {
  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case "critical":
        return "bg-red-100 text-red-800 border-red-200";
      case "high":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low":
        return "bg-green-100 text-green-800 border-green-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact.toLowerCase()) {
      case "very high":
        return "bg-red-100 text-red-800 border-red-200";
      case "high":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low":
        return "bg-green-100 text-green-800 border-green-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getRelatedControls = (threatId: string) => {
    return Object.entries(data.controls).filter(([_, control]) => 
      control.mitigate.some(m => m.threat === threatId)
    );
  };

  const getThreatsByFeatureClass = (featureClassId: string) => {
    return Object.entries(data.threats).filter(([_, threat]) => 
      threat.feature_class === featureClassId
    );
  };

  const getThreatsByGoal = (goal: string) => {
    return Object.entries(data.threats).filter(([_, threat]) => 
      threat.hlgoal.toLowerCase() === goal.toLowerCase()
    );
  };

  const threatGoals = [...new Set(Object.values(data.threats).map(t => t.hlgoal))];

  return (
    <div className="space-y-6">
      {/* Threat Overview Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-red-700">
                  {Object.values(data.threats).filter(t => t.cvss_severity.toLowerCase() === 'critical').length}
                </div>
                <p className="text-sm text-red-600 font-medium">Critical</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Target className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-700">
                  {Object.values(data.threats).filter(t => t.cvss_severity.toLowerCase() === 'high').length}
                </div>
                <p className="text-sm text-orange-600 font-medium">High</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Shield className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-700">
                  {Object.keys(data.controls).length}
                </div>
                <p className="text-sm text-blue-600 font-medium">Controls</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Eye className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-green-700">
                  {Object.keys(data.feature_classes).length}
                </div>
                <p className="text-sm text-green-600 font-medium">Features</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Threat Analysis */}
      <Tabs defaultValue="threats" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="threats">Threat Analysis</TabsTrigger>
          <TabsTrigger value="goals">Attack Goals</TabsTrigger>
          <TabsTrigger value="features">Feature Classes</TabsTrigger>
          <TabsTrigger value="controls">Security Controls</TabsTrigger>
        </TabsList>

        <TabsContent value="threats" className="space-y-6">
          <div className="grid gap-4">
            {Object.entries(data.threats).map(([threatId, threat]) => (
              <Card key={threatId} className={`cursor-pointer transition-all hover:shadow-lg ${
                selectedThreat === threatId ? 'ring-2 ring-primary shadow-lg' : ''
              }`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <AlertTriangle className="h-5 w-5 text-red-500" />
                        <CardTitle className="text-lg">{threat.name}</CardTitle>
                        <Badge className={getSeverityColor(threat.cvss_severity)}>
                          {threat.cvss_severity.toUpperCase()}
                        </Badge>
                        <Badge variant="outline" className="font-mono">
                          CVSS: {threat.cvss_score}
                        </Badge>
                      </div>
                      <CardDescription className="text-base leading-relaxed">
                        {threat.description}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Threat Details Grid */}
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Target className="h-4 w-4" />
                          <span className="font-medium">Attack Goal:</span>
                        </div>
                        <p className="font-medium">{threat.hlgoal}</p>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Network className="h-4 w-4" />
                          <span className="font-medium">Feature Class:</span>
                        </div>
                        <p className="font-medium">{threat.feature_class}</p>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Users className="h-4 w-4" />
                          <span className="font-medium">Access Required:</span>
                        </div>
                        <div className="space-y-1">
                          {threat.access ? Object.entries(threat.access).map(([level, permission]) => (
                            <Badge key={level} variant="outline" className="text-xs">
                              {level}: {permission}
                            </Badge>
                          )) : (
                            <span className="text-muted-foreground">Not specified</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* MITRE ATT&CK Mapping */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Shield className="h-4 w-4" />
                        <span className="font-medium">MITRE ATT&CK Techniques:</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {threat.mitre_attack.split(',').map((technique) => (
                          <Badge key={technique} variant="outline" className="text-xs hover:bg-primary hover:text-primary-foreground transition-colors">
                            {technique.trim()}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* CVSS Details */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Info className="h-4 w-4" />
                        <span className="font-medium">CVSS Vector:</span>
                      </div>
                      <code className="text-xs bg-muted p-2 rounded font-mono break-all">
                        {threat.cvss}
                      </code>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between pt-2 border-t">
                      <div className="text-sm text-muted-foreground">
                        {getRelatedControls(threatId).length} related controls
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onThreatSelect(selectedThreat === threatId ? null : threatId)}
                        >
                          {selectedThreat === threatId ? 'Hide Controls' : 'View Controls'}
                        </Button>
                        <Button variant="outline" size="sm">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Details
                        </Button>
                      </div>
                    </div>

                    {/* Related Controls - shown when threat is selected */}
                    {selectedThreat === threatId && (
                      <div className="mt-4 p-4 bg-muted/30 rounded-lg border">
                        <h4 className="font-medium text-foreground mb-3 flex items-center gap-2">
                          <Shield className="h-4 w-4" />
                          Mitigating Controls
                        </h4>
                        <div className="space-y-3">
                          {getRelatedControls(threatId).map(([controlId, control]) => (
                            <div key={controlId} className="p-3 bg-card rounded border">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <h5 className="font-medium text-sm">{controlId}</h5>
                                  <p className="text-xs text-muted-foreground mt-1">{control.description}</p>
                                </div>
                                <div className="flex gap-1 ml-2">
                                  <Badge variant="outline" className={`text-xs ${getImpactColor(control.mitigate.find(m => m.threat === threatId)?.impact || 'medium')}`}>
                                    {control.mitigate.find(m => m.threat === threatId)?.impact || 'Unknown'} impact
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">
                                    {control.effort} effort
                                  </Badge>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="goals" className="space-y-6">
          <div className="grid gap-6">
            {threatGoals.map((goal) => (
              <Card key={goal}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    {goal}
                  </CardTitle>
                  <CardDescription>
                    Threats targeting this attack goal
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3">
                    {getThreatsByGoal(goal).map(([threatId, threat]) => (
                      <div key={threatId} className="flex items-center justify-between p-3 bg-muted/30 rounded border">
                        <div className="flex items-center gap-3">
                          <Badge className={getSeverityColor(threat.cvss_severity)}>
                            {threat.cvss_severity}
                          </Badge>
                          <span className="font-medium">{threat.name}</span>
                        </div>
                        <Badge variant="outline" className="font-mono">
                          CVSS: {threat.cvss_score}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="features" className="space-y-6">
          <div className="grid gap-6">
            {Object.entries(data.feature_classes).map(([key, featureClass]) => (
              <Card key={key}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    {featureClass.name}
                  </CardTitle>
                  <CardDescription>{featureClass.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {featureClass.long_description && (
                      <div className="text-sm text-muted-foreground" dangerouslySetInnerHTML={{ __html: featureClass.long_description }} />
                    )}
                    
                    <div className="space-y-2">
                      <h5 className="font-medium text-sm">Associated Threats:</h5>
                      <div className="grid gap-2">
                        {getThreatsByFeatureClass(key).map(([threatId, threat]) => (
                          <div key={threatId} className="flex items-center justify-between p-2 bg-muted/20 rounded text-sm">
                            <span>{threat.name}</span>
                            <Badge className={getSeverityColor(threat.cvss_severity)}>
                              {threat.cvss_severity}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="controls" className="space-y-6">
          <div className="grid gap-6">
            {Object.entries(data.controls).map(([controlId, control]) => (
              <Card key={controlId}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    {controlId}
                  </CardTitle>
                  <CardDescription>{control.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-muted-foreground">Priority:</span>
                        <Badge className={`ml-2 ${getImpactColor(control.weighted_priority)}`}>
                          {control.weighted_priority}
                        </Badge>
                      </div>
                      <div>
                        <span className="font-medium text-muted-foreground">Effort:</span>
                        <Badge variant="outline" className="ml-2">{control.effort}</Badge>
                      </div>
                      <div>
                        <span className="font-medium text-muted-foreground">COSO:</span>
                        <span className="ml-2">{control.coso}</span>
                      </div>
                      <div>
                        <span className="font-medium text-muted-foreground">NIST CSF:</span>
                        <span className="ml-2">{control.nist_csf}</span>
                      </div>
                    </div>
                    
                    <div>
                      <span className="font-medium text-muted-foreground">Testing:</span>
                      <p className="mt-1 text-sm">{control.testing}</p>
                    </div>

                    <div>
                      <span className="font-medium text-muted-foreground">Mitigates Threats:</span>
                      <div className="mt-2 space-y-2">
                        {control.mitigate.map((mitigation, index) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-muted/20 rounded">
                            <span className="text-sm">{mitigation.threat}</span>
                            <Badge className={getImpactColor(mitigation.impact)}>
                              {mitigation.impact} impact
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EnhancedThreatDetails;
