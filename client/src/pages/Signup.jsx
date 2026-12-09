
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  Briefcase,
} from "lucide-react";
import { GoogleLogin } from "@react-oauth/google";

import { useAppContext } from "../context/AppContext";
import toast from "react-hot-toast";

const Signup = () => {
  const navigate = useNavigate();
  const { api, saveToken, setUser } = useAppContext();

  const [role, setRole] = useState("seeker");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // EMAIL/PASSWORD SIGNUP
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !email || !password) {
      return toast.error("All fields are required");
    }

    try {
      setLoading(true);

      const res = await api.post("/auth/register", {
        name,
        email,
        password,
        role,
      });

      saveToken(res.data.token);
      setUser(res.data.user);

      toast.success("Account created successfully!");
      navigate("/");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Signup failed"
      );
    } finally {
      setLoading(false);
    }
  };

  // GOOGLE SIGNUP
  const handleGoogleSuccess = async (credentialResponse) => {
    if (!credentialResponse.credential) {
      return toast.error("Google authentication failed");
    }

    try {
      setLoading(true);

      const res = await api.post("/auth/google", {
        credential: credentialResponse.credential,
        role,
      });

      saveToken(res.data.token);
      setUser(res.data.user);

      toast.success("Google authentication successful!");
      navigate("/");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Google signup failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-indigo-100 via-white to-purple-100 px-4 py-10">
      <div className="w-full max-w-md bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-white/40 p-6 sm:p-8 md:p-10">

        {/* HEADER */}
        <div className="text-center mb-6 sm:mb-8">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 leading-tight">
            Create Account ✨
          </h2>

          <p className="text-gray-600 mt-2 text-sm sm:text-base">
            Join JobSeeker and unlock new opportunities
          </p>
        </div>

        {/* EMAIL/PASSWORD FORM */}
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">

          {/* NAME */}
          <div className="relative">
            <User
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />

            <input
              type="text"
              placeholder="Full name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-white/70 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition text-sm sm:text-base"
              required
            />
          </div>

          {/* EMAIL */}
          <div className="relative">
            <Mail
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />

            <input
              type="email"
              placeholder="Email address"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-white/70 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition text-sm sm:text-base"
              required
            />
          </div>

          {/* PASSWORD */}
          <div className="relative">
            <Lock
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />

            <input
              type="password"
              placeholder="Create password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-white/70 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition text-sm sm:text-base"
              required
            />
          </div>

          {/* ROLE */}
          <div className="relative">
            <Briefcase
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />

            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-white/70 focus:ring-2 focus:ring-indigo-500 cursor-pointer text-sm sm:text-base"
            >
              <option value="seeker">Job Seeker</option>
              <option value="employer">Employer</option>
            </select>
          </div>

          {/* CREATE ACCOUNT BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition disabled:opacity-70 text-sm sm:text-base"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        {/* DIVIDER */}
        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 border-t border-gray-300"></div>
          <span className="text-sm text-gray-500">OR</span>
          <div className="flex-1 border-t border-gray-300"></div>
        </div>

        {/* GOOGLE SIGNUP */}
        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => toast.error("Google signup failed")}
            theme="outline"
            size="large"
            text="signup_with"
            shape="rectangular"
          />
        </div>

        {/* FOOTER */}
        <p className="text-center mt-6 text-gray-700 text-sm sm:text-base leading-relaxed">
          Already have an account?{" "}
          <span
            onClick={() => navigate("/login")}
            className="text-indigo-600 font-semibold hover:underline cursor-pointer"
          >
            Login
          </span>
        </p>
      </div>
    </div>
  );
};

export default Signup;
