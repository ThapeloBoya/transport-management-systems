import React from "react";
import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./components/Dashboard"; // Superadmin
import Admin1 from "./pages/Admin1";
import Admin2 from "./pages/Admin2";
import Driver from "./pages/Driver";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider, useAuth } from "./contexts/AuthContext";

function AppRoutes() {
  const { user } = useAuth(); // Now we can access user anywhere

  return (
    <Routes>
      <Route path="/" element={<Login />} />

      {/* Super Admin */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={["superadmin"]}>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* Admin1 */}
      <Route
        path="/admin1"
        element={
          <ProtectedRoute allowedRoles={["admin1", "superadmin"]}>
            <Admin1 />
          </ProtectedRoute>
        }
      />

      {/* Admin2 */}
      <Route
        path="/admin2"
        element={
          <ProtectedRoute allowedRoles={["admin2", "superadmin"]}>
            <Admin2 />
          </ProtectedRoute>
        }
      />

      {/* Driver */}
      <Route
        path="/driver"
        element={
          <ProtectedRoute allowedRoles={["driver"]}>
            {/* Pass email from context */}
            <Driver driverEmail={user?.email} />
          </ProtectedRoute>
        }
      />

      {/* Not Found */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
