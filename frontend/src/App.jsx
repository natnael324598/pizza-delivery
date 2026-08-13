import { Route, Routes } from "react-router-dom";
import Signup from "./pages/Signup.jsx";
import Verify from "./pages/Verify";
import Login from "./pages/Login";
import Order from "./pages/Order.jsx";
import AdminLogin from "./pages/AdminLogin.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";


function App() {
  return (
    <Routes>
      <Route path="/" element={<Order />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/verify" element={<Verify />} />
      <Route path="/login" element={<Login />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminDashboard />} />
      
    </Routes>
  );
}

export default App;