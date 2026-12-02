import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AnalysisProvider } from "@/session/AnalysisProvider";
import { AppShell } from "@/parts/frame/AppShell";
import { Landing } from "@/rooms/Landing";
import { Dashboard } from "@/rooms/Dashboard";
import { Investigation } from "@/rooms/Investigation";
import { Report } from "@/rooms/Report";
import "@/styles/tokens.css";
import "@xyflow/react/dist/style.css";

function App() {
  return (
    <AnalysisProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <AppShell>
                <Landing />
              </AppShell>
            }
          />
          <Route
            path="/dashboard"
            element={
              <AppShell>
                <Dashboard />
              </AppShell>
            }
          />
          <Route
            path="/investigate"
            element={
              <AppShell>
                <Investigation />
              </AppShell>
            }
          />
          <Route
            path="/report"
            element={
              <AppShell isPaper>
                <Report />
              </AppShell>
            }
          />
        </Routes>
      </BrowserRouter>
    </AnalysisProvider>
  );
}

export default App;
