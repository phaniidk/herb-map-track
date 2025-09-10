import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { CollectorDashboard } from "./pages/CollectorDashboard";
import { ConsumerPortal } from "./pages/ConsumerPortal";
import { ProcessorDashboard } from "./pages/ProcessorDashboard";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <div className="flex min-h-screen bg-gradient-earth">
          <Navigation />
          <main className="flex-1 md:ml-0">
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/collector" element={<CollectorDashboard />} />
              <Route path="/consumer" element={<ConsumerPortal />} />
              <Route path="/processor" element={<ProcessorDashboard />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
