import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Shield, AlertTriangle, ArrowRight } from "lucide-react";
import { useState } from "react";

interface ControlsListProps {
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
}

const ControlsList = ({ controls, threats }: ControlsListProps) => {
  const [selectedControl, setSelectedControl] = useState<string | null>(null);

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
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

  const getEffortColor = (effort: string) => {
    switch (effort.toLowerCase()) {
      case "high":
        return "danger";
      case "medium":
        return "warning";
      case "low":
        return "success";
      default:
        return "secondary";
    }
  };

  const getRelatedThreats = (controlId: string) => {
    const control = controls[controlId];
    if (!control) return [];
    return control.mitigate.map(m => ({
      id: m.threat,
      threat: threats[m.threat],
      impact: m.impact,
      priority: m.priority
    })).filter(item => item.threat);
  };

  // Sort controls by priority score
  const sortedControls = Object.entries(controls).sort((a, b) => {
    return b[1].weighted_priority_score - a[1].weighted_priority_score;
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-4">
        {sortedControls.map(([controlId, control]) => (
          <Card key={controlId} className={`transition-all hover:shadow-md ${
            selectedControl === controlId ? 'ring-2 ring-primary' : ''
          }`}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Shield className="h-5 w-5" />
                    {controlId}
                  </CardTitle>
                  <CardDescription className="mt-2">
                    {control.description}
                  </CardDescription>
                </div>
                <div className="flex gap-2 ml-4">
                  <Badge 
                    variant="outline"
                    className={`
                      ${control.weighted_priority.toLowerCase() === 'critical' ? 'border-danger text-danger' : ''}
                      ${control.weighted_priority.toLowerCase() === 'high' ? 'border-warning text-warning' : ''}
                      ${control.weighted_priority.toLowerCase() === 'medium' ? 'border-warning text-warning' : ''}
                      ${control.weighted_priority.toLowerCase() === 'low' ? 'border-success text-success' : ''}
                    `}
                  >
                    {control.weighted_priority.toUpperCase()} PRIORITY
                  </Badge>
                  <Badge 
                    variant="outline"
                    className={`
                      ${control.effort.toLowerCase() === 'high' ? 'border-danger text-danger' : ''}
                      ${control.effort.toLowerCase() === 'medium' ? 'border-warning text-warning' : ''}
                      ${control.effort.toLowerCase() === 'low' ? 'border-success text-success' : ''}
                    `}
                  >
                    {control.effort.toUpperCase()} EFFORT
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-foreground">Testing:</span>
                    <p className="text-muted-foreground">{control.testing}</p>
                  </div>
                  <div>
                    <span className="font-medium text-foreground">Framework:</span>
                    <p className="text-muted-foreground">{control.nist_csf}</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="text-sm text-muted-foreground">
                    Mitigates {getRelatedThreats(controlId).length} threats
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedControl(selectedControl === controlId ? null : controlId)}
                  >
                    {selectedControl === controlId ? 'Hide Threats' : 'View Threats'}
                  </Button>
                </div>

                {/* Related Threats - shown when control is selected */}
                {selectedControl === controlId && (
                  <div className="mt-4 p-4 bg-muted/30 rounded-lg border">
                    <h4 className="font-medium text-foreground mb-3 flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4" />
                      Mitigated Threats
                    </h4>
                    <div className="space-y-2">
                      {getRelatedThreats(controlId).map((item) => (
                        <div key={item.id} className="p-3 bg-card rounded border">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h5 className="font-medium text-sm">{item.threat.name}</h5>
                                <Badge 
                                  variant="outline" 
                                  className={`text-xs
                                    ${item.threat.cvss_severity.toLowerCase() === 'critical' ? 'border-danger text-danger' : ''}
                                    ${item.threat.cvss_severity.toLowerCase() === 'high' ? 'border-warning text-warning' : ''}
                                    ${item.threat.cvss_severity.toLowerCase() === 'medium' ? 'border-warning text-warning' : ''}
                                    ${item.threat.cvss_severity.toLowerCase() === 'low' ? 'border-success text-success' : ''}
                                  `}
                                >
                                  {item.threat.cvss_severity}
                                </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground">{item.threat.hlgoal}</p>
                              <p className="text-xs text-success mt-1">Impact: {item.impact}</p>
                            </div>
                            <ArrowRight className="h-4 w-4 text-muted-foreground mt-1" />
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

      {/* Implementation Priority Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Implementation Priority</CardTitle>
          <CardDescription>
            Recommended order for implementing security controls
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {['Critical', 'High', 'Medium', 'Low'].map((priority) => {
              const priorityControls = Object.entries(controls).filter(([_, c]) => 
                c.weighted_priority.toLowerCase() === priority.toLowerCase()
              );
              if (priorityControls.length === 0) return null;
              
              return (
                <div key={priority} className="flex items-center justify-between p-2 rounded border">
                  <div className="flex items-center gap-2">
                    <Badge 
                      variant="outline"
                      className={`
                        ${priority.toLowerCase() === 'critical' ? 'border-danger text-danger' : ''}
                        ${priority.toLowerCase() === 'high' ? 'border-warning text-warning' : ''}
                        ${priority.toLowerCase() === 'medium' ? 'border-warning text-warning' : ''}
                        ${priority.toLowerCase() === 'low' ? 'border-success text-success' : ''}
                      `}
                    >
                      {priority.toUpperCase()}
                    </Badge>
                    <span className="text-sm font-medium">{priority} Priority Controls</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{priorityControls.length} controls</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ControlsList;