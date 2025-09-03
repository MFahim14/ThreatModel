import { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import ThreatModelDashboard from "./components/ThreatModelDashboard";
import NotFound from "./pages/NotFound";
import Sidebar from "./components/Sidebar";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const queryClient = new QueryClient();

const App = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <div className="min-h-screen bg-slate-50">
            {/* Sidebar */}
            <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
            
            {/* Main Content */}
            <div className={`transition-all duration-300 ${sidebarOpen ? 'ml-80' : 'ml-0'}`}>
              {/* Mobile Header */}
              <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                    </div>
                    <div>
                      <h1 className="text-lg font-semibold text-gray-900">ControlCatalog</h1>
                      <p className="text-xs text-gray-500">Cloud Security Threat Intelligence</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                  </Button>
                </div>
              </div>

              {/* Routes */}
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/dashboard" element={<ThreatModelDashboard />} />
                <Route path="/threat-models" element={<div className="p-8 text-center text-gray-500">Threat Models Page</div>} />
                <Route path="/controls" element={<div className="p-8 text-center text-gray-500">Security Controls Page</div>} />
                <Route path="/threats" element={<div className="p-8 text-center text-gray-500">Threat Catalog Page</div>} />
                <Route path="/compliance" element={<div className="p-8 text-center text-gray-500">Compliance Page</div>} />
                <Route path="/reports" element={<div className="p-8 text-center text-gray-500">Reports Page</div>} />
                <Route path="/analytics" element={<div className="p-8 text-center text-gray-500">Analytics Page</div>} />
                <Route path="/tools/*" element={<div className="p-8 text-center text-gray-500">Tools Page</div>} />
                <Route path="/docs" element={<div className="p-8 text-center text-gray-500">Documentation Page</div>} />
                <Route path="/api" element={<div className="p-8 text-center text-gray-500">API Reference Page</div>} />
                <Route path="/help" element={<div className="p-8 text-center text-gray-500">Help Center Page</div>} />
                <Route path="/privacy" element={<div className="p-8 text-center text-gray-500">Privacy Policy</div>} />
                <Route path="/terms" element={<div className="p-8 text-center text-gray-500">Terms of Service</div>} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </div>
          </div>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
