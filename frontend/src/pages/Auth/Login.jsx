import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Mail, Lock, Eye, EyeOff } from "lucide-react";

import { useForm } from "react-hook-form";

import { z } from "zod";

import { zodResolver } from "@hookform/resolvers/zod";

import toast from "react-hot-toast";

import api from "../../services/api";

import { useAuth } from "../../contexts/AuthContext";

const loginSchema = z.object({
  email: z.string().email("Enter valid email"),

  password: z.string().min(8, "Password is required"),
});

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      const response = await api.post("/auth/login", data);

      const accessToken = response.data.data.accessToken;
      const user = response.data.data.user;

      console.log("========== LOGIN USER ==========");
      console.log(user);
      console.log("ROLE:", user?.role);

      // Save authentication
      login(accessToken, user);

      toast.success("Login Successful");

      // ==========================================
      // ADMIN LOGIN
      // ==========================================

      const userRole = String(user?.role || "").toLowerCase();

      if (userRole === "admin") {
        console.log("✅ Admin detected → Dashboard");

        navigate("/admin", { replace: true });

        return;
      }

      // ==========================================
      // STUDENT LOGIN
      // ==========================================

      try {
        await api.get("/student/profile");

        console.log("✅ Student profile exists");

        navigate("/dashboard", { replace: true });
      } catch (error) {
        // Profile does not exist
        if (error.response?.status === 404) {
          console.log("⚠️ Student profile not found");

          navigate("/profile/setup", { replace: true });
        } else {
          console.error("Profile API failed:", error);

          toast.error(
            error.response?.data?.message ||
              "Unable to verify student profile.",
          );
        }
      }
    } catch (error) {
      console.error("Login failed:", error);

      toast.error(
        error.response?.data?.message ||
          "Login failed. Please check your email and password.",
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-white to-purple-50">
      <div className="grid lg:grid-cols-2 min-h-screen">
        {/* LEFT SIDE */}

        <div className="hidden lg:flex relative overflow-hidden bg-gradient-to-br from-teal-400 via-emerald-900 to-purple-700">
          <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-white/10"></div>

          <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-white/10"></div>

          <div className="relative z-10 flex flex-col justify-center px-16 text-white">
            <h1 className="text-6xl font-black">NEETVault</h1>

            <p className="mt-6 text-2xl font-semibold">Welcome Back 👋</p>

            <p className="mt-6 text-lg leading-9 opacity-90">
              Continue your NEET preparation with AI powered learning, mock
              tests and detailed analytics.
            </p>

            <div className="grid grid-cols-2 gap-5 mt-16">
              <div className="rounded-2xl bg-white/10 backdrop-blur-lg p-6">
                <h2 className="text-4xl font-bold">25K+</h2>
                <p className="mt-2">Questions</p>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-lg p-6">
                <h2 className="text-4xl font-bold">AI</h2>
                <p className="mt-2">Mentor</p>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-lg p-6">
                <h2 className="text-4xl font-bold">700+</h2>
                <p className="mt-2">Video Lectures</p>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-lg p-6">
                <h2 className="text-4xl font-bold">Daily</h2>
                <p className="mt-2">Mock Tests</p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE */}

        <div className="flex items-center justify-center p-8">
          <div className="w-full max-w-xl rounded-3xl bg-white p-10 shadow-2xl">
            <h2 className="text-4xl font-bold text-slate-800">Welcome Back</h2>

            <p className="mt-2 text-slate-500">
              Login to continue your preparation.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
              {/* Email */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>

                <div className="flex items-center rounded-xl border border-slate-300 px-4 transition focus-within:border-blue-600">
                  <Mail size={20} className="text-slate-400" />

                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="w-full bg-transparent p-4 outline-none"
                    {...register("email")}
                  />
                </div>

                {errors.email && (
                  <p className="mt-2 text-sm text-red-500">
                    {errors.email.message}
                  </p>
                )}
              </div>
              {/* Password */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Password
                </label>

                <div className="flex items-center rounded-xl border border-slate-300 px-4 transition focus-within:border-blue-600">
                  <Lock size={20} className="text-slate-400" />

                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    className="w-full bg-transparent p-4 outline-none"
                    {...register("password")}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>

                {errors.password && (
                  <p className="mt-2 text-sm text-red-500">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm text-slate-600">
                  <input type="checkbox" className="accent-blue-600" />
                  Remember Me
                </label>

                <Link
                  to="/forgot-password"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-emerald-500 py-4 text-lg font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                {loading ? "Logging In..." : "Login"}
              </button>

              <div className="my-8 flex items-center">
                <div className="h-px flex-1 bg-slate-200"></div>

                <span className="px-4 text-sm text-slate-500">OR</span>

                <div className="h-px flex-1 bg-slate-200"></div>
              </div>
              <p className="text-center text-slate-600">
                Don't have an account?
                <Link
                  to="/register"
                  className="ml-2 font-semibold text-blue-600 hover:underline"
                >
                  Create Account
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
