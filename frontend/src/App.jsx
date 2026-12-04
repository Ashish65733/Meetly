import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import PublicRoute from "./components/PublicRoute.jsx";
import Authentication from "./pages/Authentication.jsx";
import LandingPage from "./pages/LandingPage.jsx";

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
