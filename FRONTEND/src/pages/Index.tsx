import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Shield, Cloud, ArrowRight, Search, Filter, BarChart3, Target, Database, Lock, AlertTriangle, CheckCircle } from "lucide-react";
import { getProviders, getProvider } from "@/services/threatDataService";

const Index = () => {
  const [selectedProvider, setSelectedProvider] = useState<string>("");
  const [selectedService, setSelectedService] = useState<string>("");
  const navigate = useNavigate();

  const providers = getProviders();
  const selectedProviderData = selectedProvider ? getProvider(selectedProvider) : null;

  const handleLaunchDashboard = () => {
    if (selectedProvider && selectedService) {
      navigate(`/dashboard?provider=${selectedProvider}&service=${selectedService}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center max-w-4xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <CheckCircle className="h-4 w-4" />
            Open Source Threat Intelligence Platform
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
            Comprehensive Cloud Security
            <span className="text-blue-600 block">Threat Modeling</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 leading-relaxed max-w-3xl mx-auto">
            Analyze and manage security threats across your cloud infrastructure with detailed threat models, 
            MITRE ATT&CK mapping, and prioritized security controls.
          </p>
        </div>

        {/* Provider Selection */}
        <Card className="max-w-2xl mx-auto mb-12">
          <CardHeader className="text-center pb-6">
            <CardTitle className="text-2xl font-semibold text-gray-900">Select Your Cloud Environment</CardTitle>
            <CardDescription className="text-gray-600 text-lg">
              Choose your cloud provider and service to begin comprehensive threat analysis
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Cloud Provider</label>
                <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                  <SelectTrigger className="h-12 border-gray-300">
                    <SelectValue placeholder="Select Cloud Provider" />
                  </SelectTrigger>
                  <SelectContent>
                    {providers.map((provider) => (
                      <SelectItem key={provider.id} value={provider.id}>
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{provider.icon}</span>
                          <span className="font-medium">{provider.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Service</label>
                <Select 
                  value={selectedService} 
                  onValueChange={setSelectedService}
                  disabled={!selectedProvider}
                >
                  <SelectTrigger className="h-12 border-gray-300">
                    <SelectValue placeholder="Select Service" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedProviderData?.services.map((service) => (
                      <SelectItem key={service.id} value={service.id}>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{service.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button 
              onClick={handleLaunchDashboard}
              disabled={!selectedProvider || !selectedService}
              className="w-full h-12 text-lg font-medium bg-blue-600 hover:bg-blue-700"
              size="lg"
            >
              Launch Threat Analysis Dashboard
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </CardContent>
        </Card>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <Card className="border-gray-200 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-4">
              <div className="p-3 bg-blue-100 rounded-lg w-fit">
                <Target className="h-6 w-6 text-blue-600" />
              </div>
              <CardTitle className="text-lg font-semibold text-gray-900">Threat Modeling</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 text-sm leading-relaxed">
                Comprehensive threat analysis with MITRE ATT&CK mapping, CVSS scoring, and detailed attack vectors.
              </p>
            </CardContent>
          </Card>

          <Card className="border-gray-200 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-4">
              <div className="p-3 bg-green-100 rounded-lg w-fit">
                <Shield className="h-6 w-6 text-green-600" />
              </div>
              <CardTitle className="text-lg font-semibold text-gray-900">Security Controls</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 text-sm leading-relaxed">
                Prioritized security controls with implementation guidance, testing procedures, and compliance mapping.
              </p>
            </CardContent>
          </Card>

          <Card className="border-gray-200 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-4">
              <div className="p-3 bg-purple-100 rounded-lg w-fit">
                <BarChart3 className="h-6 w-6 text-purple-600" />
              </div>
              <CardTitle className="text-lg font-semibold text-gray-900">Risk Assessment</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 text-sm leading-relaxed">
                Data-driven risk assessment with threat likelihood, impact analysis, and remediation prioritization.
              </p>
            </CardContent>
          </Card>

          <Card className="border-gray-200 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-4">
              <div className="p-3 bg-orange-100 rounded-lg w-fit">
                <Database className="h-6 w-6 text-orange-600" />
              </div>
              <CardTitle className="text-lg font-semibold text-gray-900">Cloud Security</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 text-sm leading-relaxed">
                AWS S3, Azure Storage, and GCP BigQuery threat models with detailed security controls and best practices.
              </p>
            </CardContent>
          </Card>

          <Card className="border-gray-200 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-4">
              <div className="p-3 bg-red-100 rounded-lg w-fit">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <CardTitle className="text-lg font-semibold text-gray-900">Threat Intelligence</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 text-sm leading-relaxed">
                Real-time threat intelligence feeds, vulnerability tracking, and emerging threat detection capabilities.
              </p>
            </CardContent>
          </Card>

          <Card className="border-gray-200 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-4">
              <div className="p-3 bg-indigo-100 rounded-lg w-fit">
                <Lock className="h-6 w-6 text-indigo-600" />
              </div>
              <CardTitle className="text-lg font-semibold text-gray-900">Compliance</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 text-sm leading-relaxed">
                SOC 2, ISO 27001, NIST, and industry-specific compliance frameworks with automated assessment tools.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Stats Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-8 mb-12">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Platform Statistics</h2>
            <p className="text-gray-600">Comprehensive threat intelligence across major cloud providers</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">3</div>
              <div className="text-sm text-gray-600">Cloud Providers</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">500+</div>
              <div className="text-sm text-gray-600">Security Controls</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">100+</div>
              <div className="text-sm text-gray-600">Threat Models</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600 mb-2">24/7</div>
              <div className="text-sm text-gray-600">Monitoring</div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <Card className="max-w-2xl mx-auto bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Ready to Secure Your Cloud Infrastructure?</h3>
              <p className="text-gray-600 mb-6">
                Start your comprehensive threat analysis today and get detailed insights into your cloud security posture.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                  Get Started Now
                </Button>
                <Button variant="outline" size="lg">
                  View Documentation
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Index;