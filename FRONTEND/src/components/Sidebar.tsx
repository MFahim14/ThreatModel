import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Shield, 
  Cloud, 
  Database, 
  Server, 
  Globe, 
  Users, 
  Settings, 
  ChevronDown,
  ChevronRight,
  CheckCircle,
  ExternalLink,
  BookOpen,
  BarChart3,
  Target,
  AlertTriangle,
  Lock,
  Key,
  FileText,
  Activity,
  Zap,
  TrendingUp,
  Clock,
  Star,
  Search,
  Filter,
  Download,
  Share2,
  Info,
  HelpCircle,
  Mail,
  Github,
  Twitter,
  Linkedin
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

const Sidebar = ({ isOpen, onToggle }: SidebarProps) => {
  const location = useLocation();
  const [expandedProviders, setExpandedProviders] = useState<Set<string>>(new Set(['aws']));

  const providers = [
    {
      id: 'aws',
      name: 'AWS',
      icon: <Cloud className="h-5 w-5" />,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      services: [
        { id: 's3', name: 'Amazon S3', icon: <Database className="h-4 w-4" />, active: true },
        { id: 'ec2', name: 'EC2', icon: <Server className="h-4 w-4" />, active: false },
        { id: 'lambda', name: 'Lambda', icon: <Zap className="h-4 w-4" />, active: false },
        { id: 'rds', name: 'RDS', icon: <Database className="h-4 w-4" />, active: false },
        { id: 'iam', name: 'IAM', icon: <Key className="h-4 w-4" />, active: false }
      ]
    },
    {
      id: 'azure',
      name: 'Microsoft Azure',
      icon: <Cloud className="h-5 w-5" />,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      services: [
        { id: 'storage', name: 'Azure Storage', icon: <Database className="h-4 w-4" />, active: true },
        { id: 'compute', name: 'Virtual Machines', icon: <Server className="h-4 w-4" />, active: false },
        { id: 'functions', name: 'Functions', icon: <Zap className="h-4 w-4" />, active: false },
        { id: 'sql', name: 'SQL Database', icon: <Database className="h-4 w-4" />, active: false },
        { id: 'ad', name: 'Active Directory', icon: <Users className="h-4 w-4" />, active: false }
      ]
    },
    {
      id: 'gcp',
      name: 'Google Cloud',
      icon: <Cloud className="h-5 w-5" />,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      services: [
        { id: 'bigquery', name: 'BigQuery', icon: <Database className="h-4 w-4" />, active: true },
        { id: 'compute', name: 'Compute Engine', icon: <Server className="h-4 w-4" />, active: false },
        { id: 'functions', name: 'Cloud Functions', icon: <Zap className="h-4 w-4" />, active: false },
        { id: 'sql', name: 'Cloud SQL', icon: <Database className="h-4 w-4" />, active: false },
        { id: 'iam', name: 'IAM', icon: <Key className="h-4 w-4" />, active: false }
      ]
    }
  ];

  const toggleProvider = (providerId: string) => {
    const newExpanded = new Set(expandedProviders);
    if (newExpanded.has(providerId)) {
      newExpanded.delete(providerId);
    } else {
      newExpanded.add(providerId);
    }
    setExpandedProviders(newExpanded);
  };

  const navigationItems = [
    {
      title: "Dashboard",
      icon: <BarChart3 className="h-4 w-4" />,
      href: "/dashboard",
      badge: null
    },
    {
      title: "Threat Models",
      icon: <Target className="h-4 w-4" />,
      href: "/threat-models",
      badge: null
    },
    {
      title: "Security Controls",
      icon: <Shield className="h-4 w-4" />,
      href: "/controls",
      badge: null
    },
    {
      title: "Threat Catalog",
      icon: <AlertTriangle className="h-4 w-4" />,
      href: "/threats",
      badge: null
    },
    {
      title: "Compliance",
      icon: <Lock className="h-4 w-4" />,
      href: "/compliance",
      badge: null
    },
    {
      title: "Reports",
      icon: <FileText className="h-4 w-4" />,
      href: "/reports",
      badge: null
    },
    {
      title: "Analytics",
      icon: <TrendingUp className="h-4 w-4" />,
      href: "/analytics",
      badge: null
    }
  ];

  const toolsItems = [
    {
      title: "IAM Analyzer",
      icon: <Users className="h-4 w-4" />,
      href: "/tools/iam-analyzer",
      badge: "New"
    },
    {
      title: "Risk Assessment",
      icon: <Activity className="h-4 w-4" />,
      href: "/tools/risk-assessment",
      badge: null
    },
    {
      title: "Compliance Checker",
      icon: <CheckCircle className="h-4 w-4" />,
      href: "/tools/compliance",
      badge: null
    }
  ];

  const resourcesItems = [
    {
      title: "Documentation",
      icon: <BookOpen className="h-4 w-4" />,
      href: "/docs",
      badge: null
    },
    {
      title: "API Reference",
      icon: <ExternalLink className="h-4 w-4" />,
      href: "/api",
      badge: null
    },
    {
      title: "Help Center",
      icon: <HelpCircle className="h-4 w-4" />,
      href: "/help",
      badge: null
    }
  ];

  return (
    <div className={`fixed inset-y-0 left-0 z-50 w-80 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Shield className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">ControlCatalog</h1>
            <p className="text-xs text-gray-500">Open Source</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggle}
          className="text-gray-500 hover:text-gray-700"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-6">
          {/* Cloud Providers */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Cloud Providers
            </h3>
            <div className="space-y-2">
              {providers.map((provider) => (
                <div key={provider.id} className="space-y-1">
                  <button
                    onClick={() => toggleProvider(provider.id)}
                    className="flex items-center justify-between w-full p-2 text-sm font-medium text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-1 rounded ${provider.bgColor}`}>
                        <div className={provider.color}>{provider.icon}</div>
                      </div>
                      <span>{provider.name}</span>
                    </div>
                    {expandedProviders.has(provider.id) ? (
                      <ChevronDown className="h-4 w-4 text-gray-400" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    )}
                  </button>
                  
                  {expandedProviders.has(provider.id) && (
                    <div className="ml-8 space-y-1">
                      {provider.services.map((service) => (
                        <Link
                          key={service.id}
                          to={`/dashboard?provider=${provider.id}&service=${service.id}`}
                          className={`flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors ${
                            service.active 
                              ? 'bg-blue-50 text-blue-700 border border-blue-200' 
                              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                          }`}
                        >
                          {service.icon}
                          <span>{service.name}</span>
                          {service.active && (
                            <CheckCircle className="h-3 w-3 text-blue-600 ml-auto" />
                          )}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Navigation */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Navigation
            </h3>
            <nav className="space-y-1">
              {navigationItems.map((item) => (
                <Link
                  key={item.title}
                  to={item.href}
                  className={`flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    location.pathname === item.href
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {item.icon}
                    <span>{item.title}</span>
                  </div>
                  {item.badge && (
                    <Badge variant="secondary" className="text-xs">
                      {item.badge}
                    </Badge>
                  )}
                </Link>
              ))}
            </nav>
          </div>

          <Separator />

          {/* Tools */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Tools
            </h3>
            <nav className="space-y-1">
              {toolsItems.map((item) => (
                <Link
                  key={item.title}
                  to={item.href}
                  className="flex items-center justify-between px-3 py-2 text-sm font-medium text-gray-600 rounded-md hover:text-gray-900 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {item.icon}
                    <span>{item.title}</span>
                  </div>
                  {item.badge && (
                    <Badge variant="secondary" className="text-xs">
                      {item.badge}
                    </Badge>
                  )}
                </Link>
              ))}
            </nav>
          </div>

          <Separator />

          {/* Resources */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Resources
            </h3>
            <nav className="space-y-1">
              {resourcesItems.map((item) => (
                <Link
                  key={item.title}
                  to={item.href}
                  className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-600 rounded-md hover:text-gray-900 hover:bg-gray-50 transition-colors"
                >
                  {item.icon}
                  <span>{item.title}</span>
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>© 2025 ControlCatalog</span>
            <div className="flex items-center gap-2">
              <Link to="/privacy" className="hover:text-gray-700">Privacy</Link>
              <span>•</span>
              <Link to="/terms" className="hover:text-gray-700">Terms</Link>
            </div>
          </div>
          
          <div className="flex items-center justify-center gap-3">
            <Link
              to="https://github.com/controlcatalog"
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <Github className="h-4 w-4" />
            </Link>
            <Link
              to="https://twitter.com/controlcatalog"
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <Twitter className="h-4 w-4" />
            </Link>
            <Link
              to="https://linkedin.com/company/controlcatalog"
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <Linkedin className="h-4 w-4" />
            </Link>
            <Link
              to="mailto:contact@controlcatalog.com"
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <Mail className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
