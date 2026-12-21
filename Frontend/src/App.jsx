import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Login from "./components/Login";
import Profile from "./components/Profile";
import ProtectedRoute from "./components/ProtectedRoute";
import { useEffect } from "react";
import { setNavigate } from "../api/navigation.js";

function NavigationSetup(){
  const navigate = useNavigate();
  useEffect(() => {
    setNavigate(navigate);
  },);
  return null;
}

const App = () => {
  return (
    <BrowserRouter>
      <NavigationSetup />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />

        <Route element={<ProtectedRoute/>}>
          <Route path="/profile" element={<Profile />} />
        </Route>

      </Routes>
    </BrowserRouter>
  );
};

export default App;
