import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import PublicRoute from "./components/PublicRoute.jsx";
import Authentication from "./pages/Authentication.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import VideoMeet from "./pages/VideoMeet.jsx";
import History from "./pages/History.jsx";
import AdaptiveLayout from "./components/layout/AdaptiveLayout.jsx";
import About from "./pages/About.jsx";
import Profile from "./pages/Profile.jsx";
import Settings from "./pages/Settings.jsx";
import Schedule from "./pages/Schedule.jsx";
import NotFound from "./pages/NotFound.jsx";
import Unauthorized from "./pages/Unauthorized.jsx";
import { BackendProvider } from "./contexts/BackendProvider.jsx";
import BackendGate from "./components/common/BackendGate.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <BackendProvider>
        <BackendGate>
          <AuthProvider>
            <Routes>
              <Route element={<PublicRoute />}>
                <Route path="/auth" element={<Authentication />} />
                <Route path="/" element={<LandingPage />} />
              </Route>
              <Route path="/room/:code" element={<VideoMeet />} />
              <Route path="/lobby/:code" element={<VideoMeet />} />
              <Route element={<AdaptiveLayout />}>
                <Route path="/about" element={<About />} />
                <Route path="/401" element={<Unauthorized />} />
                <Route element={<ProtectedRoute />}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/history" element={<History />} />
                  <Route path="/schedule" element={<Schedule />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/settings" element={<Settings />} />
                </Route>
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </AuthProvider>
        </BackendGate>
      </BackendProvider>
    </BrowserRouter>
  );
}
