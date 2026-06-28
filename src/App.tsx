import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import HomePage from "@/pages/HomePage";
import AssetLibraryPage from "@/pages/AssetLibraryPage";
import CanvasRoutePage from "@/pages/CanvasPage";
import SandboxPage from "@/pages/SandboxPage";
import PTCenterPage from "@/pages/PTCenterPage";
import AcademyPage from "@/pages/AcademyPage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/workspace" replace />} />
          <Route path="/workspace" element={<HomePage />} />
          <Route path="/assets" element={<AssetLibraryPage />} />
          <Route path="/canvas" element={<CanvasRoutePage />} />
          <Route path="/canvas/:projectId" element={<CanvasRoutePage />} />
          <Route path="/sandbox" element={<SandboxPage />} />
          <Route path="/sandbox/:runId" element={<SandboxPage />} />
          <Route path="/pt" element={<PTCenterPage />} />
          <Route path="/academy" element={<AcademyPage />} />
        </Route>
      </Routes>
    </Router>
  );
}
