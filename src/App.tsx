import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { RitoProvider } from "@/contexts/RitoContext";
import AppLayout from "@/components/layout/AppLayout";
import DirectorRoute from "@/components/layout/DirectorRoute";
import Home from "@/pages/Home";
import Auth from "@/pages/Auth";
import Onboarding from "@/pages/Onboarding";
import MeuDia from "@/pages/MeuDia";
import Tarefas from "@/pages/Tarefas";
import Dashboards from "@/pages/Dashboards";
import Ritmo from "@/pages/Ritmo";
import NR1 from "@/pages/NR1";
import Configuracoes from "@/pages/Configuracoes";
import Obras from "@/pages/Obras";
import Financeiro from "@/pages/Financeiro";
import Timesheet from "@/pages/Timesheet";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <RitoProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route element={<AppLayout />}>
              <Route path="/meu-dia" element={<MeuDia />} />
              <Route path="/tarefas" element={<Tarefas />} />
              <Route path="/dashboards" element={<Dashboards />} />
              <Route path="/ritmo" element={<Ritmo />} />
              <Route path="/nr1" element={<DirectorRoute><NR1 /></DirectorRoute>} />
              <Route path="/obras" element={<Obras />} />
              <Route path="/financeiro" element={<DirectorRoute><Financeiro /></DirectorRoute>} />
              <Route path="/timesheet" element={<DirectorRoute><Timesheet /></DirectorRoute>} />
              <Route path="/configuracoes" element={<Configuracoes />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
      </RitoProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
