import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Shield, 
  Search, 
  Filter, 
  BarChart3, 
  Target, 
  Database, 
  Lock, 
  AlertTriangle, 
  CheckCircle,
  Copy,
  ExternalLink,
  ChevronRight,
  ChevronDown,
  Eye,
  Settings,
  Download,
  Share2,
  BookOpen,
  Zap,
  Users,
  Globe,
  Server,
  Key,
  FileText,
  ShieldCheck,
  AlertCircle,
  Info,
  TrendingUp,
  Activity,
  Clock,
  Star,
  X
} from "lucide-react";
import { getProviders, getProvider } from "@/services/threatDataService";
import { TooltipProvider, Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

// Popup Layer Class - OOP approach
class PopupLayer {
  id: string;
  threat: any;
  parentId: string | null;
  depth: number;
  timestamp: number;

  constructor(threat: any, parentId: string | null = null, depth: number = 0) {
    this.id = `popup_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.threat = threat;
    this.parentId = parentId;
    this.depth = depth;
    this.timestamp = Date.now();
  }

  getZIndex(): number {
    // Each layer gets a higher z-index, starting from 9999
    return 9999 + this.depth;
  }
}

// Popup Stack Manager Class
class PopupStackManager {
  private layers: PopupLayer[] = [];
  private maxLayers: number = 50; // Prevent infinite recursion

  push(threat: any, parentId: string | null = null): PopupLayer | null {
    if (this.layers.length >= this.maxLayers) {
      console.warn('Maximum popup layers reached. Cannot open more popups.');
      return null;
    }

    const parentLayer = parentId ? this.layers.find(l => l.id === parentId) : null;
    const depth = parentLayer ? parentLayer.depth + 1 : 0;
    
    const newLayer = new PopupLayer(threat, parentId, depth);
    this.layers.push(newLayer);
    
    
    return newLayer;
  }

  pop(): PopupLayer | null {
    if (this.layers.length === 0) return null;
    
    const poppedLayer = this.layers.pop();
    
    return poppedLayer;
  }

  popById(id: string): PopupLayer | null {
    const index = this.layers.findIndex(l => l.id === id);
    if (index === -1) return null;
    
    const poppedLayer = this.layers.splice(index, 1)[0];
    
    return poppedLayer;
  }

  popFromDepth(depth: number): PopupLayer[] {
    const poppedLayers: PopupLayer[] = [];
    let i = this.layers.length - 1;
    
    while (i >= 0 && this.layers[i].depth >= depth) {
      const popped = this.layers.splice(i, 1)[0];
      poppedLayers.unshift(popped);
  
      i--;
    }
    
    return poppedLayers;
  }

  getTopLayer(): PopupLayer | null {
    return this.layers.length > 0 ? this.layers[this.layers.length - 1] : null;
  }

  getLayerById(id: string): PopupLayer | null {
    return this.layers.find(l => l.id === id) || null;
  }

  getLayersByDepth(depth: number): PopupLayer[] {
    return this.layers.filter(l => l.depth === depth);
  }

  getStackSize(): number {
    return this.layers.length;
  }

  clear(): void {
    this.layers = [];

  }

  getStackInfo(): string {
    return `Stack size: ${this.layers.length}, Max depth: ${Math.max(...this.layers.map(l => l.depth), 0)}`;
  }

  getAllLayers(): PopupLayer[] {
    return [...this.layers]; // Return a copy to prevent external modification
  }
}

// Reusable Popup Component Class
class PopupTemplate {
  static render(
    layer: PopupLayer,
    onClose: (layerId: string) => void,
    onThreatClick: (threat: any, parentLayerId: string) => void,
    expandedObjectives: Set<string>,
    setExpandedObjectives: (objectives: Set<string>) => void,
    showObjectiveThreatsPopover: string | null,
    setShowObjectiveThreatsPopover: (id: string | null) => void,
    mockControls: any[],
    mockThreatCatalog: any[],
    closeAllPopovers: () => void
  ) {
    const { threat, id, depth } = layer;

  return (
      <div 
        key={id}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999] p-6 transition-all duration-300 ease-out"
        style={{ zIndex: layer.getZIndex() }}
      >
        {/* Clickable backdrop with smooth hover effect */}
        <div
          className="absolute inset-0 cursor-pointer transition-all duration-200 hover:bg-black/20"
          onClick={() => {
      
            onClose(id);
          }}
        />
        
        {/* Main popup card with smooth animations and better sizing */}
        <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[85vh] relative z-10 transform transition-all duration-300 ease-out hover:scale-[1.01] border border-gray-100">
          {/* Enhanced Header with gradient background */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 border-b border-gray-200/60">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full"></div>
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                    {threat.title}
                  </h2>
                </div>
                
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
            
                  onClose(id);
                }}
                className="text-gray-500 hover:text-gray-700 hover:bg-white/80 rounded-full p-2 transition-all duration-200 hover:scale-110"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Enhanced Content with better spacing and layout */}
          <div className="p-6 overflow-y-auto max-h-[calc(85vh-120px)]">
            <div className="max-w-none">
              {/* Threat Details Section */}
              <div className="space-y-8">
                {/* Threat Details with improved layout */}
                <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-6 border border-gray-200/60">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <h3 className="text-xl font-bold text-gray-900">Threat Details</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
              <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-blue-600 bg-white px-3 py-1.5 rounded-lg border border-gray-200 min-w-[100px]">Threat ID:</span>
                        <span className="font-mono text-sm font-bold text-gray-900 bg-white px-3 py-1.5 rounded-lg border border-gray-200/60">{threat.id}</span>
                </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-blue-600 bg-white px-3 py-1.5 rounded-lg border border-gray-200 min-w-[100px]">Name:</span>
                        <span className="text-sm font-bold text-gray-900 bg-white px-3 py-1.5 rounded-lg border border-gray-200/60">{threat.title}</span>
              </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-blue-600 bg-white px-3 py-1.5 rounded-lg border border-gray-200 min-w-[100px]">Goal:</span>
                        <span className="text-sm font-bold text-gray-900 bg-white px-3 py-1.5 rounded-lg border border-gray-200/60">{threat.goal}</span>
            </div>
                    </div>
                    <div className="space-y-4">
            <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-blue-600 bg-white px-3 py-1.5 rounded-lg border border-gray-200 min-w-[100px]">CVSS:</span>
                        <Badge className="bg-gradient-to-r from-yellow-500 to-orange-600 text-white text-xs px-3 py-1.5 rounded-full shadow-sm">
                          {threat.cvss}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-blue-600 bg-white px-3 py-1.5 rounded-lg border border-gray-200 min-w-[100px]">MITRE ATT&CK:</span>
                        <div className="flex flex-wrap gap-2">
                          {threat.mitreAttack?.map((technique: string) => (
                            <span key={technique} className="text-xs font-bold px-3 py-1.5 text-gray-900 bg-white border border-gray-200/60 rounded-lg">
                              {technique}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Description with better styling */}
                  <div className="mt-6">
                    <span className="text-sm font-bold text-blue-600 block mb-3 bg-white px-3 py-1.5 rounded-lg border border-gray-200 inline-block">Description:</span>
                    <p className="text-sm font-bold text-gray-700 leading-relaxed bg-white p-4 rounded-lg border border-gray-200/60">{threat.description}</p>
                  </div>
                  
                  {/* IAM Access with improved formatting */}
                  <div className="mt-6">
                    <span className="text-sm font-bold text-blue-600 bg-white px-3 py-1.5 rounded-lg border border-gray-200 inline-block">IAM Access:</span>
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200/60">
                      <pre className="text-xs font-bold font-mono text-gray-700 overflow-x-auto">{JSON.stringify(threat.iamAccess, null, 2)}</pre>
                    </div>
                  </div>
                </div>

                {/* Control Objectives Section with enhanced design */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-gray-200/60">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <h3 className="text-xl font-bold text-gray-900">Control Objectives</h3>
                  </div>
                  <div className="space-y-4">
                    {threat.controlObjectives?.map((objective: any) => {
                      const isExpanded = expandedObjectives.has(objective.id);
                      const objectiveControl = mockControls.find(c => c.objective === objective.id);
                      
                      return (
                        <div key={objective.id} className="bg-white rounded-xl border border-gray-200/60 overflow-hidden shadow-sm hover:shadow-md transition-all duration-200">
                          {/* Enhanced Collapsed Header */}
                          <div 
                            className="p-5 cursor-pointer hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200"
                            onClick={() => {
                              const newExpanded = new Set(expandedObjectives);
                              if (isExpanded) {
                                newExpanded.delete(objective.id);
                              } else {
                                newExpanded.add(objective.id);
                              }
                              setExpandedObjectives(newExpanded);
                            }}
                          >
                            <div className="flex items-center justify-between">
                              <h4 className="text-sm font-bold text-gray-900">{objective.id} {objective.description}</h4>
                              <ChevronRight 
                                className={`h-5 w-5 text-gray-500 transition-all duration-300 ease-out ${isExpanded ? 'rotate-90' : ''}`} 
                              />
                            </div>
                          </div>
                          
                          {/* Enhanced Expanded Content with smooth animation */}
                          {isExpanded && objectiveControl && (
                            <div className="border-t border-gray-200/60 p-5 bg-gradient-to-r from-gray-50 to-blue-50/30">
                              {/* Metadata Row with better grid layout */}
                              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6 text-sm">
                                <div className="flex flex-col gap-2">
                                                                      <span className="text-blue-600 text-xs uppercase tracking-wide font-bold">ID</span>
                                                                       <span className="font-mono font-bold text-gray-900 bg-white px-3 py-1.5 rounded-lg border border-gray-200/60">{objectiveControl.id}</span>
                                </div>
                                <div className="flex flex-col gap-2">
                                  <span className="text-blue-600 text-xs uppercase tracking-wide font-bold">Objective</span>
                                  <span className="text-gray-900 font-bold bg-white px-3 py-1.5 rounded-lg border border-gray-200/60">{objectiveControl.objective}</span>
                                </div>
                                <div className="flex flex-col gap-2">
                                  <span className="text-blue-600 text-xs uppercase tracking-wide font-bold">Coso</span>
                                  <span className="text-gray-900 font-bold bg-white px-3 py-1.5 rounded-lg border border-gray-200/60">{objectiveControl.coso}</span>
                                </div>
                                <div className="flex flex-col gap-2">
                                  <span className="text-blue-600 text-xs uppercase tracking-wide font-bold">NIST CF</span>
                                  <span className="text-gray-900 font-bold bg-white px-3 py-1.5 rounded-lg border border-gray-200/60">{objectiveControl.nist}</span>
                                </div>
                                                                  <div className="flex flex-col gap-2">
                                    <span className="text-blue-600 text-xs uppercase tracking-wide font-bold">Effort</span>
                                    <span className="text-sm font-bold text-gray-900 bg-white px-3 py-1.5 rounded-lg border border-gray-200/60">{objectiveControl.effort}</span>
                                  </div>
                              </div>
                              
                              {/* Enhanced Action Buttons */}
                              <div className="flex items-center gap-4 mb-6">
                                <div className="flex items-center gap-3">
                                  <div className="relative">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 px-4 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 border border-blue-200 hover:border-blue-300 transition-all duration-200 rounded-lg"
                                      onClick={() => {
                                        setShowObjectiveThreatsPopover(showObjectiveThreatsPopover === objective.id ? null : objective.id);
                                      }}
                                    >
                                      <Eye className="h-4 w-4 mr-2" />
                                      Threats
                </Button>

                                    {/* Enhanced Threats Popover */}
                                    {showObjectiveThreatsPopover === objective.id && objectiveControl.threats && objectiveControl.threats.length > 0 && (
                                                                             <div className="absolute top-full left-0 mt-3 w-auto min-w-fit bg-white border border-gray-200 rounded-xl shadow-xl z-[9998] transform transition-all duration-200">
                                         <div className="p-4 border-b border-gray-200/60 flex items-center justify-between bg-gradient-to-r from-gray-50 to-blue-50">
                                           <h4 className="text-sm font-bold text-gray-900">Related Threats</h4>
                                          <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600 hover:bg-white/80 rounded-full transition-all duration-200"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setShowObjectiveThreatsPopover(null);
                                            }}
                                          >
                                            <X className="h-4 w-4" />
                                          </Button>
                                        </div>
                                        <div className="max-h-48 overflow-y-auto p-2">
                                          {objectiveControl.threats.map((threatId: string, index: number) => {
                                            const threatDetails = mockThreatCatalog.find(t => t.id === threatId);
                                            return (
                                              <div 
                                                key={index} 
                                                className="px-4 py-3 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:text-blue-700 border-b border-gray-100/60 last:border-b-0 cursor-pointer transition-all duration-200 rounded-lg hover:shadow-sm"
                                                onMouseDown={(e) => {
                                                  e.preventDefault();
                                                  e.stopPropagation();
                                                  if (threatDetails) {
                                                    // Close all popovers before opening new popup
                                                    closeAllPopovers();
                                                    onThreatClick(threatDetails, id);
                                                  }
                                                }}
                                              >
                                                <div className="flex items-center justify-between">
                                                  <span className="font-mono text-sm font-bold text-gray-700">{threatId}</span>
                                                  <ChevronRight className="h-4 w-4 text-gray-400 transition-transform duration-200 group-hover:translate-x-1" />
                                                </div>
                                              </div>
                                            );
                                          })}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <Badge className="bg-gradient-to-r from-red-500 to-pink-600 text-white text-xs px-3 py-1.5 rounded-full shadow-sm font-medium">
                                  {objectiveControl.priority}
            </Badge>
            </div>
                              
                              {/* Enhanced Description Section */}
                              <div className="mb-6">
                                <span className="text-sm font-bold text-blue-600 block mb-3 bg-white px-3 py-1.5 rounded-lg border border-gray-200/60 inline-block">Description</span>
                                <p className="text-sm font-bold text-gray-700 leading-relaxed bg-white p-4 rounded-lg border border-gray-200/60">{objectiveControl.description}</p>
          </div>
                              
                              {/* Enhanced Testing Section */}
                              <div>
                                <span className="text-sm font-bold text-blue-600 block mb-3 bg-white px-3 py-1.5 rounded-lg border border-gray-200/60 inline-block">Testing</span>
                                <p className="text-sm font-bold text-gray-700 leading-relaxed bg-white p-4 rounded-lg border border-gray-200/60">{objectiveControl.testing}</p>
        </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

const ThreatModelDashboard = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [selectedProvider, setSelectedProvider] = useState<string>("");
  const [selectedService, setSelectedService] = useState<string>("");
  const [activeTab, setActiveTab] = useState("top-controls");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("priority");
  const [threatSearchQuery, setThreatSearchQuery] = useState("");
  const [threatSortBy, setThreatSortBy] = useState("severity");
  const [controlSearchQuery, setControlSearchQuery] = useState("");
  const [controlSortBy, setControlSortBy] = useState("priority");
  const [selectedControl, setSelectedControl] = useState<any>(null);
  const [selectedObjective, setSelectedObjective] = useState<any>(null);
  const [selectedThreat, setSelectedThreat] = useState<any>(null);
  const [showControlModal, setShowControlModal] = useState(false);
  const [showObjectiveModal, setShowObjectiveModal] = useState(false);
  const [showThreatModal, setShowThreatModal] = useState(false);
  const [showThreatsPopover, setShowThreatsPopover] = useState<string | null>(null);
  const [selectedThreatForDetail, setSelectedThreatForDetail] = useState<any>(null);
  const [showThreatDetailPopup, setShowThreatDetailPopup] = useState(false);
  const [expandedObjectives, setExpandedObjectives] = useState<Set<string>>(new Set());
  const [showObjectiveThreatsPopover, setShowObjectiveThreatsPopover] = useState<string | null>(null);
  const [expandedMitreCategories, setExpandedMitreCategories] = useState<Set<string>>(new Set());
  
  // OOP Popup Stack Management
  const [popupStack] = useState(() => new PopupStackManager());
  const [forceUpdate, setForceUpdate] = useState(0); // Force re-render when stack changes

  // Popup management functions
    const openPopup = (threat: any, parentLayerId: string | null = null) => {
    // Close all open popovers when opening a new popup
    setShowObjectiveThreatsPopover(null);
    // Reset expanded objectives to default closed state
    setExpandedObjectives(new Set());

    const newLayer = popupStack.push(threat, parentLayerId);
    if (newLayer) {

      setForceUpdate(prev => prev + 1); // Force re-render
    }
  };

  const closeAllPopovers = () => {
    setShowObjectiveThreatsPopover(null);
  };

  const closePopup = (layerId: string) => {
    // Close all popovers when closing a popup
    closeAllPopovers();
    
    const closedLayer = popupStack.popById(layerId);
    if (closedLayer) {

      setForceUpdate(prev => prev + 1); // Force re-render
    }
  };

  const closeAllPopups = () => {
    popupStack.clear();
    setForceUpdate(prev => prev + 1);
  };

  const getStackInfo = () => popupStack.getStackInfo();

  // Close popovers when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showObjectiveThreatsPopover) {
        setShowObjectiveThreatsPopover(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showObjectiveThreatsPopover]);



  const providers = getProviders();
  const selectedProviderData = selectedProvider ? getProvider(selectedProvider) : null;

  useEffect(() => {
    const provider = searchParams.get("provider");
    const service = searchParams.get("service");
    if (provider) setSelectedProvider(provider);
    if (service) setSelectedService(service);
  }, [searchParams]);

  // Close threats popover when clicking outside - temporarily disabled for debugging
  // useEffect(() => {
  //   const handleClickOutside = (event: MouseEvent) => {
  //     if (showThreatsPopover) {
  //       setShowThreatsPopover(null);
  //     }
  //   };

  //   document.addEventListener('mousedown', handleClickOutside);
  //   return () => {
  //     document.removeEventListener('mousedown', handleClickOutside);
  //   };
  // }, [showThreatsPopover]);

  const mockControls = [
    // Control Objectives (CO) - these match the IDs used in controlObjectives
    {
      id: "S3.C1",
      objective: "S3.CO1",
      coso: "Directive",
      nist: "Protect",
      effort: "Medium",
      priority: "High (3)",
      description: "Implement proper bucket access controls to prevent unauthorized access and data breaches.",
      testing: "Verify that bucket access controls are properly configured and enforced.",
      threats: ["S3.T1", "S3.T3", "S3.T5"]
    },
    {
      id: "S3.C2",
      objective: "S3.CO2",
      coso: "Directive",
      nist: "Protect",
      effort: "Low",
      priority: "High (3)",
      description: "Block S3 endpoints (DNS and IP ranges) in your corporate perimeter security to the Internet (e.g. firewalls, or cloud interception proxy like Kivera) including via Internet Gateway, to force usage of VPC endpoints. It will block data-plane transfer. Note: AWS console stays functional as it proxies non-data-plane requests (via \"console.aws.amazon.com\").",
      testing: "Request the evidence of the implementation of blocking S3 endpoints in your corporate perimeter security (e.g. firewalls) and tests of its effectiveness.",
      threats: ["S3.T8", "S3.T9", "S3.T10"]
    },
    {
      id: "S3.C3",
      objective: "S3.CO3",
      coso: "Assurance",
      nist: "Detect",
      effort: "Low",
      priority: "High (3)",
      description: "Enable CloudTrail S3 data events to monitor and audit S3 bucket access and modifications.",
      testing: "Verify that CloudTrail S3 data events are enabled and properly configured.",
      threats: ["S3.T1", "S3.T3", "S3.T5", "S3.T6"]
    },
    {
      id: "S3.C4",
      objective: "S3.CO5",
      coso: "Directive",
      nist: "Protect",
      effort: "Medium",
      priority: "High (3)",
      description: "Identify and ensure the protection of all external buckets hosting your objects.",
      testing: "Request evidence of external bucket protection mechanisms and their effectiveness.",
      threats: ["S3.T1", "S3.T3", "S3.T7", "S3.T8"]
    },
    {
      id: "S3.C5",
      objective: "S3.CO8",
      coso: "Directive",
      nist: "Protect",
      effort: "High",
      priority: "Critical (4)",
      description: "Limit the access to the IAM actions required to execute the threats.",
      testing: "Verify that IAM permissions follow the principle of least privilege.",
      threats: ["S3.T1", "S3.T3", "S3.T5", "S3.T6"]
    },
    {
      id: "S3.C6",
      objective: "S3.CO9",
      coso: "Directive",
      nist: "Protect",
      effort: "Medium",
      priority: "High (3)",
      description: "Block requests with KMS keys from unauthorized AWS account(s).",
      testing: "Verify that KMS key access is restricted to authorized accounts only.",
      threats: ["S3.T3", "S3.T7", "S3.T8"]
    },
    {
      id: "S3.C7",
      objective: "S3.CO13",
      coso: "Directive",
      nist: "Protect",
      effort: "Low",
      priority: "Critical (4)",
      description: "Block public access to buckets to prevent unauthorized public access.",
      testing: "Verify that public access is blocked on all S3 buckets.",
      threats: ["S3.T4", "S3.T6", "S3.T37"]
    },
    {
      id: "S3.C8",
      objective: "S3.CO14",
      coso: "Directive",
      nist: "Protect",
      effort: "Low",
      priority: "High (3)",
      description: "Disable legacy ACL functionality in favor of bucket policies.",
      testing: "Verify that ACLs are disabled and bucket policies are used instead.",
      threats: ["S3.T4", "S3.T6", "S3.T37"]
    },
    {
      id: "S3.C9",
      objective: "S3.CO15",
      coso: "Directive",
      nist: "Protect",
      effort: "Medium",
      priority: "High (3)",
      description: "Identify and ensure the protection of all internal buckets hosting your objects.",
      testing: "Verify that internal buckets have proper security controls implemented.",
      threats: ["S3.T1", "S3.T3", "S3.T5"]
    },
    {
      id: "S3.C10",
      objective: "S3.CO16",
      coso: "Directive",
      nist: "Protect",
      effort: "Medium",
      priority: "Critical (4)",
      description: "Enforce encryption-at-rest for all S3 data.",
      testing: "Verify that all S3 objects are encrypted at rest.",
      threats: ["S3.T1", "S3.T3", "S3.T5", "S3.T6"]
    },
    {
      id: "S3.C11",
      objective: "S3.CO18",
      coso: "Directive",
      nist: "Protect",
      effort: "High",
      priority: "Critical (4)",
      description: "Encrypt or tokenize critical data to protect sensitive information.",
      testing: "Verify that critical data is encrypted or tokenized.",
      threats: ["S3.T1", "S3.T3", "S3.T5", "S3.T6"]
    },
    // Additional Controls (C) - continued sequence
    {
      id: "S3.C12",
      objective: "S3.CO5",
      coso: "Directive",
      nist: "Protect",
      effort: "Medium",
      priority: "Very High (4)",
      description: "Track all buckets you don't control hosting your objects, define their authorized data classification, identify their respective owners (and AWS account ID), their ObjectACL requirements (including S3 Object Ownership), and get assured of the protection (e.g. through contractual agreement, verified by assurance programs, or using this ThreatModel).",
      testing: "Request the list of all authorized external buckets authorized to host your objects, their respective owners (and AWS account ID), their ObjectACL requirements (including S3 Object Ownership), their data classification and the mechanism used to ensure the security of those buckets.",
      threats: ["S3.T1", "S3.T3", "S3.T5", "S3.T6", "S3.T7", "S3.T8", "S3.T9", "S3.T11", "S3.T14", "S3.T15", "S3.T21", "S3.T31", "S3.T43"]
    },
    {
      id: "S3.C13",
      objective: "S3.CO13",
      coso: "Directive",
      nist: "Protect",
      effort: "Very Low",
      priority: "Very High (4)",
      description: "Enable account-level S3 Block Public Access on all AWS accounts, with BlockPublicAcls, IgnorePublicAcls, BlockPublicPolicy, and RestrictPublicBuckets set to true.",
      testing: "Request 1) the mechanism ensuring account-level S3 Block Public Access is enabled on all AWS accounts, 2) its records of execution for all new AWS accounts, and 3) the plan to move any older AWS accounts.",
      threats: ["S3.T4", "S3.T6", "S3.T37", "S3.T52", "S3.T53"]
    },
    {
      id: "S3.C14",
      objective: "S3.CO13",
      coso: "Assurance",
      nist: "Detect",
      effort: "Very Low",
      priority: "Very High (4)",
      description: "Verify account-level S3 Block Public Access is enabled on all AWS accounts, with BlockPublicAcls, IgnorePublicAcls, BlockPublicPolicy, and RestrictPublicBuckets set to true (e.g. using the AWS Config rule: S3_ACCOUNT_LEVEL_PUBLIC_ACCESS_BLOCKS).",
      testing: "Remove the account-level S3 Block Public Access of an AWS account; it should be detected.",
      threats: []
    }
  ];

           const mockThreats = {
           "EXFILTRATION": [
             {
               id: "S3.T39",
               severity: "High (7.5)",
               description: "Exfiltrate data by using compromised IAM credentials from the Internet"
             },
             {
               id: "S3.T9",
               severity: "Medium (6.2)",
               description: "Exfiltrate data by uploading it to an attacker bucket using a non-authenticated user or an unauthorized external IAM entity via one of your S3 VPC endpoints"
             },
             {
               id: "S3.T10",
               severity: "Medium (6.2)",
               description: "Exfiltrate data by using the public endpoint to upload data in an attacker bucket, using external credentials"
             },
             {
               id: "S3.T3",
               severity: "Medium (5.7)",
               description: "Exfiltrate your data hosted on an external bucket by using compromised IAM credentials accessed over the Internet"
             },
             {
               id: "S3.T7",
               severity: "Medium (5.7)",
               description: "Exfiltrate data to an attacker bucket via a public endpoint"
             },
             {
               id: "S3.T46",
               severity: "Medium (5.7)",
               description: "Hijack connection with an Object Lambda"
             },
             {
               id: "S3.T8",
               severity: "Medium (5.5)",
               description: "Exfiltrate data by using an S3 VPC endpoint to upload data to an attacker bucket using an internal IAM entity"
             },
             {
               id: "S3.T2",
               severity: "Medium (4.5)",
               description: "Unauthorized access to data or loss of control of SSE-C encrypted data via bucket replication"
             },
             {
               id: "S3.T26",
               severity: "Medium (4.5)",
               description: "Unauthorized object restored into an unauthorized bucket"
             },
             {
               id: "S3.T60",
               severity: "Medium (4.5)",
               description: "Create an exfiltration vector via cross-account access point"
             },
             {
               id: "S3.T31",
               severity: "Medium (4)",
               description: "Upload in an authorized external bucket but an incorrect AWS account"
             },
             {
               id: "S3.T18",
               severity: "Low (3.3)",
               description: "Exfiltrate data by using tags"
             },
             {
               id: "S3.T41",
               severity: "Low (2.4)",
               description: "Exfiltrate data via event notification"
             },
             {
               id: "S3.T42",
               severity: "Low (2.4)",
               description: "Exfiltrate data via inventory"
             }
           ],
           "INITIAL ACCESS": [
             {
               id: "S3.T14",
               severity: "High (7.3)",
               description: "Use a bucket to upload malware or modify an object to include malware"
             }
           ],
           "IMPACT": [
             {
               id: "S3.T43",
               severity: "High (7.1)",
               description: "Loss of ownership of an object"
             },
             {
               id: "S3.T16",
               severity: "Medium (6.3)",
               description: "Files encrypted for ransomware"
             },
             {
               id: "S3.T44",
               severity: "Medium (6.2)",
               description: "Exfiltrate, modify or delete objects using Batch"
             },
             {
               id: "S3.T17",
               severity: "Medium (6.1)",
               description: "Destroy or modify primary data"
             },
             {
               id: "S3.T25",
               severity: "Medium (5.5)",
               description: "Delete objects by using lifecycle"
             },
             {
               id: "S3.T4",
               severity: "Medium (5.2)",
               description: "Grant unauthorized access to a private bucket by changing bucket ACL"
             },
             {
               id: "S3.T29",
               severity: "Medium (4.2)",
               description: "Clickjacking on S3 website"
             },
             {
               id: "S3.T22",
               severity: "Low (3.5)",
               description: "Hotlinking content from S3 bucket"
             },
             {
               id: "S3.T48",
               severity: "Low (2.7)",
               description: "Affect data protection by removing versioning"
             },
             {
               id: "S3.T49",
               severity: "Low (2.7)",
               description: "Affect data protection by removing replication"
             },
             {
               id: "S3.T50",
               severity: "Low (2.4)",
               description: "DoS by blocking traffic using bucket ACL"
             },
             {
               id: "S3.T27",
               severity: "Low (1.8)",
               description: "Abuse MD5 etag"
             }
           ],
           "DEFENSE EVASION": [
             {
               id: "S3.T37",
               severity: "Medium (6.9)",
               description: "Grant unauthorized access to a private bucket by changing bucket policy"
             },
             {
               id: "S3.T54",
               severity: "Medium (6.8)",
               description: "Grant unauthorized access to a bucket by changing/deleting access point policy"
             },
             {
               id: "S3.T55",
               severity: "Medium (6.8)",
               description: "Grant unauthorized access to buckets by changing the Multi-Region Access Point policy"
             },
             {
               id: "S3.T36",
               severity: "Medium (5.9)",
               description: "Object made public or accessible in a private bucket you own by changing object ACL"
             },
             {
               id: "S3.T21",
               severity: "Medium (5.8)",
               description: "Exfiltrate data stored on S3 via AWS services"
             },
             {
               id: "S3.T20",
               severity: "Medium (5.5)",
               description: "Use CloudFront to access private bucket"
             },
             {
               id: "S3.T6",
               severity: "Medium (5.2)",
               description: "Unauthorized modification of an object to become public or accessible in a private bucket you do not own by changing object ACL"
             },
             {
               id: "S3.T52",
               severity: "Medium (4.9)",
               description: "Reduce bucket security by modify the bucket's Public Access Block"
             },
             {
               id: "S3.T53",
               severity: "Medium (4.9)",
               description: "Reduce bucket security by modify the account's Public Access Block"
             },
             {
               id: "S3.T51",
               severity: "Low (2.7)",
               description: "Evade detection by disabling S3 access logs via bucket ACL change"
             },
             {
               id: "S3.T58",
               severity: "Low (2.7)",
               description: "Evade detection by disabling S3 access logs via bucket policy change/removal"
             },
             {
               id: "S3.T59",
               severity: "Low (2.7)",
               description: "Evade detection by modifying S3 access logs"
             }
           ],
           "PRIVILEGE ESCALATION": [
             {
               id: "S3.T38",
               severity: "Medium (6.4)",
               description: "Reduce bucket security by deleting the bucket policy"
             },
             {
               id: "S3.T33",
               severity: "Medium (4.4)",
               description: "Gain access by modifying or deleting important object tags"
             }
           ],
           "COLLECTION": [
             {
               id: "S3.T5",
               severity: "Medium (5.7)",
               description: "Unauthorized upload of a private object in an accessible bucket (e.g. public) you do not own"
             },
             {
               id: "S3.T56",
               severity: "Medium (5.7)",
               description: "Gain unauthorized access to buckets trusting all Multi-Region Access Points"
             },
             {
               id: "S3.T1",
               severity: "Medium (5.2)",
               description: "Bucket takeover to gather data"
             },
             {
               id: "S3.T12",
               severity: "Medium (4.6)",
               description: "Intercept data in transit to an external bucket"
             },
             {
               id: "S3.T28",
               severity: "Medium (4.6)",
               description: "Unauthorized collection of data by swapping access point"
             },
             {
               id: "S3.T34",
               severity: "Medium (4.6)",
               description: "Intercept data in transit to an internal bucket"
             },
             {
               id: "S3.T11",
               severity: "Medium (4.4)",
               description: "Move prod data in non-prod environment"
             },
             {
               id: "S3.T30",
               severity: "Medium (4.4)",
               description: "Use AWS services to access data on S3"
             },
             {
               id: "S3.T13",
               severity: "Low (3.1)",
               description: "Read data in transit on the website endpoint"
             },
             {
               id: "S3.T23",
               severity: "Low (3.1)",
               description: "Phishing using trademarks"
             }
           ],
           "EXECUTION": [
             {
               id: "S3.T15",
               severity: "Medium (5.5)",
               description: "Embed client-side script malware in bucket website"
             }
           ],
           "RECONNAISSANCE": [
             {
               id: "S3.T32",
               severity: "Medium (4.3)",
               description: "Recon on the AWS Region of a bucket"
             },
             {
               id: "S3.T19",
               severity: "Low (2)",
               description: "Recon of AWS root account emails using the email ACL grantee feature"
             },
             {
               id: "S3.T24",
               severity: "Low (2)",
               description: "Recon on valid AWS account or IAM principals"
             }
           ],
           "PERSISTENCE": [
             {
               id: "S3.T57",
               severity: "Low (3)",
               description: "Uncontrolled change in IAM managed policies"
             }
           ],
           "RESOURCE DEVELOPMENT": [
             {
               id: "S3.T47",
               severity: "Low (2.7)",
               description: "Increase bill by restoring a large amount of data"
             },
             {
               id: "S3.T40",
               severity: "Low (2.3)",
               description: "Increase bill by creating incomplete multipart uploads"
             },
             {
               id: "S3.T45",
               severity: "Low (1.9)",
               description: "Exfiltrate data via an ungoverned S3 endpoint"
             }
           ],
           "COMMAND & CONTROL": [
             {
               id: "S3.T35",
               severity: "Low (1.9)",
               description: "Use of less secure or old S3 features"
             }
           ]
         };

  const mockThreatCatalog = [
    {
      id: "S3.T5",
      title: "Unauthorized upload of a private object in an accessible bucket (e.g. public) you do not own",
      category: "Collection",
      severity: "Medium (5.7)",
      description: "S3 buckets can be public for a legitimate reason. An attacker (or someone by negligence) can upload sensitive data in an accessible bucket (e.g. public) you do not own to make it accessible to exfiltrate data.",
      goal: "DataTheft",
      mitreAttack: ["TA0009", "T1074"],
      cvss: "Medium (5.7)",
      iamAccess: {"UNIQUE": "s3:PutObject"},
      impact: "Data exposure, unauthorized access",
      likelihood: "Medium",
      mitigations: ["Implement proper bucket policies", "Enable versioning", "Use MFA delete"],
      controlObjectives: [
        {
          id: "S3.CO3",
          description: "Enable CloudTrail S3 data events"
        },
        {
          id: "S3.CO5", 
          description: "Identify and ensure the protection of all external buckets hosting your objects"
        },
        {
          id: "S3.CO8",
          description: "Limit the access to the IAM actions required to execute the threats"
        },
        {
          id: "S3.CO9",
          description: "Block requests with KMS keys from unauthorized AWS account(s)"
        },
        {
          id: "S3.CO15",
          description: "Identify and ensure the protection of all internal buckets hosting your objects"
        },
        {
          id: "S3.CO18",
          description: "Encrypt or tokenize critical data"
        },
        {
          id: "S3.CO16",
          description: "Enforce encryption-at-rest"
        }
      ]
    },
    {
      id: "S3.T1",
      title: "Bucket takeover to gather data",
      category: "Collection",
      severity: "Medium (5.2)",
      description: "An attacker can take over a bucket by exploiting misconfigurations or weak access controls to gather sensitive data.",
      goal: "DataTheft",
      mitreAttack: ["TA0009", "T1074"],
      cvss: "Medium (5.2)",
      iamAccess: {"UNIQUE": "s3:GetObject"},
      impact: "Data exposure, unauthorized access",
      likelihood: "Medium",
      mitigations: ["Implement proper bucket policies", "Enable versioning", "Use MFA delete"],
      controlObjectives: [
        {
          id: "S3.CO1",
          description: "Implement proper bucket access controls"
        },
        {
          id: "S3.CO8",
          description: "Limit IAM access to required actions only"
        }
      ]
    },
    {
      id: "S3.T2",
      title: "Unauthorized access to data via bucket replication",
      category: "Exfiltration",
      severity: "Medium (4.5)",
      description: "Attackers can exploit bucket replication settings to gain unauthorized access to replicated data.",
      goal: "DataTheft",
      mitreAttack: ["TA0010", "T1074"],
      cvss: "Medium (4.5)",
      iamAccess: {"UNIQUE": "s3:GetObject"},
      impact: "Data breach, unauthorized data access",
      likelihood: "Low",
      mitigations: ["Review replication policies", "Implement access controls", "Monitor replication activities"],
      controlObjectives: [
        {
          id: "S3.CO5",
          description: "Control external bucket access"
        },
        {
          id: "S3.CO16",
          description: "Implement encryption controls"
        }
      ]
    },
    {
      id: "S3.T3",
      title: "Exfiltrate data from external buckets",
      category: "Exfiltration",
      severity: "Medium (5.7)",
      description: "Compromised IAM credentials can be used to access and exfiltrate data from external buckets.",
      goal: "DataTheft",
      mitreAttack: ["TA0010", "T1074"],
      cvss: "Medium (5.7)",
      iamAccess: {"UNIQUE": "s3:GetObject"},
      impact: "Data loss, unauthorized data access",
      likelihood: "Medium",
      mitigations: ["Rotate credentials regularly", "Implement least privilege", "Monitor access patterns"],
      controlObjectives: [
        {
          id: "S3.CO5",
          description: "Control external bucket access"
        },
        {
          id: "S3.CO8",
          description: "Limit IAM access to required actions only"
        }
      ]
    },
    {
      id: "S3.T4",
      title: "Grant unauthorized access via bucket ACL",
      category: "Impact",
      severity: "Medium (5.2)",
      description: "Attackers can modify bucket ACLs to grant unauthorized access to private buckets.",
      goal: "PrivilegeEscalation",
      mitreAttack: ["TA0004", "T1078"],
      cvss: "Medium (5.2)",
      iamAccess: {"UNIQUE": "s3:PutBucketAcl"},
      impact: "Unauthorized access, data exposure",
      likelihood: "Medium",
      mitigations: ["Disable ACLs", "Use bucket policies", "Implement access monitoring"],
      controlObjectives: [
        {
          id: "S3.CO13",
          description: "Block public access to buckets"
        },
        {
          id: "S3.CO14",
          description: "Disable legacy ACL functionality"
        }
      ]
    },
    {
      id: "S3.T39",
      title: "IAM credentials compromised for data exfiltration",
      category: "Exfiltration",
      severity: "High (7.5)",
      description: "IAM credentials can be compromised (directly or using presigned URL). An attacker can use a compromised but authorized IAM credential to download your object from an internal bucket via the public endpoint (using or not their own VPC endpoint).",
      goal: "DataTheft",
      mitreAttack: ["TA0010", "T1074"],
      cvss: "High (7.5)",
      iamAccess: {"UNIQUE": "s3:GetObject"},
      impact: "Data breach, unauthorized data access",
      likelihood: "High",
      mitigations: ["Implement MFA for IAM users", "Rotate credentials regularly", "Monitor access patterns", "Use VPC endpoints"],
      controlObjectives: [
        {
          id: "S3.CO8",
          description: "Limit IAM access to required actions only"
        },
        {
          id: "S3.CO16",
          description: "Implement encryption controls"
        },
        {
          id: "S3.CO17",
          description: "Monitor and audit S3 access"
        }
      ]
    },
    {
      id: "S3.T14",
      title: "Malware distribution via S3 bucket",
      category: "Initial Access",
      severity: "High (7.3)",
      description: "S3 buckets are commonly used to distribute software. An attacker can upload malware in a bucket to better position it for later use or directly change an object to include malware.",
      goal: "InitialAccess",
      mitreAttack: ["TA0001", "T1105"],
      cvss: "High (7.3)",
      iamAccess: {"UNIQUE": "s3:PutObject"},
      impact: "Malware distribution, system compromise",
      likelihood: "Medium",
      mitigations: ["Scan uploaded objects", "Implement content validation", "Use trusted sources only", "Monitor bucket access"],
      controlObjectives: [
        {
          id: "S3.CO1",
          description: "Implement proper bucket access controls"
        },
        {
          id: "S3.CO18",
          description: "Encrypt or tokenize critical data"
        },
        {
          id: "S3.CO19",
          description: "Implement content scanning and validation"
        }
      ]
    },
    {
      id: "S3.T43",
      title: "Object ownership transfer via bucket ACL",
      category: "Impact",
      severity: "High (7.1)",
      description: "S3 Object Ownership enables a bucket receiver to convert a bucket-owner-full-control ACL into an ownership transfer (for a new object); additionally, a bucket can convert all the objects to be owned by the bucket owner. An attacker can modify the receiver bucket to remove your object ACL control on an object and remove your access to this object.",
      goal: "PrivilegeEscalation",
      mitreAttack: ["TA0004", "T1078"],
      cvss: "High (7.1)",
      iamAccess: {"UNIQUE": "s3:PutBucketOwnershipControls"},
      impact: "Loss of data control, unauthorized access",
      likelihood: "Medium",
      mitigations: ["Disable ACLs", "Use bucket policies", "Monitor ownership changes", "Implement access controls"],
      controlObjectives: [
        {
          id: "S3.CO13",
          description: "Block public access to buckets"
        },
        {
          id: "S3.CO14",
          description: "Disable legacy ACL functionality"
        },
        {
          id: "S3.CO20",
          description: "Monitor bucket ownership changes"
        }
      ]
    },
    {
      id: "S3.T37",
      title: "Bucket policy modification for unauthorized access",
      category: "Defense Evasion",
      severity: "Medium (6.8)",
      description: "Bucket policies can enable access to objects owned by buckets. An attacker (or someone by negligence) can change a bucket policy to make the content of a private bucket accessible to unauthorized users.",
      goal: "PrivilegeEscalation",
      mitreAttack: ["TA0004", "T1078"],
      cvss: "Medium (6.8)",
      iamAccess: {"UNIQUE": "s3:PutBucketPolicy"},
      impact: "Unauthorized access, data exposure",
      likelihood: "Medium",
      mitigations: ["Implement policy validation", "Use least privilege access", "Monitor policy changes", "Regular policy reviews"],
      controlObjectives: [
        {
          id: "S3.CO1",
          description: "Implement proper bucket access controls"
        },
        {
          id: "S3.CO8",
          description: "Limit IAM access to required actions only"
        },
        {
          id: "S3.CO21",
          description: "Implement policy change monitoring"
        }
      ]
    },
    {
      id: "S3.T60",
      title: "Cross-account access point exfiltration",
      category: "Exfiltration",
      severity: "Medium (6.5)",
      description: "Create an exfiltration vector via cross-account access point. Attackers can exploit misconfigured cross-account access points to gain unauthorized access to data.",
      goal: "DataTheft",
      mitreAttack: ["TA0010", "T1074"],
      cvss: "Medium (6.5)",
      iamAccess: {"UNIQUE": "s3:GetObject"},
      impact: "Data breach, unauthorized access",
      likelihood: "Medium",
      mitigations: ["Review cross-account access", "Implement proper policies", "Monitor access patterns", "Use least privilege"],
      controlObjectives: [
        {
          id: "S.CO5",
          description: "Control external bucket access"
        },
        {
          id: "S3.CO8",
          description: "Limit IAM access to required actions only"
        },
        {
          id: "S3.CO22",
          description: "Monitor cross-account access"
        }
      ]
    },
    {
      id: "S3.T26",
      title: "Unauthorized object restoration",
      category: "Exfiltration",
      severity: "Medium (5.8)",
      description: "Unauthorized object restored into an unauthorized bucket. Attackers can restore deleted objects to gain access to sensitive data.",
      goal: "DataTheft",
      mitreAttack: ["TA0009", "T1074"],
      cvss: "Medium (5.8)",
      iamAccess: {"UNIQUE": "s3:RestoreObject"},
      impact: "Data exposure, unauthorized access",
      likelihood: "Medium",
      mitigations: ["Implement proper deletion policies", "Use MFA delete", "Monitor restoration activities", "Regular access reviews"],
      controlObjectives: [
        {
          id: "S3.CO1",
          description: "Implement proper bucket access controls"
        },
        {
          id: "S3.CO23",
          description: "Implement secure deletion policies"
        },
        {
          id: "S3.CO24",
          description: "Monitor object restoration activities"
        }
      ]
    },
    {
      id: "S3.T31",
      title: "Incorrect AWS account upload",
      category: "Exfiltration",
      severity: "Medium (5.4)",
      description: "Upload in an authorized external bucket but an incorrect AWS account. This can lead to data being stored in unauthorized locations.",
      goal: "DataTheft",
      mitreAttack: ["TA0009", "T1074"],
      cvss: "Medium (5.4)",
      iamAccess: {"UNIQUE": "s3:PutObject"},
      impact: "Data misplacement, unauthorized storage",
      likelihood: "Medium",
      mitigations: ["Validate AWS account IDs", "Implement proper policies", "Monitor upload destinations", "Use trusted accounts only"],
      controlObjectives: [
        {
          id: "S3.CO5",
          description: "Control external bucket access"
        },
        {
          id: "S3.CO25",
          description: "Validate upload destinations"
        },
        {
          id: "S3.CO26",
          description: "Monitor cross-account uploads"
        }
      ]
    },
    {
      id: "S3.T18",
      title: "Data exfiltration via tags",
      category: "Exfiltration",
      severity: "Low (3.3)",
      description: "Exfiltrate data by using tags. Attackers can exploit tag-based access controls to gain unauthorized access to data.",
      goal: "DataTheft",
      mitreAttack: ["TA0010", "T1074"],
      cvss: "Low (3.3)",
      iamAccess: {"UNIQUE": "s3:GetObject"},
      impact: "Data exposure, unauthorized access",
      likelihood: "Low",
      mitigations: ["Implement proper tag policies", "Monitor tag changes", "Use least privilege access", "Regular tag reviews"],
      controlObjectives: [
        {
          id: "S3.CO8",
          description: "Limit IAM access to required actions only"
        },
        {
          id: "S3.CO27",
          description: "Implement tag-based access controls"
        },
        {
          id: "S3.CO28",
          description: "Monitor tag modifications"
        }
      ]
    },
    {
      id: "S3.T41",
      title: "Data exfiltration via event notification",
      category: "Exfiltration",
      severity: "Low (2.4)",
      description: "Exfiltrate data via event notification. Attackers can exploit event notification systems to gain unauthorized access to data.",
      goal: "DataTheft",
      mitreAttack: ["TA0010", "T1074"],
      cvss: "Low (2.4)",
      iamAccess: {"UNIQUE": "s3:GetObject"},
      impact: "Data exposure, unauthorized access",
      likelihood: "Low",
      mitigations: ["Implement proper notification policies", "Monitor event notifications", "Use secure channels", "Regular access reviews"],
      controlObjectives: [
        {
          id: "S3.CO8",
          description: "Limit IAM access to required actions only"
        },
        {
          id: "S3.CO29",
          description: "Implement secure notification policies"
        },
        {
          id: "S3.CO30",
          description: "Monitor event notification access"
        }
      ]
    },
    {
      id: "S3.T42",
      title: "Data exfiltration via inventory",
      category: "Exfiltration",
      severity: "Low (2.4)",
      description: "Exfiltrate data via inventory. Attackers can exploit inventory systems to gain unauthorized access to data.",
      goal: "DataTheft",
      mitreAttack: ["TA0010", "T1074"],
      cvss: "Low (2.4)",
      iamAccess: {"UNIQUE": "s3:GetObject"},
      impact: "Data exposure, unauthorized access",
      likelihood: "Low",
      mitigations: ["Implement proper inventory policies", "Monitor inventory access", "Use secure channels", "Regular access reviews"],
      controlObjectives: [
        {
          id: "S3.CO8",
          description: "Limit IAM access to required actions only"
        },
        {
          id: "S3.CO31",
          description: "Implement secure inventory policies"
        },
        {
          id: "S3.CO32",
          description: "Monitor inventory access patterns"
        }
      ]
    }

  ];

  const mockControlObjectives = [
    {
      id: "S3.CO1",
      title: "Secure Data in Transit",
      description: "Ensure all data transmission to and from S3 is encrypted and secure.",
      controls: 8,
      status: "Implemented",
      priority: "High"
    },
    {
      id: "S3.CO2",
      title: "Control Network Access",
      description: "Implement network-level controls to restrict access to S3 resources.",
      controls: 12,
      status: "Partially Implemented",
      priority: "High"
    },
    {
      id: "S3.CO5",
      title: "Manage External Bucket Access",
      description: "Control and monitor access to external buckets and cross-account resources.",
      controls: 6,
      status: "Implemented",
      priority: "Medium"
    },
    {
      id: "S3.CO7",
      title: "Secure VPC Endpoint Access",
      description: "Implement secure access controls for VPC endpoints accessing S3.",
      controls: 4,
      status: "Not Implemented",
      priority: "High"
    },
    {
      id: "S3.CO8",
      title: "Implement Least Privilege Access",
      description: "Ensure IAM permissions follow the principle of least privilege.",
      controls: 15,
      status: "Partially Implemented",
      priority: "Critical"
    },
    {
      id: "S3.CO9",
      title: "Control KMS Key Access",
      description: "Manage and control access to KMS keys used for S3 encryption.",
      controls: 3,
      status: "Implemented",
      priority: "High"
    },
    {
      id: "S3.CO10",
      title: "Prevent Public Object Access",
      description: "Prevent unauthorized public access to S3 objects and buckets.",
      controls: 7,
      status: "Implemented",
      priority: "Critical"
    },
    {
      id: "S3.CO11",
      title: "Protect Against Bucket Deletion",
      description: "Implement controls to prevent accidental or malicious bucket deletion.",
      controls: 2,
      status: "Not Implemented",
      priority: "Medium"
    },
    {
      id: "S3.CO13",
      title: "Block Public Access",
      description: "Implement comprehensive blocking of public access to S3 resources.",
      controls: 8,
      status: "Implemented",
      priority: "Critical"
    },
    {
      id: "S3.CO14",
      title: "Disable ACLs",
      description: "Disable legacy ACL functionality in favor of bucket policies.",
      controls: 3,
      status: "Partially Implemented",
      priority: "High"
    },
    {
      id: "S3.CO15",
      title: "Track Bucket Inventory",
      description: "Maintain comprehensive inventory and classification of S3 buckets.",
      controls: 1,
      status: "Not Implemented",
      priority: "Medium"
    },
    {
      id: "S3.CO16",
      title: "Implement Encryption",
      description: "Ensure all S3 data is encrypted at rest using appropriate methods.",
      controls: 6,
      status: "Implemented",
      priority: "Critical"
    }
  ];

  const mockControlCatalog = [
    {
      id: "S3.C1",
      title: "Block Unencrypted Requests",
      objective: "S3.CO1",
      category: "Preventative",
      nist: "Protect",
      effort: "Low",
      priority: "High (3)",
      description: "Block all unencrypted requests and unauthorized TLS version(s) from IAM entities you control.",
      testing: "Make an unencrypted S3 API call; it should be denied.",
      implementation: "Use SCP on AWS Organization root node with condition 'aws:SecureTransport' = False"
    },
    {
      id: "S3.C2",
      title: "Verify Encryption Controls",
      objective: "S3.CO1",
      category: "Assurance",
      nist: "Detect",
      effort: "High",
      priority: "High (3)",
      description: "Verify the control blocking unencrypted requests and unauthorized TLS version(s) is properly implemented.",
      testing: "Remove the control blocking unencrypted requests; it should be detected.",
      implementation: "Use AWS Config rules to monitor SCP compliance"
    },
    {
      id: "S3.C6",
      title: "Block Unencrypted Bucket Access",
      objective: "S3.CO1",
      category: "Preventative",
      nist: "Protect",
      effort: "Low",
      priority: "High (3)",
      description: "Block all unencrypted requests to S3 buckets you control.",
      testing: "Make an unencrypted AWS API call to a bucket; it should be denied.",
      implementation: "Use S3 bucket policy with condition 'aws:SecureTransport' = False"
    },
    {
      id: "S3.C7",
      title: "Verify Bucket Encryption Policy",
      objective: "S3.CO1",
      category: "Assurance",
      nist: "Detect",
      effort: "Medium",
      priority: "High (3)",
      description: "Verify all S3 bucket policies block unencrypted traffic and unauthorized TLS versions.",
      testing: "Remove the statement on a S3 bucket policy denying unencrypted requests; it should be detected.",
      implementation: "Use AWS Config rule S3_BUCKET_SSL_REQUESTS_ONLY"
    },
    {
      id: "S3.C8",
      title: "Block S3 Endpoints",
      objective: "S3.CO2",
      category: "Directive",
      nist: "Protect",
      effort: "Low",
      priority: "High (3)",
      description: "Block S3 endpoints in your corporate perimeter security to force usage of VPC endpoints.",
      testing: "Request evidence of blocking S3 endpoints in corporate firewalls and tests of effectiveness.",
      implementation: "Configure firewalls to block S3 DNS and IP ranges"
    },
    {
      id: "S3.C11",
      title: "Track External Buckets",
      objective: "S3.CO5",
      category: "Directive",
      nist: "Protect",
      effort: "Medium",
      priority: "Very High (4)",
      description: "Track all buckets you don't control hosting your objects, define their authorized data classification.",
      testing: "Request the list of all authorized external buckets and their security mechanisms.",
      implementation: "Maintain inventory of external buckets with contractual agreements"
    },
    {
      id: "S3.C15",
      title: "Use S3 Access Points",
      objective: "S3.CO5",
      category: "Directive",
      nist: "Protect",
      effort: "Low",
      priority: "High (3)",
      description: "Request access via an S3 access point on a bucket you don't own, if compatible.",
      testing: "Request documented reasons access point was not implemented in the use case.",
      implementation: "Use S3 access points for cross-account bucket access"
    },
    {
      id: "S3.C17",
      title: "Maintain VPC Access List",
      objective: "S3.CO7",
      category: "Directive",
      nist: "Identify",
      effort: "Medium",
      priority: "High (3)",
      description: "For each VPC, maintain a list of AWS Organizations, OU, and/or AWS account(s) where IAM entities are authorized to access S3.",
      testing: "Request the list of authorized AWS Organizations for each VPC and review records.",
      implementation: "Document authorized organizations in VPC endpoint policies"
    },
    {
      id: "S3.C19",
      title: "Block Unauthorized VPC Access",
      objective: "S3.CO7",
      category: "Preventative",
      nist: "Protect",
      effort: "Low",
      priority: "High (3)",
      description: "Block any IAM entity not belonging to an authorized AWS Organizations to call S3 from your VPCs.",
      testing: "Do an API call with an IAM entity not part of authorized AWS Organizations; it should be denied.",
      implementation: "Use VPC endpoint policy with condition 'aws:PrincipalOrgPaths'"
    },
    {
      id: "S3.C20",
      title: "Verify VPC Endpoint Controls",
      objective: "S3.CO7",
      category: "Assurance",
      nist: "Detect",
      effort: "High",
      priority: "High (3)",
      description: "Verify all S3 VPC endpoint are blocking any IAM entity not belonging to an authorized AWS Organizations.",
      testing: "Remove the policy statement blocking unauthorized IAM entities; it should be detected.",
      implementation: "Use AWS Config rules to monitor VPC endpoint policies"
    }
  ];

  const getPriorityColor = (priority: string) => {
    if (priority.includes("Very High") || priority.includes("(4)")) return "bg-red-600 text-white font-bold";
    if (priority.includes("High") || priority.includes("(3)")) return "bg-orange-600 text-white font-bold";
    if (priority.includes("Medium") || priority.includes("(2)")) return "bg-yellow-600 text-white font-bold";
    if (priority.includes("Low") || priority.includes("(1)")) return "bg-green-600 text-white font-bold";
    return "bg-gray-600 text-white font-bold";
  };

  const getStatusColor = (status: string) => {
    if (status === "Implemented") return "bg-green-100 text-green-800";
    if (status === "Partially Implemented") return "bg-yellow-100 text-yellow-800";
    if (status === "Not Implemented") return "bg-red-100 text-red-800";
    return "bg-gray-100 text-gray-800";
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Preventative": return "bg-blue-100 text-blue-800";
      case "Assurance": return "bg-purple-100 text-purple-800";
      case "Directive": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

    return (
    <div className="min-h-screen bg-slate-50">
      

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        {/* Back Button */}
        <div className="mb-4">
          <Button 
            variant="outline" 
            size="sm" 
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            onClick={() => navigate('/')}
          >
            <ChevronRight className="h-4 w-4 rotate-180" />
            Back to Dashboard
          </Button>
        </div>

        {/* Service Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {selectedProviderData?.services.find(s => s.id === selectedService)?.name || "Amazon S3"}
          </h2>
          <p className="text-gray-600">
            Comprehensive threat model and security controls for cloud storage services
          </p>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                                                                                         <TabsList className="grid w-full grid-cols-5 bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
                    <TabsTrigger 
                      value="top-controls" 
                      className="tab-premium flex items-center gap-2 data-[state=active]:bg-blue-50 data-[state=active]:border-blue-300 data-[state=active]:text-blue-700 data-[state=active]:shadow-md transition-all duration-200"
                    >
                       <Shield className="h-4 w-4" />
                       Top Controls
                       <Badge variant="secondary" className="ml-1 badge-premium">68</Badge>
                    </TabsTrigger>
                    <TabsTrigger 
                      value="mitre-attack" 
                      className="tab-premium flex items-center gap-2 data-[state=active]:bg-blue-50 data-[state=active]:border-blue-300 data-[state=active]:text-blue-700 data-[state=active]:shadow-md transition-all duration-200"
                    >
                       <Target className="h-4 w-4" />
                       MITRE ATT&CK®
                    </TabsTrigger>
                    <TabsTrigger 
                      value="threat-catalog" 
                      className="tab-premium flex items-center gap-2 data-[state=active]:bg-blue-50 data-[state=active]:border-blue-300 data-[state=active]:text-blue-700 data-[state=active]:shadow-md transition-all duration-200"
                    >
                       <AlertTriangle className="h-4 w-4" />
                       Threat Catalog
                    </TabsTrigger>
                    <TabsTrigger 
                      value="control-objectives" 
                      className="tab-premium flex items-center gap-2 data-[state=active]:bg-blue-50 data-[state=active]:border-blue-300 data-[state=active]:text-blue-700 data-[state=active]:shadow-md transition-all duration-200"
                    >
                       <BookOpen className="h-4 w-4" />
                       Control Objectives
                    </TabsTrigger>
                    <TabsTrigger 
                      value="control-catalog" 
                      className="tab-premium flex items-center gap-2 data-[state=active]:bg-blue-50 data-[state=active]:border-blue-300 data-[state=active]:text-blue-700 data-[state=active]:shadow-md transition-all duration-200"
                    >
                       <Database className="h-4 w-4" />
                       Control Catalog
                    </TabsTrigger>
                  </TabsList>

          {/* Top Controls Tab */}
          <TabsContent value="top-controls" className="space-y-6">
                         {/* Simple Controls Header - Matching Image */}
             <div className="flex items-center justify-between mb-6">
               <div className="flex items-center gap-4">
                 <Select value={sortBy} onValueChange={setSortBy}>
                   <SelectTrigger className="w-48">
                     <SelectValue placeholder="Sort" />
                   </SelectTrigger>
                   <SelectContent>
                     <SelectItem value="priority">Priority</SelectItem>
                     <SelectItem value="effort">Effort</SelectItem>
                     <SelectItem value="id">ID</SelectItem>
                   </SelectContent>
                 </Select>
      </div>
               <div className="flex items-center gap-2">
                 <div className="relative">
                   <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                   <Input
                     placeholder="Search..."
                     value={searchQuery}
                     onChange={(e) => setSearchQuery(e.target.value)}
                     className="pl-10 w-64"
                   />
                 </div>
                 <Button variant="outline" size="sm">
                   <Filter className="h-4 w-4" />
                 </Button>
               </div>
              </div>

                         {/* Controls List - Matching Image Structure */}
             <div className="space-y-4">
                                {mockControls.map((control) => (
                  <Card key={control.id} className="control-card-premium border border-gray-200/60 hover:border-gray-300 transition-all duration-200">
                    <CardHeader className="control-header-premium pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          {/* Metadata Grid - Compact and Clear with Bold Emphasis */}
                          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-3">
                            <div className="flex flex-col gap-1">
                              <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">ID</span>
                              <span className="text-sm font-bold text-gray-900">{control.id}</span>
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">Objective</span>
                              <span className="text-sm font-bold text-gray-900">{control.objective}</span>
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">Coso</span>
                              <span className="text-sm font-bold text-gray-900">{control.coso}</span>
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">NIST CF</span>
                              <span className="text-sm font-bold text-gray-900">{control.nist}</span>
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">Effort</span>
                              <span className="text-sm font-bold text-gray-900">{control.effort}</span>
                            </div>
                          </div>
              </div>

                       {/* Action Buttons - Exact Match from Image */}
                       <div className="flex items-center gap-2">
                         <Button 
                           variant="outline" 
                           size="sm" 
                           className="button-premium-outline"
                           onClick={() => {
                             navigator.clipboard.writeText(`${control.id}: ${control.description}`);
                           }}
                         >
                           <Copy className="h-4 w-4 mr-2" />
                           Copy
                         </Button>
                                                  <Button
                           variant="outline"
                           size="sm"
                           className="button-premium-outline relative"
                           onClick={() => {
                             setShowThreatsPopover(showThreatsPopover === control.id ? null : control.id);
                           }}
                         >
                           <Eye className="h-4 w-4 mr-2" />
                           Threats
                           

                           

                           
                                                      {/* Threats Popover */}
                           {showThreatsPopover === control.id && control.threats && control.threats.length > 0 && (
                             <div className="absolute top-full right-0 mt-2 w-auto min-w-fit bg-white border border-gray-200 rounded-lg shadow-lg z-[9998]">

                               <div className="p-3 border-b border-gray-200 flex items-center justify-between">
                                 <h4 className="text-sm font-semibold text-gray-900">Related Threats</h4>
                                 <Button
                                   variant="ghost"
                                   size="sm"
                                   className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600"
                                   onClick={(e) => {
                                     e.stopPropagation();
                                     setShowThreatsPopover(null);
                                   }}
                                 >
                                   <X className="h-4 w-4" />
                                 </Button>
                      </div>
                               <div className="max-h-48 overflow-y-auto">
                                 {control.threats.map((threatId: string, index: number) => {
                                   // Find the threat details from mockThreatCatalog
                                   const threatDetails = mockThreatCatalog.find(t => t.id === threatId);
                             
  return (
                                     <div 
                                       key={index} 
                                       className="px-3 py-2 hover:bg-blue-50 hover:text-blue-700 border-b border-gray-100 last:border-b-0 cursor-pointer transition-colors duration-150"
                                       onMouseDown={(e) => {
                                         e.preventDefault();
                                         e.stopPropagation();
                                         if (threatDetails) {
                                           setSelectedThreatForDetail(threatDetails);
                                           setShowThreatDetailPopup(true);
                                           setShowThreatsPopover(null);
                                           // Reset expanded objectives to default closed state
                                           setExpandedObjectives(new Set());
                                         }
                                       }}
                                     >
          <div className="flex items-center justify-between">
                                         <span className="font-mono text-sm text-gray-700">{threatId}</span>
                                         <ChevronRight className="h-3 w-3 text-gray-400" />
                    </div>
                      </div>
                                   );
                                 })}
                    </div>
                      </div>
                           )}
                         </Button>
                         <Badge className={`${getPriorityColor(control.priority)} badge-premium`} variant="secondary">
                           {control.priority}
                         </Badge>
                    </div>
                      </div>
                   </CardHeader>
                   <Separator />
                   <CardContent className="control-content-premium">
                     <div className="space-y-4">
                       <div>
                         <h4 className="font-semibold text-gray-900 mb-2">Description</h4>
                         <p className="text-gray-600 text-sm leading-relaxed">{control.description}</p>
                       </div>
                       <Separator />
                       <div>
                         <h4 className="font-semibold text-gray-900 mb-2">Testing</h4>
                         <p className="text-gray-600 text-sm leading-relaxed">{control.testing}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
               ))}
             </div>
            </TabsContent>

                                      {/* MITRE ATT&CK Tab */}
                   <TabsContent value="mitre-attack" className="space-y-4">

                                                                                     {/* Expandable MITRE ATT&CK Categories */}
                                           <div className="space-y-1">
                                             {Object.entries(mockThreats).map(([category, threats]) => (
                                               <div key={category} className="space-y-1">
                           {/* MITRE Category Header Card - Expandable */}
                           <Card 
                             className="control-card-premium border border-gray-200/60 hover:border-gray-300 transition-all duration-200 cursor-pointer"
                             onClick={() => {
                               const newExpanded = new Set(expandedMitreCategories);
                               if (newExpanded.has(category)) {
                                 newExpanded.delete(category);
                               } else {
                                 newExpanded.add(category);
                               }
                               setExpandedMitreCategories(newExpanded);
                             }}
                           >
                             <CardHeader className="control-header-premium pb-3">
                               <div className="flex items-center justify-between">
                                 <div className="flex-1">
                                   {/* Single Line: Category Name + Threat Count */}
                                   <div className="flex items-center gap-3">
                                     <span className="text-lg font-bold text-gray-900 uppercase tracking-wider">{category}</span>
                                     <Badge className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                                       {threats.length} threats
                                     </Badge>
                        </div>
                                 </div>
                                 
                                 {/* Expand/Collapse Icon */}
                                 <div className="text-gray-600">
                                   {expandedMitreCategories.has(category) ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                              </div>
                            </div>
                             </CardHeader>
                           </Card>

                           {/* Expanded Threats List with Animation */}
                           <div 
                             className={`ml-8 border-l-2 border-blue-200 pl-6 space-y-2 bg-blue-50/30 rounded-r-lg py-2 overflow-hidden transition-all duration-500 ease-in-out ${
                               expandedMitreCategories.has(category) 
                                 ? 'max-h-[2000px] opacity-100' 
                                 : 'max-h-0 opacity-0 py-0'
                             }`}
                           >
                             {/* Threats under this category */}
                             {threats.map((threat, index) => (
                               <Card 
                                 key={threat.id} 
                                 className="control-card-premium border border-gray-200/60 hover:border-gray-300 transition-all duration-200 cursor-pointer"
                                 onClick={() => {
                                   // Find the threat details from mockThreatCatalog
                                   const threatDetails = mockThreatCatalog.find(t => t.id === threat.id);
                                   if (threatDetails) {
                                     setSelectedThreatForDetail(threatDetails);
                                     setShowThreatDetailPopup(true);
                                     // Reset expanded objectives to default closed state
                                     setExpandedObjectives(new Set());
                                   }
                                 }}
                               >
                                 <CardHeader className="control-header-premium pb-2">
                                                                       {/* Compact Layout with Larger Text: ID + Description + Severity + Eye Icon */}
                                    <div className="flex items-center gap-4">
                                      <div className="flex-1">
                                        <div className="flex items-center gap-4">
                                          <span className="text-base font-bold text-gray-900 whitespace-nowrap">{threat.id}</span>
                                          <span className="text-base font-bold text-gray-900 flex-1">{threat.description}</span>
                        </div>
                      </div>
                                      
                                      {/* Severity Badge with proper spacing */}
                                      <div className="flex-shrink-0">
                                        <Badge className={`text-sm px-3 py-1.5 rounded-full font-medium ${
                                          threat.severity.includes('High') 
                                            ? 'bg-red-100 text-red-800 border border-red-200' 
                                            : threat.severity.includes('Medium') 
                                            ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' 
                                            : 'bg-green-100 text-green-800 border border-green-200'
                                        }`}>
                                          {threat.severity}
                                        </Badge>
                                      </div>

                                      {/* Eye Icon with proper spacing */}
                                      <div className="flex-shrink-0">
                                        <Button 
                                          variant="ghost" 
                                          size="sm" 
                                          className="h-8 w-8 p-0 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full"
                                          onClick={(e) => {
                                            e.stopPropagation(); // Prevent card click event
                                            // Find the threat details from mockThreatCatalog
                                            const threatDetails = mockThreatCatalog.find(t => t.id === threat.id);
                                            if (threatDetails) {
                                              setSelectedThreatForDetail(threatDetails);
                                              setShowThreatDetailPopup(true);
                                              // Reset expanded objectives to default closed state
                                              setExpandedObjectives(new Set());
                                            }
                                          }}
                                        >
                                          <Eye className="h-4 w-4" />
                                        </Button>
                                      </div>
                                   </div>
                                 </CardHeader>
                                 
                                 
                </Card>
                             ))}
                           </div>
                         </div>
              ))}
            </div>
          </TabsContent>

          

                                                           <TabsContent value="threat-catalog" className="space-y-6">
                      {/* Threat Catalog Header */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <Select value={threatSortBy} onValueChange={setThreatSortBy}>
                            <SelectTrigger className="w-40 h-10 bg-white border-gray-300 rounded-lg">
                              <SelectValue placeholder="Sort" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="severity">Severity</SelectItem>
                              <SelectItem value="id">ID</SelectItem>
                              <SelectItem value="category">Category</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <Input
                            placeholder="Search threats..."
                            value={threatSearchQuery}
                            onChange={(e) => setThreatSearchQuery(e.target.value)}
                            className="pl-10 w-64 h-10 bg-white border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                      </div>

                                            {/* Filtered and Sorted Threats */}
                      {(() => {
                        // Filter threats based on search query
                        let filteredThreats = mockThreatCatalog.filter(threat => {
                          if (!threatSearchQuery.trim()) return true;
                          const searchLower = threatSearchQuery.toLowerCase();
                          return (
                            threat.id.toLowerCase().includes(searchLower) ||
                            threat.title.toLowerCase().includes(searchLower) ||
                            threat.description.toLowerCase().includes(searchLower) ||
                            threat.category.toLowerCase().includes(searchLower) ||
                            threat.severity.toLowerCase().includes(searchLower)
                          );
                        });

                        // Sort threats based on selected criteria
                        filteredThreats.sort((a, b) => {
                          switch (threatSortBy) {
                            case 'severity':
                              const severityA = parseFloat(a.severity.match(/[\d.]+/)?.[0] || '0');
                              const severityB = parseFloat(b.severity.match(/[\d.]+/)?.[0] || '0');
                              return severityB - severityA; // High to Low
                            case 'id':
                              return a.id.localeCompare(b.id);
                            case 'category':
                              return a.category.localeCompare(b.category);
                            default:
                              return 0;
                          }
                        });

                        return (
            <div className="space-y-4">
                            {/* Results Count */}
                            <div className="text-sm text-gray-600">
                              Showing {filteredThreats.length} of {mockThreatCatalog.length} threats
                              {threatSearchQuery.trim() && (
                                <span className="ml-2 text-blue-600">
                                  for "{threatSearchQuery}"
                                </span>
                              )}
                        </div>
                            
                            {/* No Results Message */}
                            {filteredThreats.length === 0 && (
                              <div className="text-center py-8 text-gray-500">
                                <Search className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                                <p className="text-lg font-medium">No threats found</p>
                                <p className="text-sm">Try adjusting your search terms or filters</p>
                              </div>
                            )}
                            
                            {/* Threats List */}
                            {filteredThreats.map((threat) => (
                          <Card key={threat.id} className="control-card-premium border border-gray-200/60 hover:border-gray-300 transition-all duration-200">
                            <CardHeader className="control-header-premium pb-3">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  {/* Metadata Grid - Compact and Clear with Bold Emphasis */}
                                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-3">
                                    <div className="flex flex-col gap-1">
                                      <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">ID</span>
                                      <span className="text-sm font-bold text-gray-900">{threat.id}</span>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                      <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">Feature Class</span>
                                      <span className="text-sm font-bold text-gray-900">S3.FC{threat.id.split('.')[1]}</span>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                      <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">MITRE Tactic</span>
                                      <span className="text-sm font-bold text-gray-900">{threat.mitreAttack?.[0] ? `${threat.category} (${threat.mitreAttack[0]})` : 'N/A'}</span>
                                    </div>
                                  </div>
                                </div>
                                
                                {/* Action Buttons - Exact Match from Top Controls */}
                        <div className="flex items-center gap-2">
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="button-premium-outline"
                                    onClick={() => {
                                      setSelectedThreatForDetail(threat);
                                      setShowThreatDetailPopup(true);
                                      setExpandedObjectives(new Set());
                                    }}
                                  >
                                    See Details
                                  </Button>
                          <Badge 
                                    className={`text-xs px-3 py-1 rounded-full font-bold ${
                                      threat.severity.includes('High') 
                                        ? 'bg-red-600 text-white' 
                                        : threat.severity.includes('Medium') 
                                        ? 'bg-orange-600 text-white' 
                                        : 'bg-green-600 text-white'
                                    }`}
                                  >
                                    {threat.severity}
                          </Badge>
                        </div>
                          </div>
                            </CardHeader>
                            
                            <Separator />
                            
                            <CardContent className="control-content-premium">
                          <div>
                                <h4 className="font-semibold text-gray-900 mb-2">Description</h4>
                                <p className="text-gray-600 text-sm leading-relaxed">{threat.description}</p>
                          </div>
                            </CardContent>
                          </Card>
                        ))}
                          </div>
                        );
                      })()}
                    </TabsContent>

                                      <TabsContent value="control-objectives" className="space-y-4">
                     {/* Expandable Control Objectives List */}
                     <div className="space-y-1">
                       {mockControlObjectives.map((objective) => (
                         <div key={objective.id} className="space-y-1">
                           {/* Control Objective Header Card - Expandable - Single Line ID and Description */}
                           <Card 
                             className="control-card-premium border border-gray-200/60 hover:border-gray-300 transition-all duration-200 cursor-pointer"
                             onClick={() => {
                               const newExpanded = new Set(expandedObjectives);
                               if (newExpanded.has(objective.id)) {
                                 newExpanded.delete(objective.id);
                               } else {
                                 newExpanded.add(objective.id);
                               }
                               setExpandedObjectives(newExpanded);
                             }}
                           >
                             <CardHeader className="control-header-premium pb-2">
                               <div className="flex items-center justify-between">
                                 <div className="flex-1">
                                   {/* Single Line: ID + Description */}
                                   <div className="flex items-center gap-3">
                                     <span className="font-mono text-sm font-bold text-gray-900">{objective.id}</span>
                                     <span className="text-sm text-gray-600">{objective.description}</span>
                                   </div>
                                 </div>
                                 
                                 {/* Expand/Collapse Icon (No Button, Just Icon) */}
                                 <div className="text-gray-600">
                                   {expandedObjectives.has(objective.id) ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </div>
                          </div>
                             </CardHeader>
                           </Card>

                           {/* Expanded Controls List with Animation */}
                           <div 
                             className={`ml-8 border-l-2 border-blue-200 pl-6 space-y-2 bg-blue-50/30 rounded-r-lg py-2 overflow-hidden transition-all duration-500 ease-in-out ${
                               expandedObjectives.has(objective.id) 
                                 ? 'max-h-[2000px] opacity-100' 
                                 : 'max-h-0 opacity-0 py-0'
                             }`}
                           >
                             {/* Filter controls for this objective */}
                             {mockControlCatalog
                               .filter(control => control.objective === objective.id)
                               .map((control) => (
                                 <Card key={control.id} className="control-card-premium border border-gray-200/60 hover:border-gray-300 transition-all duration-200">
                                   <CardHeader className="control-header-premium pb-2">
                                     <div className="flex items-start justify-between">
                                       <div className="flex-1">
                                         {/* Metadata Grid - Compact and Clear with Bold Emphasis */}
                                         <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-3">
                                           <div className="flex flex-col gap-1">
                                             <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">ID</span>
                                             <span className="text-sm font-bold text-gray-900">{control.id}</span>
                          </div>
                                           <div className="flex flex-col gap-1">
                                             <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">Objective</span>
                                             <span className="text-sm font-bold text-gray-900">{control.objective}</span>
                          </div>
                                           <div className="flex flex-col gap-1">
                                             <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">Category</span>
                                             <span className="text-sm font-bold text-gray-900">{control.category}</span>
                          </div>
                                           <div className="flex flex-col gap-1">
                                             <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">NIST CF</span>
                                             <span className="text-sm font-bold text-gray-900">{control.nist}</span>
                        </div>
                                           <div className="flex flex-col gap-1">
                                             <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">Effort</span>
                                             <span className="text-sm font-bold text-gray-900">{control.effort}</span>
                                           </div>
                                         </div>
                                       </div>

                                       {/* Action Buttons */}
                                       <div className="flex items-center gap-2">
                                         <Button 
                                           variant="outline" 
                                           size="sm" 
                                           className="button-premium-outline"
                                           onClick={() => {
                                             navigator.clipboard.writeText(`${control.id}: ${control.description}`);
                                           }}
                                         >
                                           <Copy className="h-4 w-4 mr-2" />
                                           Copy
                                         </Button>
                                         
                                         <Button
                                           variant="outline"
                                           size="sm"
                                           className="button-premium-outline relative"
                                           onClick={() => {
                                             setShowThreatsPopover(showThreatsPopover === control.id ? null : control.id);
                                           }}
                                         >
                                           <Eye className="h-4 w-4 mr-2" />
                                           Threats
                                           
                                           {/* Threats Popover */}
                                           {showThreatsPopover === control.id && (
                                             <div className="absolute top-full right-0 mt-2 w-auto min-w-fit bg-white border border-gray-200 rounded-lg shadow-lg z-[9998]">
                                               <div className="p-3 border-b border-gray-200 flex items-center justify-between">
                                                 <h4 className="text-sm font-semibold text-gray-900">Related Threats</h4>
                                                 <Button
                                                   variant="ghost"
                                                   size="sm"
                                                   className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600"
                                                   onClick={(e) => {
                                                     e.stopPropagation();
                                                     setShowThreatsPopover(null);
                                                   }}
                                                 >
                                                   <X className="h-4 w-4" />
                                                 </Button>
                                               </div>
                                               <div className="max-h-48 overflow-y-auto">
                                                 {/* Mock threats for this control - you can replace with actual data */}
                                                 {['S3.T1', 'S3.T5', 'S3.T14'].map((threatId, index) => (
                                                   <div 
                                                     key={index} 
                                                     className="px-3 py-2 hover:bg-blue-50 hover:text-blue-700 border-b border-gray-100 last:border-b-0 cursor-pointer transition-colors duration-150"
                                                     onMouseDown={(e) => {
                                                       e.preventDefault();
                                                       e.stopPropagation();
                                                       // Find the threat details from mockThreatCatalog
                                                       const threatDetails = mockThreatCatalog.find(t => t.id === threatId);
                                                       if (threatDetails) {
                                                         setSelectedThreatForDetail(threatDetails);
                                                         setShowThreatDetailPopup(true);
                                                         setShowThreatsPopover(null);
                                                         // Reset expanded objectives to default closed state
                                                         setExpandedObjectives(new Set());
                                                       }
                                                     }}
                                                   >
                                                     <div className="flex items-center gap-2">
                                                       <span className="text-sm font-semibold text-gray-900">{threatId}</span>
                                                       <ChevronRight className="h-4 w-4 text-gray-600" />
                                                     </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                                         </Button>
                                         
                                         {/* Priority Badge */}
                                         <Badge className={`${getPriorityColor(control.priority)} badge-premium`} variant="secondary">
                                           {control.priority}
                                         </Badge>
                                       </div>
                                     </div>
                                   </CardHeader>
                                   
                                   <Separator />
                                   
                                   <CardContent className="control-content-premium">
                                     <div className="space-y-4">
                        <div>
                                         <h4 className="font-semibold text-gray-900 mb-2">Description</h4>
                                         <p className="text-gray-600 text-sm leading-relaxed">{control.description}</p>
                        </div>
                                       <Separator />
                                       <div>
                                         <h4 className="font-semibold text-gray-900 mb-2">Testing</h4>
                                         <p className="text-sm leading-relaxed">{control.testing}</p>
                      </div>
                                     </div>
                                   </CardContent>
                </Card>
                               ))}
                           </div>
                         </div>
              ))}
            </div>
          </TabsContent>

                   <TabsContent value="control-catalog" className="space-y-6">
                     {/* Control Catalog Header - Exact Copy of Top Controls */}
                     <div className="flex items-center justify-between mb-6">
                       <div className="flex items-center gap-4">
                         <Select value={controlSortBy} onValueChange={setControlSortBy}>
                           <SelectTrigger className="w-48">
                             <SelectValue placeholder="Sort" />
                           </SelectTrigger>
                           <SelectContent>
                             <SelectItem value="priority">Priority</SelectItem>
                             <SelectItem value="effort">Effort</SelectItem>
                             <SelectItem value="id">ID</SelectItem>
                           </SelectContent>
                         </Select>
                       </div>
                       <div className="flex items-center gap-2">
                         <div className="relative">
                           <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                           <Input
                             placeholder="Search..."
                             value={controlSearchQuery}
                             onChange={(e) => setControlSearchQuery(e.target.value)}
                             className="pl-10 w-64"
                           />
                         </div>
                         <Button variant="outline" size="sm">
                           <Filter className="h-4 w-4" />
                         </Button>
                       </div>
                     </div>

                                {/* Controls List - Exact Copy of Top Controls Structure */}
            <div className="space-y-4">
                       {(() => {
                         // Filter controls based on search query
                         let filteredControls = mockControlCatalog.filter(control => {
                           if (!controlSearchQuery.trim()) return true;
                           const searchLower = controlSearchQuery.toLowerCase();
                           return (
                             control.id.toLowerCase().includes(searchLower) ||
                             control.title.toLowerCase().includes(searchLower) ||
                             control.description.toLowerCase().includes(searchLower) ||
                             control.objective.toLowerCase().includes(searchLower) ||
                             control.category.toLowerCase().includes(searchLower) ||
                             control.nist.toLowerCase().includes(searchLower) ||
                             control.effort.toLowerCase().includes(searchLower)
                           );
                         });

                         // Sort controls based on selected criteria
                         filteredControls.sort((a, b) => {
                           switch (controlSortBy) {
                             case 'priority':
                               const priorityA = parseInt(a.priority.match(/\((\d+)\)/)?.[1] || '0');
                               const priorityB = parseInt(b.priority.match(/\((\d+)\)/)?.[1] || '0');
                               return priorityB - priorityA; // High to Low
                             case 'effort':
                               const effortOrder = { 'High': 3, 'Medium': 2, 'Low': 1 };
                               return (effortOrder[b.effort as keyof typeof effortOrder] || 0) - (effortOrder[a.effort as keyof typeof effortOrder] || 0);
                             case 'id':
                               return a.id.localeCompare(b.id);
                             default:
                               return 0;
                           }
                         });

                         return (
                           <div className="space-y-4">
                             
                             {/* No Results Message */}
                             {filteredControls.length === 0 && (
                               <div className="text-center py-8 text-gray-500">
                                 <Search className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                                 <p className="text-lg font-medium">No controls found</p>
                                 <p className="text-sm">Try adjusting your search terms or filters</p>
                        </div>
                             )}
                             
                             {/* Controls List */}
                             {filteredControls.map((control) => (
                               <Card key={control.id} className="control-card-premium border border-gray-200/60 hover:border-gray-300 transition-all duration-200">
                                 <CardHeader className="control-header-premium pb-3">
                                   <div className="flex items-start justify-between">
                                     <div className="flex-1">
                                       {/* Metadata Grid - Compact and Clear with Bold Emphasis */}
                                       <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-3">
                                         <div className="flex flex-col gap-1">
                                           <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">ID</span>
                                           <span className="text-sm font-bold text-gray-900">{control.id}</span>
                                         </div>
                                         <div className="flex flex-col gap-1">
                                           <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">Objective</span>
                                           <span className="text-sm font-bold text-gray-900">{control.objective}</span>
                                         </div>
                                         <div className="flex flex-col gap-1">
                                           <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">Category</span>
                                           <span className="text-sm font-bold text-gray-900">{control.category}</span>
                                         </div>
                                         <div className="flex flex-col gap-1">
                                           <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">NIST CF</span>
                                           <span className="text-sm font-bold text-gray-900">{control.nist}</span>
                                         </div>
                                         <div className="flex flex-col gap-1">
                                           <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">Effort</span>
                                           <span className="text-sm font-bold text-gray-900">{control.effort}</span>
                                         </div>
                                       </div>
                                     </div>

                                     {/* Action Buttons - Exact Match from Top Controls */}
                                     <div className="flex items-center gap-2">
                                       <Button 
                                         variant="outline" 
                                         size="sm" 
                                         className="button-premium-outline"
                                         onClick={() => {
                                           navigator.clipboard.writeText(`${control.id}: ${control.description}`);
                                         }}
                                       >
                                         <Copy className="h-4 w-4 mr-2" />
                                         Copy
                      </Button>
                                       <Button
                                         variant="outline"
                                         size="sm"
                                         className="button-premium-outline relative"
                                         onClick={() => {
                                           setShowThreatsPopover(showThreatsPopover === control.id ? null : control.id);
                                         }}
                                       >
                                         <Eye className="h-4 w-4 mr-2" />
                                         Threats
                                         
                                         {/* Threats Popover */}
                                         {showThreatsPopover === control.id && (
                                           <div className="absolute top-full right-0 mt-2 w-auto min-w-fit bg-white border border-gray-200 rounded-lg shadow-lg z-[9998]">
                                             <div className="p-3 border-b border-gray-200 flex items-center justify-between">
                                               <h4 className="text-sm font-semibold text-gray-900">Related Threats</h4>
                                               <Button
                                                 variant="ghost"
                                                 size="sm"
                                                 className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600"
                                                 onClick={(e) => {
                                                   e.stopPropagation();
                                                   setShowThreatsPopover(null);
                                                 }}
                                               >
                                                 <X className="h-4 w-4" />
                                               </Button>
                      </div>
                                             <div className="max-h-48 overflow-y-auto">
                                               {/* Mock threats for this control - you can replace with actual data */}
                                               {['S3.T1', 'S3.T5', 'S3.T14'].map((threatId, index) => (
                                                 <div 
                                                   key={index} 
                                                   className="px-3 py-2 hover:bg-blue-50 hover:text-blue-700 border-b border-gray-100 last:border-b-0 cursor-pointer transition-colors duration-150"
                                                   onMouseDown={(e) => {
                                                     e.preventDefault();
                                                     e.stopPropagation();
                                                     // Find the threat details from mockThreatCatalog
                                                     const threatDetails = mockThreatCatalog.find(t => t.id === threatId);
                                                     if (threatDetails) {
                                                       setSelectedThreatForDetail(threatDetails);
                                                       setShowThreatDetailPopup(true);
                                                       setShowThreatsPopover(null);
                                                       // Reset expanded objectives to default closed state
                                                       setExpandedObjectives(new Set());
                                                     }
                                                   }}
                                                 >
                                                   <div className="flex items-center gap-2">
                                                     <span className="font-mono text-sm font-semibold text-gray-900">{threatId}</span>
                                                     <ChevronRight className="h-4 w-4 text-gray-400 group-hover:text-blue-600 transition-colors" />
                                                   </div>
                                                 </div>
                                               ))}
                                             </div>
                                           </div>
                                         )}
                                       </Button>
                                       
                                       {/* Priority Badge */}
                                       <Badge className={`${getPriorityColor(control.priority)} badge-premium`} variant="secondary">
                                         {control.priority}
                                       </Badge>
                                     </div>
                                   </div>
                                 </CardHeader>
                                 
                                 <Separator />
                                 
                                 <CardContent className="control-content-premium">
                                   <div className="space-y-4">
                                     <div>
                                       <h4 className="font-semibold text-gray-900 mb-2">Description</h4>
                                       <p className="text-gray-600 text-sm leading-relaxed">{control.description}</p>
                                     </div>
                                     <Separator />
                                     <div>
                                       <h4 className="font-semibold text-gray-900 mb-2">Testing</h4>
                                       <p className="text-gray-600 text-sm leading-relaxed">{control.testing}</p>
                                     </div>
                                   </div>
                                 </CardContent>
                </Card>
              ))}
                           </div>
                         );
                       })()}
            </div>
          </TabsContent>

          
        </Tabs>
                        </div>

      {/* Control Detail Modal */}
      {showControlModal && selectedControl && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">{selectedControl.title}</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowControlModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="h-5 w-5" />
                      </Button>
                        </div>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div>
                  <span className="text-sm font-medium text-gray-500">ID</span>
                  <p className="text-sm font-semibold">{selectedControl.id}</p>
                          </div>
                          <div>
                  <span className="text-sm font-medium text-gray-500">Objective</span>
                  <p className="text-sm font-semibold">{selectedControl.objective}</p>
                          </div>
                          <div>
                  <span className="text-sm font-medium text-gray-500">Category</span>
                  <Badge className={`${getCategoryColor(selectedControl.category)} badge-premium`}>
                    {selectedControl.category}
                  </Badge>
                        </div>
                        <div>
                  <span className="text-sm font-medium text-gray-500">Priority</span>
                  <Badge className={`${getPriorityColor(selectedControl.priority)} badge-premium`}>
                    {selectedControl.priority}
                              </Badge>
                          </div>
                        </div>
              <Separator />
                          <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
                <p className="text-gray-600 leading-relaxed">{selectedControl.description}</p>
                                </div>
              <Separator />
                          <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Testing</h3>
                <p className="text-gray-600 leading-relaxed">{selectedControl.testing}</p>
                            </div>
              <Separator />
                        <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Implementation</h3>
                <p className="text-gray-600 leading-relaxed">{selectedControl.implementation}</p>
                          </div>
                      </div>
            </div>
                        </div>
      )}

      {/* Objective Detail Modal */}
      {showObjectiveModal && selectedObjective && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">{selectedObjective.title}</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowObjectiveModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="h-5 w-5" />
                      </Button>
                        </div>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div>
                  <span className="text-sm font-medium text-gray-500">ID</span>
                  <p className="text-sm font-semibold">{selectedObjective.id}</p>
                          </div>
                          <div>
                  <span className="text-sm font-medium text-gray-500">Controls</span>
                  <Badge className="badge-premium bg-blue-100 text-blue-800">
                    {selectedObjective.controls}
                              </Badge>
                          </div>
                          <div>
                  <span className="text-sm font-medium text-gray-500">Priority</span>
                  <Badge className={`${getPriorityColor(selectedObjective.priority)} badge-premium`}>
                    {selectedObjective.priority}
                  </Badge>
                          </div>
                          <div>
                  <span className="text-sm font-medium text-gray-500">Status</span>
                  <Badge className={`${getStatusColor(selectedObjective.status)} badge-premium`}>
                    {selectedObjective.status}
                  </Badge>
                          </div>
                        </div>
              <Separator />
                          <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
                <p className="text-gray-600 leading-relaxed">{selectedObjective.description}</p>
                          </div>
              <Separator />
                          <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Progress</h3>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className={`h-3 rounded-full ${
                      selectedObjective.status === "Implemented" ? "bg-green-500" :
                      selectedObjective.status === "Partially Implemented" ? "bg-yellow-500" : "bg-red-500"
                    }`}
                    style={{
                      width: selectedObjective.status === "Implemented" ? "100%" :
                             selectedObjective.status === "Partially Implemented" ? "50%" : "0%"
                    }}
                  ></div>
                          </div>
                <p className="text-sm text-gray-600 mt-2">
                  {selectedObjective.status === "Implemented" ? "Fully implemented" :
                   selectedObjective.status === "Partially Implemented" ? "Partially implemented" : "Not implemented"}
                </p>
                        </div>
                        </div>
                        </div>
        </div>
      )}

      {/* Threat Detail Modal */}
      {showThreatModal && selectedThreat && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">{selectedThreat.title}</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowThreatModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="h-5 w-5" />
                      </Button>
              </div>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                  <span className="text-sm font-medium text-gray-500">ID</span>
                  <p className="text-sm font-semibold">{selectedThreat.id}</p>
                          </div>
                          <div>
                  <span className="text-sm font-medium text-gray-500">Category</span>
                  <Badge className={`${getCategoryColor(selectedThreat.category)} badge-premium`}>
                    {selectedThreat.category}
                              </Badge>
                          </div>
                          <div>
                  <span className="text-sm font-medium text-gray-500">Severity</span>
                  <Badge className={`badge-premium ${
                    selectedThreat.severity.includes('High') 
                      ? 'bg-red-100 text-red-800' 
                      : selectedThreat.severity.includes('Medium') 
                      ? 'bg-yellow-100 text-yellow-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {selectedThreat.severity}
                  </Badge>
                        </div>
                          <div>
                  <span className="text-sm font-medium text-gray-500">Likelihood</span>
                  <Badge className={`${getPriorityColor(selectedThreat.likelihood)} badge-premium`}>
                    {selectedThreat.likelihood}
                              </Badge>
                                </div>
                        </div>
              <Separator />
                        <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
                <p className="text-gray-600 leading-relaxed">{selectedThreat.description}</p>
                          </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Impact</h3>
                <p className="text-gray-600 leading-relaxed">{selectedThreat.impact}</p>
                        </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Mitigations</h3>
                <ul className="text-gray-600 leading-relaxed space-y-2">
                  {selectedThreat.mitigations.map((mitigation: string, index: number) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>{mitigation}</span>
                    </li>
                  ))}
                </ul>
                      </div>
      </div>
                            </div>
                          </div>
                        )}

       {/* Main Threat Detail Popup - First Layer with Enhanced Design */}
       {showThreatDetailPopup && selectedThreatForDetail && (
         <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999] p-6 transition-all duration-300 ease-out">
           {/* Clickable backdrop with smooth hover effect */}
           <div
             className="absolute inset-0 cursor-pointer transition-all duration-200 hover:bg-black/20"
             onClick={() => {
         
               setShowThreatDetailPopup(false);
               setSelectedThreatForDetail(null);
               // Reset expanded objectives when closing popup
               setExpandedObjectives(new Set());
             }}
           />
           {/* Main popup card with smooth animations and better sizing */}
           <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[85vh] relative z-10 transform transition-all duration-300 ease-out hover:scale-[1.01] border border-gray-100">
                          {/* Enhanced Header with gradient background */}
             <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 border-b border-gray-200/60">
               <div className="flex items-center justify-between">
                 <div className="flex items-center gap-4">
                   <div className="flex items-center gap-3">
                     <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full"></div>
                     <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                       {selectedThreatForDetail.title}
                     </h2>
                      </div>
 
                   </div>
                   <Button
                   variant="ghost"
                   size="sm"
                   onClick={() => {
                     setShowThreatDetailPopup(false);
                     setSelectedThreatForDetail(null);
                     // Reset expanded objectives when closing popup
                     setExpandedObjectives(new Set());
                   }}
                   className="text-gray-500 hover:text-gray-700 hover:bg-white/80 rounded-full p-2 transition-all duration-200 hover:scale-110"
                 >
                   <X className="h-5 w-5" />
                 </Button>
               </div>
             </div>
             {/* Enhanced Content with better spacing and layout */}
             <div className="p-6 overflow-y-auto max-h-[calc(85vh-120px)]">
               <div className="max-w-none">
                 {/* Threat Details */}
                 <div className="space-y-8">
                   {/* Threat Details with improved layout */}
                   <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-6 border border-gray-200/60">
                     <div className="flex items-center gap-3 mb-6">
                       <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                       <h3 className="text-xl font-bold text-gray-900">Threat Details</h3>
                     </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="space-y-4">
                         <div className="flex items-center gap-3">
                           <span className="text-sm font-bold text-blue-600 bg-white px-3 py-1.5 rounded-lg border border-gray-200 min-w-[100px]">Threat ID:</span>
                           <span className="font-mono text-sm font-bold text-gray-900 bg-white px-3 py-1.5 rounded-lg border border-gray-200/60">{selectedThreatForDetail.id}</span>
                         </div>
                         <div className="flex items-center gap-3">
                           <span className="text-sm font-bold text-blue-600 bg-white px-3 py-1.5 rounded-lg border border-gray-200 min-w-[100px]">Name:</span>
                           <span className="text-sm font-bold text-gray-900 bg-white px-3 py-1.5 rounded-lg border border-gray-200/60">{selectedThreatForDetail.title}</span>
                         </div>
                         <div className="flex items-center gap-3">
                           <span className="text-sm font-bold text-blue-600 bg-white px-3 py-1.5 rounded-lg border border-gray-200 min-w-[100px]">Goal:</span>
                           <span className="text-sm font-bold text-gray-900 bg-white px-3 py-1.5 rounded-lg border border-gray-200/60">{selectedThreatForDetail.goal}</span>
                         </div>
                       </div>
                                              <div className="space-y-4">
                         <div className="flex items-center gap-3">
                           <span className="text-sm font-bold text-blue-600 bg-white px-3 py-1.5 rounded-lg border border-gray-200 min-w-[100px]">CVSS:</span>
                           <Badge className="bg-gradient-to-r from-yellow-500 to-orange-600 text-white text-xs px-3 py-1.5 rounded-full shadow-sm">
                             {selectedThreatForDetail.cvss}
                           </Badge>
                         </div>
                         <div className="flex items-center gap-3">
                           <span className="text-sm font-bold text-blue-600 bg-white px-3 py-1.5 rounded-lg border border-gray-200 min-w-[100px]">MITRE ATT&CK:</span>
                           <div className="flex flex-wrap gap-2">
                             {selectedThreatForDetail.mitreAttack?.map((technique: string) => (
                               <span key={technique} className="text-xs font-bold px-3 py-1.5 text-gray-900 bg-white border border-gray-200/60 rounded-lg">
                                 {technique}
                               </span>
              ))}
            </div>
                         </div>
                       </div>
                     </div>
                     
                     {/* Description with better styling */}
                     <div className="mt-6">
                       <span className="text-sm font-bold text-blue-600 block mb-3 bg-white px-3 py-1.5 rounded-lg border border-gray-200 inline-block">Description:</span>
                       <p className="text-sm font-bold text-gray-700 leading-relaxed bg-white p-4 rounded-lg border border-gray-200/60">{selectedThreatForDetail.description}</p>
                     </div>
                     
                     {/* IAM Access with improved formatting */}
                     <div className="mt-6">
                       <span className="text-sm font-bold text-blue-600 block mb-3 bg-white px-3 py-1.5 rounded-lg border border-gray-200 inline-block">IAM Access:</span>
                       <div className="bg-gray-50 p-4 rounded-lg border border-gray-200/60">
                         <pre className="text-xs font-bold font-mono text-gray-700 overflow-x-auto">{JSON.stringify(selectedThreatForDetail.iamAccess, null, 2)}</pre>
                       </div>
                     </div>
                   </div>

                   {/* Control Objectives Section with enhanced design */}
                   <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-gray-200/60">
                     <div className="flex items-center gap-3 mb-6">
                       <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                       <h3 className="text-xl font-bold text-gray-900">Control Objectives</h3>
                     </div>
            <div className="space-y-4">
                       {selectedThreatForDetail.controlObjectives?.map((objective: any) => {
                         const isExpanded = expandedObjectives.has(objective.id);
                         const objectiveControl = mockControls.find(c => c.objective === objective.id);
                         
                         return (
                           <div key={objective.id} className="bg-white rounded-xl border border-gray-200/60 overflow-hidden shadow-sm hover:shadow-md transition-all duration-200">
                             {/* Enhanced Collapsed Header */}
                             <div
                               className="p-5 cursor-pointer hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200"
                               onClick={() => {
                                 const newExpanded = new Set(expandedObjectives);
                                 if (isExpanded) {
                                   newExpanded.delete(objective.id);
                                 } else {
                                   newExpanded.add(objective.id);
                                 }
                                 setExpandedObjectives(newExpanded);
                               }}
                             >
                               <div className="flex items-center justify-between">
                                 <h4 className="text-sm font-bold text-gray-900">{objective.id} {objective.description}</h4>
                                 <ChevronRight
                                   className={`h-5 w-5 text-gray-500 transition-all duration-300 ease-out ${isExpanded ? 'rotate-90' : ''}`}
                                 />
                        </div>
                        </div>

                             {/* Enhanced Expanded Content with smooth animation */}
                             {isExpanded && objectiveControl && (
                               <div className="border-t border-gray-200/60 p-5 bg-gradient-to-r from-gray-50 to-blue-50/30">
                                                                  {/* Metadata Row with better grid layout */}
                                 <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6 text-sm">
                                   <div className="flex flex-col gap-2">
                                     <span className="text-blue-600 text-xs uppercase tracking-wide font-bold">ID</span>
                                     <span className="font-mono font-bold text-gray-900 bg-white px-3 py-1.5 rounded-lg border border-gray-200/60">{objectiveControl.id}</span>
                                   </div>
                                   <div className="flex flex-col gap-2">
                                     <span className="text-blue-600 text-xs uppercase tracking-wide font-bold">Objective</span>
                                     <span className="text-gray-900 font-bold bg-white px-3 py-1.5 rounded-lg border border-gray-200/60">{objectiveControl.objective}</span>
                                   </div>
                                   <div className="flex flex-col gap-2">
                                     <span className="text-blue-600 text-xs uppercase tracking-wide font-bold">Coso</span>
                                     <span className="text-gray-900 font-bold bg-white px-3 py-1.5 rounded-lg border border-gray-200/60">{objectiveControl.coso}</span>
                                   </div>
                                   <div className="flex flex-col gap-2">
                                     <span className="text-blue-600 text-xs uppercase tracking-wide font-bold">NIST CF</span>
                                     <span className="text-gray-900 font-bold bg-white px-3 py-1.5 rounded-lg border border-gray-200/60">{objectiveControl.nist}</span>
                                   </div>
                                                                        <div className="flex flex-col gap-2">
                                       <span className="text-blue-600 text-xs uppercase tracking-wide font-bold">Effort</span>
                                       <span className="text-sm font-bold text-gray-900 bg-white px-3 py-1.5 rounded-lg border border-gray-200/60">{objectiveControl.effort}</span>
                                     </div>
                                   </div>
                                 
                                 {/* Enhanced Action Buttons */}
                                 <div className="flex items-center gap-4 mb-6">
                                   <div className="flex items-center gap-3">
                                     <div className="relative">
                                       <Button
                                         variant="ghost"
                                         size="sm"
                                         className="h-8 px-4 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 border border-blue-200 hover:border-blue-300 transition-all duration-200 rounded-lg"
                                         onClick={() => {
                                           setShowObjectiveThreatsPopover(showObjectiveThreatsPopover === objective.id ? null : objective.id);
                                         }}
                                       >
                                         <Eye className="h-4 w-4 mr-2" />
                                         Threats
                      </Button>

                                       {/* Enhanced Threats Popover */}
                                       {showObjectiveThreatsPopover === objective.id && objectiveControl.threats && objectiveControl.threats.length > 0 && (
                                         <div className="absolute top-full left-0 mt-3 w-auto min-w-fit bg-white border border-gray-200 rounded-xl shadow-xl z-[9998] transform transition-all duration-200">
                                           <div className="p-4 border-b border-gray-200/60 flex items-center justify-between bg-gradient-to-r from-gray-50 to-blue-50">
                                             <h4 className="text-sm font-bold text-gray-900">Related Threats</h4>
                                             <Button
                                               variant="ghost"
                                               size="sm"
                                               className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600 hover:bg-white/80 rounded-full transition-all duration-200"
                                               onClick={(e) => {
                                                 e.stopPropagation();
                                                 setShowObjectiveThreatsPopover(null);
                                               }}
                                             >
                                               <X className="h-4 w-4" />
                                             </Button>
                          </div>
                                           <div className="max-h-48 overflow-y-auto p-2">
                                             {objectiveControl.threats.map((threatId: string, index: number) => {
                                               const threatDetails = mockThreatCatalog.find(t => t.id === threatId);
                                               return (
                                                                                                <div
                                                 key={index}
                                                 className="px-4 py-3 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:text-blue-700 border-b border-gray-100/60 last:border-b-0 cursor-pointer transition-all duration-200 rounded-lg hover:shadow-sm"
                                                   onMouseDown={(e) => {
                                                     e.preventDefault();
                                                     e.stopPropagation();
                                                           if (threatDetails) {
                                                       // Close popover and open new popup layer using OOP stack
                                                       setShowObjectiveThreatsPopover(null);
                                                       openPopup(threatDetails, selectedThreatForDetail.id);
                                                                                              }
                                                   }}
                                                 >
                                                   <div className="flex items-center justify-between">
                                                     <span className="font-mono text-sm text-gray-700">{threatId}</span>
                                                     <ChevronRight className="h-4 w-4 text-gray-400 transition-transform duration-200 group-hover:translate-x-1" />
                          </div>
                          </div>
                                               );
                                             })}
                          </div>
                        </div>
                                       )}
                                     </div>
                                   </div>
                                   <Badge className="bg-gradient-to-r from-red-500 to-pink-600 text-white text-xs px-3 py-1.5 rounded-full shadow-sm font-medium">
                                     {objectiveControl.priority}
                                   </Badge>
                                 </div>
                                 
                                 {/* Enhanced Description Section */}
                                 <div className="mb-6">
                                   <span className="text-sm font-bold text-blue-600 block mb-3 bg-white px-3 py-1.5 rounded-lg border border-gray-200/60 inline-block">Description</span>
                                   <p className="text-sm font-bold text-gray-700 leading-relaxed bg-white p-3 py-1.5 rounded-lg border border-gray-200/60">{objectiveControl.description}</p>
                                 </div>
                                 
                                 {/* Enhanced Testing Section */}
                        <div>
                                   <span className="text-sm font-bold text-blue-600 block mb-3 bg-white px-3 py-1.5 rounded-lg border border-gray-200/60 inline-block">Testing</span>
                                   <p className="text-sm font-bold text-gray-700 leading-relaxed bg-white p-3 py-1.5 rounded-lg border border-gray-200/60">{objectiveControl.testing}</p>
                          </div>
                        </div>
                             )}
                      </div>
                         );
                       })}
            </div>
      </div>
                 </div>
               </div>
             </div>
           </div>
         </div>
       )}

       {/* Render all popup layers using OOP template */}
       {popupStack.getStackSize() > 0 && popupStack.getAllLayers().map((layer) => 
         PopupTemplate.render(
           layer,
           closePopup,
           openPopup,
           expandedObjectives,
           setExpandedObjectives,
           showObjectiveThreatsPopover,
           setShowObjectiveThreatsPopover,
           mockControls,
           mockThreatCatalog,
           closeAllPopovers
         )
       )}
    </div>
  );
};

export default ThreatModelDashboard;