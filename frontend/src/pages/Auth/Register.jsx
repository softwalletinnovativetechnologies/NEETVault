import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { User, Mail, Phone, Lock, Eye, EyeOff } from "lucide-react";

import { useForm } from "react-hook-form";

import { z } from "zod";

import { zodResolver } from "@hookform/resolvers/zod";

import toast from "react-hot-toast";

import api from "../../services/api";

const registerSchema = z
  .object({
    fullName: z.string().min(3, "Full Name must be at least 3 characters"),

    email: z.string().email("Please enter a valid email address"),

    phone: z
      .string()
      .regex(/^[6-9]\d{9}$/, "Enter a valid 10 digit mobile number"),

    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must contain at least one number")
      .regex(
        /[@$!%*?&]/,
        "Password must contain at least one special character",
      ),

    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
const Register = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm({
    resolver: zodResolver(registerSchema),

    mode: "onChange",
  });
  const password = watch("password") || "";

  const passwordStrength = useMemo(() => {
    let score = 0;

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++;

    if (score <= 2) {
      return {
        text: "Weak",
        color: "bg-red-500",
        width: "w-1/3",
      };
    }

    if (score <= 4) {
      return {
        text: "Medium",
        color: "bg-yellow-500",
        width: "w-2/3",
      };
    }

    return {
      text: "Strong",
      color: "bg-green-500",
      width: "w-full",
    };
  }, [password]);
  const onSubmit = async (data) => {
    try {
      setLoading(true);

      const payload = {
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        password: data.password,
      };

      await api.post("/auth/register", payload);

      toast.success("Registration successful!");

      navigate("/login");
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration Failed");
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

            <p className="mt-6 text-2xl font-semibold">Welcome Future Doctor</p>

            <p className="mt-6 text-lg leading-9 opacity-90">
              India's most advanced AI powered learning ecosystem specially
              designed for NEET aspirants.
            </p>

            <div className="grid grid-cols-2 gap-5 mt-16">
              <div className="rounded-2xl bg-white/10 backdrop-blur-lg p-6">
                <h2 className="text-4xl font-bold">25K+</h2>

                <p className="mt-2">Practice Questions</p>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-lg p-6">
                <h2 className="text-4xl font-bold">AI</h2>

                <p className="mt-2">Personal Mentor</p>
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
            <h2 className="text-4xl font-bold text-slate-800">
              Create Account
            </h2>

            <p className="mt-2 text-slate-500">Join NEETVault today.</p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
              {/* Full Name */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Full Name
                </label>

                <div className="flex items-center rounded-xl border border-slate-300 px-4 transition focus-within:border-blue-600">
                  <User size={20} className="text-slate-400" />

                  <input
                    type="text"
                    placeholder="Enter your full name"
                    className="w-full bg-transparent p-4 outline-none"
                    {...register("fullName")}
                  />
                </div>

                {errors.fullName && (
                  <p className="mt-2 text-sm text-red-500">
                    {errors.fullName.message}
                  </p>
                )}
              </div>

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

              {/* Mobile */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Mobile Number
                </label>

                <div className="flex items-center rounded-xl border border-slate-300 px-4 transition focus-within:border-blue-600">
                  <Phone size={20} className="text-slate-400" />

                  <input
                    type="text"
                    maxLength={10}
                    inputMode="numeric"
                    placeholder="9876543210"
                    className="w-full bg-transparent p-4 outline-none"
                    {...register("phone")}
                  />
                </div>

                {errors.phone && (
                  <p className="mt-2 text-sm text-red-500">
                    {errors.phone.message}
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
                    placeholder="Enter password"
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

                {/* Password Strength */}

                {password.length > 0 && (
                  <div className="mt-3">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="font-medium text-slate-600">
                        Password Strength
                      </span>

                      <span
                        className={`font-semibold ${
                          passwordStrength.text === "Weak"
                            ? "text-red-500"
                            : passwordStrength.text === "Medium"
                              ? "text-yellow-500"
                              : "text-green-500"
                        }`}
                      >
                        {passwordStrength.text}
                      </span>
                    </div>

                    <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-500 ${passwordStrength.color} ${passwordStrength.width}`}
                      ></div>
                    </div>
                  </div>
                )}

                {/* Password Checklist */}

                {password.length > 0 && (
                  <div className="mt-4 space-y-2 text-sm">
                    <p
                      className={
                        password.length >= 8
                          ? "text-green-600"
                          : "text-slate-500"
                      }
                    >
                      {password.length >= 8 ? "✅" : "⚪"} Minimum 8 Characters
                    </p>

                    <p
                      className={
                        /[A-Z]/.test(password)
                          ? "text-green-600"
                          : "text-slate-500"
                      }
                    >
                      {/[A-Z]/.test(password) ? "✅" : "⚪"} One Uppercase
                      Letter
                    </p>

                    <p
                      className={
                        /[a-z]/.test(password)
                          ? "text-green-600"
                          : "text-slate-500"
                      }
                    >
                      {/[a-z]/.test(password) ? "✅" : "⚪"} One Lowercase
                      Letter
                    </p>

                    <p
                      className={
                        /[0-9]/.test(password)
                          ? "text-green-600"
                          : "text-slate-500"
                      }
                    >
                      {/[0-9]/.test(password) ? "✅" : "⚪"} One Number
                    </p>

                    <p
                      className={
                        /[!@#$%^&*(),.?":{}|<>]/.test(password)
                          ? "text-green-600"
                          : "text-slate-500"
                      }
                    >
                      {/[!@#$%^&*(),.?":{}|<>]/.test(password) ? "✅" : "⚪"}{" "}
                      One Special Character
                    </p>
                  </div>
                )}
              </div>

              {/* Confirm Password */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Confirm Password
                </label>

                <div
                  className={`flex items-center rounded-xl px-4 transition ${
                    errors.confirmPassword
                      ? "border border-red-500"
                      : "border border-slate-300 focus-within:border-blue-600"
                  }`}
                >
                  <Lock size={20} className="text-slate-400" />

                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm Password"
                    className="w-full bg-transparent p-4 outline-none"
                    {...register("confirmPassword")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>
                </div>

                {errors.confirmPassword && (
                  <p className="mt-2 text-sm text-red-500">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
              {/* Terms */}

              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  required
                  className="mt-1 h-4 w-4 accent-blue-600"
                />

                <p className="text-sm text-slate-600">
                  I agree to the{" "}
                  <span className="font-semibold text-blue-600 cursor-pointer">
                    Terms & Conditions
                  </span>{" "}
                  and{" "}
                  <span className="font-semibold text-blue-600 cursor-pointer">
                    Privacy Policy
                  </span>
                </p>
              </div>

              {/* Button */}

              <button
                type="submit"
                disabled={loading || !isValid}
                className="w-full rounded-xl bg-blue-600 py-4 text-lg font-semibold text-white transition duration-300 hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400 disabled:opacity-70"
              >
                {loading ? "Creating Account..." : "Create Account"}
              </button>
            </form>

            {/* Divider */}

            <div className="my-8 flex items-center">
              <div className="h-px flex-1 bg-slate-200"></div>

              <span className="px-4 text-sm text-slate-500">OR</span>

              <div className="h-px flex-1 bg-slate-200"></div>
            </div>

            {/* Login */}

            <p className="text-center text-slate-600">
              Already have an account?
              <Link
                to="/login"
                className="ml-2 font-semibold text-blue-600 hover:underline"
              >
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
