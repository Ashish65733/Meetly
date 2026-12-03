import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import Authentication from "./pages/Authentication";
import LandingPage from "./pages/Landingpage";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path="/auth" element={<Authentication />} />
            <Route path="/" element={<LandingPage />} />
          </Route>
          <Route element={<ProtectedRoute />}></Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
