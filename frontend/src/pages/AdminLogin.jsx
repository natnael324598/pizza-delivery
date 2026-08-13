import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ShieldCheck, Mail, Lock, Eye, EyeOff, Loader2 } from "lucide-react";
import api from "../lib/api.js";

function AdminLogin() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.email.trim() || !form.password) {
      toast.error("Enter both email and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/admin/login", form);
      localStorage.setItem("adminToken", res.data.token);
      toast.success("Welcome back.");
      navigate("/admin");
    } catch (err) {
      const message = err.response?.data?.message || "Login failed. Try again.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1C1410] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-full bg-[#2A211B] border border-[#3D3128] flex items-center justify-center mb-4">
            <ShieldCheck className="w-6 h-6 text-[#E8A857]" strokeWidth={2} />
          </div>
          <h1 className="text-2xl font-black text-[#F4EDE4] tracking-tight">
            Admin console
          </h1>
          <p className="text-[#8a7969] text-sm mt-1">
            Restricted access. Staff credentials only.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-[#241B15] rounded-2xl border border-[#3D3128] p-7 space-y-5"
        >
          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-[#8a7969] mb-1.5 block">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5c5147]" />
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="admin@pizzadelivery.com"
                className="input w-full pl-10 bg-[#1C1410] border-[#3D3128] text-[#F4EDE4] placeholder:text-[#5c5147] focus:border-[#E8A857] focus:outline-none rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-[#8a7969] mb-1.5 block">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5c5147]" />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="input w-full pl-10 pr-10 bg-[#1C1410] border-[#3D3128] text-[#F4EDE4] placeholder:text-[#5c5147] focus:border-[#E8A857] focus:outline-none rounded-lg"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5c5147] hover:text-[#8a7969]"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn w-full bg-[#E8A857] hover:bg-[#d99a47] text-[#1C1410] border-none rounded-lg h-11 font-bold disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Verifying...
              </>
            ) : (
              "Sign in"
            )}
          </button>
        </form>

        <p className="text-center text-xs text-[#5c5147] mt-6">
          This page is not linked from customer sign-up or login.
        </p>
      </div>
    </div>
  );
}

export default AdminLogin;