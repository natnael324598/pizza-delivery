import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Loader2, Check } from "lucide-react";
import api from "../lib/api.js";

function Verify() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const verifyEmail = async () => {
      if (!token) {
        toast.error("Invalid verification link.");
        return;
      }

      try {
        const res = await api.get(`/verify?token=${token}`);
        
        // Store JWT token in localStorage
        localStorage.setItem("token", res.data.token);
        
        setVerified(true);
        toast.success("Email verified! Welcome aboard! 🍕");
        
        // Redirect after 2 seconds so toast shows
        setTimeout(() => {
          navigate("/"); // or "/dashboard" or "/orders" once you create it
        }, 2000);
      } catch (err) {
        const message = err.response?.data?.message || "Verification failed.";
        toast.error(message);
        setTimeout(() => {
          navigate("/signup");
        }, 1500);
      }
    };

    verifyEmail();
  }, [token, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFF8EF]">
      <div className="text-center">
        {verified ? (
          <>
            <div className="w-16 h-16 rounded-full bg-[#C1440E] flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-[#FFF8EF]" strokeWidth={3} />
            </div>
            <p className="text-[#3A2317] text-lg font-bold">Email Verified!</p>
            <p className="text-[#8a7361] text-sm mt-2">Redirecting you...</p>
          </>
        ) : (
          <>
            <Loader2 className="w-12 h-12 animate-spin text-[#C1440E] mx-auto mb-4" />
            <p className="text-[#8a7361] text-lg">Verifying your email...</p>
          </>
        )}
      </div>
    </div>
  );
}

export default Verify;