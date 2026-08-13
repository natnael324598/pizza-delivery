import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Pizza, Mail, Lock, User, Eye, EyeOff, Loader2 } from "lucide-react";
import api from "../lib/api.js";

function Signup() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.password) {
      toast.error("Fill in every field to keep cooking.");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Password needs at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/signup", form);
      toast.success(res.data.message || "Check your inbox to verify your email.");
      setForm({ name: "", email: "", password: "" });
    } catch (err) {
      const message = err.response?.data?.message || "Signup failed. Try again.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF8EF] flex items-center justify-center px-4 py-12">
      {/* Crust-edge card */}
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-full bg-[#C1440E] flex items-center justify-center shadow-[0_4px_0_0_#8f3009] mb-4">
            <Pizza className="w-8 h-8 text-[#FFF8EF]" strokeWidth={2} />
          </div>
          <h1 className="text-3xl font-black text-[#3A2317] tracking-tight">
            Get your dough in
          </h1>
          <p className="text-[#8a7361] text-sm mt-1">
            One account, every pizza you'll ever build.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl shadow-[0_8px_0_0_#EADFCF] border border-[#EFE6D8] p-8 space-y-5"
        >
          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-[#8a7361] mb-1.5 block">
              Name
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#c2b09c]" />
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Natnael Rebuma"
                className="input w-full pl-10 bg-[#FDF9F2] border-[#EFE6D8] focus:border-[#C1440E] focus:outline-none rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-[#8a7361] mb-1.5 block">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#c2b09c]" />
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="input w-full pl-10 bg-[#FDF9F2] border-[#EFE6D8] focus:border-[#C1440E] focus:outline-none rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-[#8a7361] mb-1.5 block">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#c2b09c]" />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="At least 6 characters"
                className="input w-full pl-10 pr-10 bg-[#FDF9F2] border-[#EFE6D8] focus:border-[#C1440E] focus:outline-none rounded-xl"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#c2b09c] hover:text-[#8a7361]"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn w-full bg-[#C1440E] hover:bg-[#a8390c] text-white border-none rounded-xl h-12 text-base font-bold shadow-[0_4px_0_0_#8f3009] active:shadow-none active:translate-y-1 transition-all disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Firing up the oven...
              </>
            ) : (
              "Create account"
            )}
          </button>
        </form>

        <p className="text-center text-sm text-[#8a7361] mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-[#C1440E] font-bold hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Signup;