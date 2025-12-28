import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { TestProvider } from "@/hooks/use-test-store";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Test from "@/pages/Test";
import Results from "@/pages/Results";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/test" component={Test} />
      <Route path="/results" component={Results} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <TestProvider>
          <Toaster />
          <Router />
        </TestProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
