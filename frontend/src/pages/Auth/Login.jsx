import { useState, useEffect } from "react";

import { Link, useNavigate, useLocation } from "react-router-dom";

import { Mail, Lock, Eye, EyeOff } from "lucide-react";

import { useForm } from "react-hook-form";

import { z } from "zod";

import { zodResolver } from "@hookform/resolvers/zod";

import toast from "react-hot-toast";

import api from "../../services/api";

import { useAuth } from "../../contexts/AuthContext";

// ======================================================
// LOGIN VALIDATION
// ======================================================

const loginSchema = z.object({
  email: z.string().email("Enter valid email"),
  password: z.string().min(8, "Password is required"),
});

// ======================================================
// LOGIN COMPONENT
// ======================================================

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    console.log("====================================");
    console.log("LOGIN PAGE LOADED");
    console.log("location.pathname:", location.pathname);
    console.log("location.state:", location.state);
    console.log("location.state?.intendedDestination:", location.state?.intendedDestination);
    console.log("location.state?.from:", location.state?.from);
    console.log("====================================");
  }, [location]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  // ======================================================
  // LOGIN SUBMIT
  // ======================================================

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      // ==================================================
      // LOGIN API
      // ==================================================

      const response = await api.post("/auth/login", data);

      const accessToken = response?.data?.data?.accessToken;

      const user = response?.data?.data?.user;

      // ==================================================
      // SAFETY CHECK
      // ==================================================

      if (!accessToken || !user) {
        throw new Error("Invalid login response from server.");
      }

      // ==================================================
      // DEBUG
      // ==================================================

      console.log("====================================");
      console.log("LOGIN SUCCESS");
      console.log("====================================");

      console.log("User:", user);

      console.log("Role:", user?.role);

      console.log("Access Token:", accessToken ? "Received" : "Missing");

      // ==================================================
      // SAVE AUTHENTICATION
      // ==================================================

      login(accessToken, user);

      toast.success("Login Successful");

      // ==================================================
      // USER ROLE
      // ==================================================

      const userRole = String(user?.role || "").toLowerCase();

      // ==================================================
      // ADMIN LOGIN
      // ==================================================

      if (userRole === "admin") {
        console.log("✅ Admin detected → /admin");

        navigate("/admin", {
          replace: true,
        });

        return;
      }

      // ==================================================
      // STUDENT LOGIN & REDIRECT DECISION
      // ==================================================

      const intendedDestination =
        location.state?.intendedDestination ||
        (typeof location.state?.from === "string"
          ? location.state.from
          : location.state?.from?.pathname);

      const destination =
        typeof intendedDestination === "string" &&
        intendedDestination.startsWith("/") &&
        !intendedDestination.startsWith("//") &&
        intendedDestination !== "/login"
          ? intendedDestination
          : "/dashboard";

      console.log("✅ Student detected → Navigating to destination:", destination);

      navigate(destination, {
        replace: true,
      });

      return;
    } catch (error) {
      // ==================================================
      // LOGIN ERROR
      // ==================================================

      console.error("====================================");

      console.error("LOGIN FAILED");

      console.error(error);

      console.error("====================================");

      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Login failed. Please check your email and password.",
      );
    } finally {
      setLoading(false);
    }
  };

  // ======================================================
  // UI
  // ======================================================

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-white to-purple-50">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* ==================================================
            LEFT SIDE
        ================================================== */}

        <div className="relative hidden overflow-hidden bg-gradient-to-br from-teal-400 via-emerald-900 to-purple-700 lg:flex">
          {/* Decorative circles */}

          <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-white/10" />

          <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-white/10" />

          {/* Content */}

          <div className="relative z-10 flex flex-col justify-center px-16 text-white">
            <h1 className="text-6xl font-black">NEETVault</h1>

            <p className="mt-6 text-2xl font-semibold">Welcome Back 👋</p>

            <p className="mt-6 text-lg leading-9 opacity-90">
              Continue your NEET preparation with AI powered learning, mock
              tests and detailed analytics.
            </p>

            {/* Statistics */}

            <div className="mt-16 grid grid-cols-2 gap-5">
              {/* Questions */}

              <div className="rounded-2xl bg-white/10 p-6 backdrop-blur-lg">
                <h2 className="text-4xl font-bold">25K+</h2>

                <p className="mt-2">Questions</p>
              </div>

              {/* AI */}

              <div className="rounded-2xl bg-white/10 p-6 backdrop-blur-lg">
                <h2 className="text-4xl font-bold">AI</h2>

                <p className="mt-2">Mentor</p>
              </div>

              {/* Videos */}

              <div className="rounded-2xl bg-white/10 p-6 backdrop-blur-lg">
                <h2 className="text-4xl font-bold">700+</h2>

                <p className="mt-2">Video Lectures</p>
              </div>

              {/* Tests */}

              <div className="rounded-2xl bg-white/10 p-6 backdrop-blur-lg">
                <h2 className="text-4xl font-bold">Daily</h2>

                <p className="mt-2">Mock Tests</p>
              </div>
            </div>
          </div>
        </div>

        {/* ==================================================
            RIGHT SIDE
        ================================================== */}

        <div className="flex items-center justify-center p-8">
          <div className="w-full max-w-xl rounded-3xl bg-white p-10 shadow-2xl">
            {/* Heading */}

            <h2 className="text-4xl font-bold text-slate-800">Welcome Back</h2>

            <p className="mt-2 text-slate-500">
              Login to continue your preparation.
            </p>

            {/* ==================================================
                FORM
            ================================================== */}

            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
              {/* ==================================================
                  EMAIL
              ================================================== */}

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

              {/* ==================================================
                  PASSWORD
              ================================================== */}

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
                    className="text-slate-500 transition hover:text-slate-800"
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

              {/* ==================================================
                  REMEMBER / FORGOT
              ================================================== */}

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

              {/* ==================================================
                  LOGIN BUTTON
              ================================================== */}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-emerald-500 py-4 text-lg font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Logging In..." : "Login"}
              </button>

              {/* ==================================================
                  DIVIDER
              ================================================== */}

              <div className="my-8 flex items-center">
                <div className="h-px flex-1 bg-slate-200" />

                <span className="px-4 text-sm text-slate-500">OR</span>

                <div className="h-px flex-1 bg-slate-200" />
              </div>

              {/* ==================================================
                  REGISTER
              ================================================== */}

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
