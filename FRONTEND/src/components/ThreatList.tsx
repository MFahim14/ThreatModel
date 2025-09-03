import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, ExternalLink, Shield } from "lucide-react";

interface ThreatListProps {
  threats: Record<string, {
    feature_class: string;
    name: string;
    description: string;
    access?: Record<string, string>;
    hlgoal: string;
    mitre_attack: string;
    cvss: string;
    retired: string;
    cvss_severity: string;
    cvss_score: number;
  }>;
  controls: Record<string, {
    coso: string;
    nist_csf: string;
    objective: string;
    retired: string;
    assured_by?: string;
    depends_on?: string;
    description: string;
    testing: string;
    effort: string;
    mitigate: Array<{
      threat: string;
      impact: string;
      priority: number;
      max_dependency: null | string;
      priority_overall: number;
      cvss: string;
    }>;
    feature_class: string[];
    weighted_priority: string;
    weighted_priority_score: number;
    queryable_objective_id: number;
    queryable_id: number;
  }>;
  selectedThreat: string | null;
  onThreatSelect: (threatId: string | null) => void;
}

const ThreatList = ({ threats, controls, selectedThreat, onThreatSelect }: ThreatListProps) => {
  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case "critical":
        return "danger";
      case "high":
        return "warning";
      case "medium":
        return "warning";
      case "low":
        return "success";
      default:
        return "secondary";
    }
  };

  const getRelatedControls = (threatId: string) => {
    return Object.entries(controls).filter(([_, control]) => 
      control.mitigate.some(m => m.threat === threatId)
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4">
        {Object.entries(threats).map(([threatId, threat]) => (
          <Card key={threatId} className={`cursor-pointer transition-all hover:shadow-md ${
            selectedThreat === threatId ? 'ring-2 ring-primary' : ''
          }`}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <AlertTriangle className="h-5 w-5" />
                    {threat.name}
                    <Badge 
                      variant="outline"
                      className={`
                        ${threat.cvss_severity.toLowerCase() === 'critical' ? 'border-danger text-danger' : ''}
                        ${threat.cvss_severity.toLowerCase() === 'high' ? 'border-warning text-warning' : ''}
                        ${threat.cvss_severity.toLowerCase() === 'medium' ? 'border-warning text-warning' : ''}
                        ${threat.cvss_severity.toLowerCase() === 'low' ? 'border-success text-success' : ''}
                      `}
                    >
                      {threat.cvss_severity.toUpperCase()}
                    </Badge>
                  </CardTitle>
                  <CardDescription className="mt-2">
                    {threat.description}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-foreground">Attack Goal:</span>
                    <p className="text-muted-foreground">{threat.hlgoal}</p>
                  </div>
                  <div>
                    <span className="font-medium text-foreground">MITRE ATT&CK:</span>
                    <div className="flex gap-1 mt-1">
                      {threat.mitre_attack.split(',').map((technique) => (
                        <Badge key={technique} variant="outline" className="text-xs">
                          {technique.trim()}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-foreground">CVSS Score:</span>
                    <p className="text-muted-foreground">{threat.cvss_score}</p>
                  </div>
                  <div>
                    <span className="font-medium text-foreground">Feature Class:</span>
                    <p className="text-muted-foreground">{threat.feature_class}</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="text-sm text-muted-foreground">
                    {getRelatedControls(threatId).length} related controls
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onThreatSelect(selectedThreat === threatId ? null : threatId)}
                  >
                    {selectedThreat === threatId ? 'Hide Controls' : 'View Controls'}
                  </Button>
                </div>

                {/* Related Controls - shown when threat is selected */}
                {selectedThreat === threatId && (
                  <div className="mt-4 p-4 bg-muted/30 rounded-lg border">
                    <h4 className="font-medium text-foreground mb-3 flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      Mitigating Controls
                    </h4>
                    <div className="space-y-2">
                      {getRelatedControls(threatId).map(([controlId, control]) => (
                        <div key={controlId} className="p-3 bg-card rounded border">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h5 className="font-medium text-sm">{controlId}</h5>
                              <p className="text-xs text-muted-foreground mt-1">{control.description}</p>
                            </div>
                            <div className="flex gap-1 ml-2">
                              <Badge variant="outline" className="text-xs">
                                {control.weighted_priority} priority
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
    </div>
  );
};

export default ThreatList;