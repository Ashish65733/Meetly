import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import PublicRoute from "./components/PublicRoute.jsx";
import Authentication from "./pages/Authentication.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import VideoMeet from "./pages/VideoMeet.jsx";
import AppLayout from "./components/layout/AppLayout.jsx";
import ComingSoon from "./pages/ComingSoon.jsx";
import History from "./pages/History.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path="/auth" element={<Authentication />} />
            <Route path="/" element={<LandingPage />} />
          </Route>
          <Route path="/room/:code" element={<VideoMeet />} />
          <Route path="/lobby/:code" element={<VideoMeet />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route
                path="/history"
                element={<History/>}
              />
              <Route
                path="/recordings"
                element={<ComingSoon title="Recordings" />}
              />
              <Route
                path="/contacts"
                element={<ComingSoon title="Contacts" />}
              />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
