import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import {
  User,
  Mail,
  Phone,
  Calendar,
  VenusAndMars,
  GraduationCap,
  BookOpen,
  School,
  MapPin,
  Building2,
  Target,
  Trophy,
  Clock,
  Brain,
  TrendingUp,
  Globe,
  Hash,
  Save,
  Loader2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import api from "../../../services/api";
import { useAuth } from "../../../contexts/AuthContext";

// ======================================================
// DEFAULT FORM
// ======================================================

const DEFAULT_FORM = {
  // Personal
  fullName: "",
  email: "",
  phone: "",
  dob: "",
  gender: "",

  // Academic
  currentClass: "",
  board: "",
  school: "",
  city: "",
  state: "",
  targetYear: "",

  // Preparation
  coaching: "",
  preparationSince: "",
  studyHours: "",
  preparationLevel: "",
  strongSubject: "",
  weakSubject: "",

  // Goals
  targetScore: "",
  targetRank: "",
  preferredLanguage: "English",
  dailyQuestionGoal: "",
};

// ======================================================
// PROFILE FIELDS
// ======================================================

const PROFILE_FIELDS = [
  "fullName",
  "email",
  "phone",
  "dob",
  "gender",
  "currentClass",
  "board",
  "school",
  "city",
  "state",
  "targetYear",
  "coaching",
  "preparationSince",
  "studyHours",
  "preparationLevel",
  "strongSubject",
  "weakSubject",
  "targetScore",
  "targetRank",
  "preferredLanguage",
  "dailyQuestionGoal",
];

// ======================================================
// HELPERS
// ======================================================

const valueOrEmpty = (value) => {
  if (value === undefined || value === null) {
    return "";
  }

  return value;
};

const formatDateForInput = (value) => {
  if (!value) {
    return "";
  }

  try {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "";
    }

    return date.toISOString().split("T")[0];
  } catch {
    return "";
  }
};

const getProfileFromResponse = (response) => {
  return (
    response?.data?.data || response?.data?.profile || response?.data || null
  );
};

const isFilled = (value) => {
  if (value === null || value === undefined) {
    return false;
  }

  if (typeof value === "boolean") {
    return true;
  }

  if (typeof value === "number") {
    return value >= 0;
  }

  return String(value).trim() !== "";
};

// ======================================================
// PROFILE COMPONENT
// ======================================================

const Profile = () => {
  // ====================================================
  // AUTH USER
  // ====================================================

  const { user } = useAuth();

  // ====================================================
  // STATE
  // ====================================================

  const [formData, setFormData] = useState(DEFAULT_FORM);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [successMessage, setSuccessMessage] = useState("");

  // ====================================================
  // LOAD PROFILE
  // ====================================================

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccessMessage("");

      console.log("=================================");
      console.log("========== PROFILE API ==========");
      console.log("=================================");

      const response = await api.get("/student/profile");

      console.log("PROFILE RESPONSE:", response);

      const profile = getProfileFromResponse(response);

      // ==================================================
      // PROFILE EXISTS
      // ==================================================

      if (profile) {
        const profileUser = profile.user || {};

        const restoredData = {
          // --------------------------------------------
          // PERSONAL
          // --------------------------------------------

          fullName: valueOrEmpty(
            profile.fullName ||
              profileUser.fullName ||
              user?.fullName ||
              user?.name,
          ),

          email: valueOrEmpty(
            profile.email || profileUser.email || user?.email,
          ),

          phone: valueOrEmpty(
            profile.phone || profileUser.phone || user?.phone || user?.mobile,
          ),

          dob: formatDateForInput(profile.dob),

          gender: valueOrEmpty(
            profile.gender || profileUser.gender || user?.gender,
          ),

          // --------------------------------------------
          // ACADEMIC
          // --------------------------------------------

          currentClass: valueOrEmpty(profile.currentClass),

          board: valueOrEmpty(profile.board),

          school: valueOrEmpty(profile.school),

          city: valueOrEmpty(profile.city || profileUser.city || user?.city),

          state: valueOrEmpty(
            profile.state || profileUser.state || user?.state,
          ),

          targetYear: valueOrEmpty(profile.targetYear),

          // --------------------------------------------
          // PREPARATION
          // --------------------------------------------

          coaching:
            profile.coaching === true
              ? true
              : profile.coaching === false
                ? false
                : "",

          preparationSince: valueOrEmpty(profile.preparationSince),

          studyHours: valueOrEmpty(profile.studyHours),

          preparationLevel: valueOrEmpty(profile.preparationLevel),

          strongSubject: valueOrEmpty(profile.strongSubject),

          weakSubject: valueOrEmpty(profile.weakSubject),

          // --------------------------------------------
          // GOALS
          // --------------------------------------------

          targetScore: valueOrEmpty(profile.targetScore),

          targetRank: valueOrEmpty(profile.targetRank),

          preferredLanguage:
            valueOrEmpty(profile.preferredLanguage) || "English",

          dailyQuestionGoal: valueOrEmpty(profile.dailyQuestionGoal),
        };

        console.log("PROFILE FORM DATA:", restoredData);

        setFormData(restoredData);

        return;
      }

      // ==================================================
      // PROFILE RESPONSE EMPTY
      // ==================================================

      console.warn(
        "Profile API returned no profile data. Using logged-in user data.",
      );

      setFormData((previous) => ({
        ...previous,

        fullName: previous.fullName || user?.fullName || user?.name || "",

        email: previous.email || user?.email || "",

        phone: previous.phone || user?.phone || user?.mobile || "",

        gender: previous.gender || user?.gender || "",
      }));
    } catch (err) {
      console.error("PROFILE API ERROR:", err);

      // ==================================================
      // IMPORTANT:
      // 404 MEANS PROFILE DOES NOT EXIST YET
      //
      // THIS IS NOT A FATAL ERROR.
      // ==================================================

      if (err?.response?.status === 404) {
        console.warn("Student profile does not exist yet.");

        setFormData((previous) => ({
          ...previous,

          fullName: previous.fullName || user?.fullName || user?.name || "",

          email: previous.email || user?.email || "",

          phone: previous.phone || user?.phone || user?.mobile || "",

          gender: previous.gender || user?.gender || "",
        }));

        // Do NOT show error screen
        setError("");

        return;
      }

      const message =
        err?.response?.data?.message || "Unable to load your profile.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  // ====================================================
  // LOAD ON PAGE OPEN
  // ====================================================

  useEffect(() => {
    loadProfile();
  }, []);

  // ====================================================
  // UPDATE FIELD
  // ====================================================

  const updateField = (field, value) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
    setSuccessMessage("");
  };

  // ====================================================
  // COMPLETION
  // ====================================================

  const completion = useMemo(() => {
    const completed = PROFILE_FIELDS.filter((field) =>
      isFilled(formData[field]),
    ).length;

    return Math.round((completed / PROFILE_FIELDS.length) * 100);
  }, [formData]);

  // ====================================================
  // SAVE PROFILE
  // ====================================================

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccessMessage("");

      // ==================================================
      // PAYLOAD
      // ==================================================

      const payload = {
        // Personal
        fullName: formData.fullName.trim(),

        email: formData.email.trim().toLowerCase(),

        phone: formData.phone.trim(),

        dob: formData.dob || undefined,

        gender: formData.gender || undefined,

        // Academic
        currentClass: formData.currentClass || undefined,

        board: formData.board || undefined,

        school: formData.school.trim() || undefined,

        city: formData.city.trim() || undefined,

        state: formData.state.trim() || undefined,

        targetYear: formData.targetYear || undefined,

        // Preparation
        coaching: formData.coaching === "" ? undefined : formData.coaching,

        preparationSince: formData.preparationSince || undefined,

        studyHours:
          formData.studyHours === "" ? undefined : Number(formData.studyHours),

        preparationLevel: formData.preparationLevel || undefined,

        strongSubject: formData.strongSubject || undefined,

        weakSubject: formData.weakSubject || undefined,

        // Goals
        targetScore:
          formData.targetScore === ""
            ? undefined
            : Number(formData.targetScore),

        targetRank:
          formData.targetRank === "" ? undefined : Number(formData.targetRank),

        preferredLanguage: formData.preferredLanguage || "English",

        dailyQuestionGoal:
          formData.dailyQuestionGoal === ""
            ? undefined
            : Number(formData.dailyQuestionGoal),

        profileCompleted: completion === 100,
      };

      console.log("=================================");

      console.log("===== PROFILE UPDATE PAYLOAD =====");

      console.log(payload);

      console.log("=================================");

      // ==================================================
      // SAVE
      // ==================================================

      const response = await api.put("/student/profile", payload);

      console.log("PROFILE UPDATE RESPONSE:", response);

      // ==================================================
      // SUCCESS
      // ==================================================

      setSuccessMessage("Your profile has been updated successfully.");

      toast.success("Profile updated successfully.");

      // ==================================================
      // RELOAD FROM DATABASE
      // ==================================================

      await loadProfile();
    } catch (err) {
      console.error("PROFILE UPDATE ERROR:", err);

      const message =
        err?.response?.data?.message || "Unable to update your profile.";

      setError(message);

      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  // ====================================================
  // LOADING
  // ====================================================

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50">
            <Loader2 size={28} className="animate-spin text-emerald-600" />
          </div>

          <p className="text-sm font-semibold text-slate-500">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  // ====================================================
  // FATAL ERROR
  //
  // ONLY REAL API ERRORS COME HERE.
  // 404 DOES NOT COME HERE.
  // ====================================================

  if (error && !formData.fullName) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-6">
        <div className="w-full max-w-lg rounded-3xl border border-red-100 bg-white p-8 text-center shadow-xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50">
            <AlertCircle size={30} className="text-red-500" />
          </div>

          <h2 className="mt-5 text-xl font-black text-slate-800">
            Unable to Load Profile
          </h2>

          <p className="mt-2 text-sm text-slate-500">{error}</p>

          <button
            type="button"
            onClick={loadProfile}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
          >
            <RefreshCw size={17} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ====================================================
  // UI
  // ====================================================

  return (
    <div className="w-full bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* =================================================
            HEADER
        ================================================== */}

        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-7 text-white shadow-xl sm:p-9">
          <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-emerald-400/10 blur-2xl" />

          <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="relative flex flex-col gap-7 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-3xl font-black shadow-lg shadow-emerald-500/20">
                {formData.fullName?.charAt(0)?.toUpperCase() || "S"}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[10px] font-black tracking-[0.2em] text-emerald-300">
                    STUDENT PROFILE
                  </span>
                </div>

                <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
                  {formData.fullName || "Student"}
                </h1>

                <p className="mt-1 text-sm text-slate-400">
                  Manage your NEETVault preparation profile
                </p>
              </div>
            </div>

            {/* COMPLETION */}

            <div className="w-full md:w-72">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400">
                  Profile Completion
                </span>

                <span className="text-sm font-black text-emerald-300">
                  {completion}%
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-700"
                  style={{
                    width: `${completion}%`,
                  }}
                />
              </div>

              <p className="mt-2 text-right text-[10px] text-slate-500">
                {completion === 100
                  ? "Profile complete ✓"
                  : "Complete your profile for personalized recommendations"}
              </p>
            </div>
          </div>
        </div>

        {/* =================================================
            SUCCESS MESSAGE
        ================================================== */}

        {successMessage && (
          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 px-5 py-4 text-sm font-semibold text-emerald-700">
            <CheckCircle2 size={20} className="shrink-0" />

            <span>{successMessage}</span>
          </div>
        )}

        {/* =================================================
            ERROR MESSAGE
        ================================================== */}

        {error && (
          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50 px-5 py-4 text-sm font-semibold text-red-600">
            <AlertCircle size={20} className="shrink-0" />

            <span>{error}</span>
          </div>
        )}

        {/* =================================================
            PERSONAL INFORMATION
        ================================================== */}

        <ProfileSection
          icon={User}
          iconClass="bg-emerald-50 text-emerald-600"
          title="Personal Information"
          description="Keep your basic information up to date."
        >
          <div className="grid gap-5 md:grid-cols-2">
            <InputField
              label="Full Name"
              required
              icon={User}
              value={formData.fullName}
              onChange={(value) => updateField("fullName", value)}
              placeholder="Enter your full name"
            />

            <InputField
              label="Email Address"
              icon={Mail}
              type="email"
              value={formData.email}
              onChange={(value) => updateField("email", value)}
              placeholder="Enter your email"
            />

            <InputField
              label="Mobile Number"
              icon={Phone}
              type="tel"
              value={formData.phone}
              onChange={(value) => updateField("phone", value)}
              placeholder="Enter mobile number"
            />

            <InputField
              label="Date of Birth"
              icon={Calendar}
              type="date"
              value={formData.dob}
              onChange={(value) => updateField("dob", value)}
            />

            <SelectField
              label="Gender"
              icon={VenusAndMars}
              value={formData.gender}
              onChange={(value) => updateField("gender", value)}
              options={[
                ["", "Select Gender"],
                ["Male", "Male"],
                ["Female", "Female"],
                ["Other", "Other"],
              ]}
            />
          </div>
        </ProfileSection>

        {/* =================================================
            ACADEMIC INFORMATION
        ================================================== */}

        <ProfileSection
          icon={GraduationCap}
          iconClass="bg-blue-50 text-blue-600"
          title="Academic Information"
          description="Tell us about your current academic background."
        >
          <div className="grid gap-5 md:grid-cols-2">
            <SelectField
              label="Current Class"
              icon={GraduationCap}
              value={formData.currentClass}
              onChange={(value) => updateField("currentClass", value)}
              options={[
                ["", "Select Class"],
                ["11th", "11th"],
                ["12th", "12th"],
                ["Dropper", "Dropper"],
              ]}
            />

            <SelectField
              label="Education Board"
              icon={BookOpen}
              value={formData.board}
              onChange={(value) => updateField("board", value)}
              options={[
                ["", "Select Board"],
                ["CBSE", "CBSE"],
                ["ICSE", "ICSE"],
                ["JKBOSE", "JKBOSE"],
                ["State Board", "State Board"],
                ["Other", "Other"],
              ]}
            />

            <InputField
              label="School / College"
              icon={School}
              value={formData.school}
              onChange={(value) => updateField("school", value)}
              placeholder="Enter school / college name"
            />

            <SelectField
              label="NEET Target Year"
              icon={GraduationCap}
              value={String(formData.targetYear || "")}
              onChange={(value) => updateField("targetYear", value)}
              options={[
                ["", "Select Year"],
                ["2026", "2026"],
                ["2027", "2027"],
                ["2028", "2028"],
                ["2029", "2029"],
              ]}
            />

            <InputField
              label="State"
              icon={MapPin}
              value={formData.state}
              onChange={(value) => updateField("state", value)}
              placeholder="Enter state"
            />

            <InputField
              label="City"
              icon={Building2}
              value={formData.city}
              onChange={(value) => updateField("city", value)}
              placeholder="Enter city"
            />
          </div>
        </ProfileSection>

        {/* =================================================
            PREPARATION
        ================================================== */}

        <ProfileSection
          icon={Brain}
          iconClass="bg-purple-50 text-purple-600"
          title="NEET Preparation"
          description="Help us personalize your learning journey."
        >
          <div className="grid gap-5 md:grid-cols-2">
            <SelectField
              label="Are you enrolled in coaching?"
              icon={School}
              value={
                formData.coaching === true
                  ? "true"
                  : formData.coaching === false
                    ? "false"
                    : ""
              }
              onChange={(value) =>
                updateField("coaching", value === "" ? "" : value === "true")
              }
              options={[
                ["", "Select Option"],
                ["true", "Yes"],
                ["false", "No"],
              ]}
            />

            <SelectField
              label="Preparing Since"
              icon={BookOpen}
              value={formData.preparationSince}
              onChange={(value) => updateField("preparationSince", value)}
              options={[
                ["", "Select"],
                ["less_than_6_months", "Less than 6 Months"],
                ["1_year", "1 Year"],
                ["2_years", "2 Years"],
                ["more_than_2_years", "More than 2 Years"],
              ]}
            />

            <SelectField
              label="Daily Study Hours"
              icon={Clock}
              value={String(formData.studyHours || "")}
              onChange={(value) => updateField("studyHours", value)}
              options={[
                ["", "Select Hours"],
                ["2", "2 Hours"],
                ["4", "4 Hours"],
                ["6", "6 Hours"],
                ["8", "8 Hours"],
                ["10", "10+ Hours"],
              ]}
            />

            <SelectField
              label="Current Preparation Level"
              icon={TrendingUp}
              value={formData.preparationLevel}
              onChange={(value) => updateField("preparationLevel", value)}
              options={[
                ["", "Select Level"],
                ["Beginner", "Beginner"],
                ["Intermediate", "Intermediate"],
                ["Advanced", "Advanced"],
              ]}
            />

            <SelectField
              label="Strongest Subject"
              icon={Brain}
              value={formData.strongSubject}
              onChange={(value) => updateField("strongSubject", value)}
              options={[
                ["", "Select Subject"],
                ["Physics", "Physics"],
                ["Chemistry", "Chemistry"],
                ["Biology", "Biology"],
              ]}
            />

            <SelectField
              label="Weakest Subject"
              icon={Target}
              value={formData.weakSubject}
              onChange={(value) => updateField("weakSubject", value)}
              options={[
                ["", "Select Subject"],
                ["Physics", "Physics"],
                ["Chemistry", "Chemistry"],
                ["Biology", "Biology"],
              ]}
            />
          </div>
        </ProfileSection>

        {/* =================================================
            GOALS
        ================================================== */}

        <ProfileSection
          icon={Target}
          iconClass="bg-orange-50 text-orange-600"
          title="Goals & Preferences"
          description="Set your targets and personalize your preparation."
        >
          <div className="grid gap-5 md:grid-cols-2">
            <InputField
              label="Target Score"
              icon={Target}
              type="number"
              value={formData.targetScore}
              onChange={(value) => updateField("targetScore", value)}
              placeholder="720"
              min="0"
              max="720"
            />

            <InputField
              label="Target Rank"
              icon={Trophy}
              type="number"
              value={formData.targetRank}
              onChange={(value) => updateField("targetRank", value)}
              placeholder="100"
              min="1"
            />

            <SelectField
              label="Preferred Language"
              icon={Globe}
              value={formData.preferredLanguage}
              onChange={(value) => updateField("preferredLanguage", value)}
              options={[
                ["English", "English"],
                ["Hindi", "Hindi"],
                ["English + Hindi", "English + Hindi"],
              ]}
            />

            <InputField
              label="Daily Question Goal"
              icon={Hash}
              type="number"
              value={formData.dailyQuestionGoal}
              onChange={(value) => updateField("dailyQuestionGoal", value)}
              placeholder="100"
              min="1"
            />
          </div>
        </ProfileSection>

        {/* =================================================
            SAVE BAR
        ================================================== */}

        <div className="sticky bottom-4 z-20 mt-6">
          <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                {completion === 100 ? (
                  <CheckCircle2 size={19} className="text-emerald-500" />
                ) : (
                  <AlertCircle size={19} className="text-orange-500" />
                )}

                <p className="text-sm font-bold text-slate-800">
                  {completion}% Profile Complete
                </p>
              </div>

              <p className="mt-1 text-xs text-slate-500">
                Your changes are saved to your NEETVault account.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={loadProfile}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={17}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>

              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3 text-sm font-black text-white shadow-lg shadow-emerald-500/20 transition hover:from-emerald-600 hover:to-teal-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ======================================================
// SECTION COMPONENT
// ======================================================

const ProfileSection = ({
  icon: Icon,
  iconClass,
  title,
  description,
  children,
}) => {
  return (
    <section className="mt-6 overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-6 py-5 sm:px-7">
        <div className="flex items-center gap-4">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${iconClass}`}
          >
            <Icon size={21} />
          </div>

          <div>
            <h2 className="text-base font-black text-slate-800">{title}</h2>

            <p className="mt-0.5 text-xs text-slate-400">{description}</p>
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-7">{children}</div>
    </section>
  );
};

// ======================================================
// INPUT COMPONENT
// ======================================================

const InputField = ({
  label,
  icon: Icon,
  value,
  onChange,
  type = "text",
  placeholder = "",
  required = false,
  min,
  max,
}) => {
  return (
    <div>
      <label className="mb-2 flex items-center gap-1 text-xs font-bold text-slate-700">
        {label}

        {required && <span className="text-red-500">*</span>}
      </label>

      <div className="group flex items-center rounded-xl border border-slate-200 bg-slate-50 px-4 transition-all focus-within:border-emerald-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-500/10">
        <Icon
          size={18}
          className="shrink-0 text-slate-400 transition group-focus-within:text-emerald-500"
        />

        <input
          type={type}
          value={value === null || value === undefined ? "" : value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          min={min}
          max={max}
          className="w-full bg-transparent px-3 py-3.5 text-sm font-medium text-slate-800 outline-none placeholder:text-slate-400"
        />
      </div>
    </div>
  );
};

// ======================================================
// SELECT COMPONENT
// ======================================================

const SelectField = ({ label, icon: Icon, value, onChange, options = [] }) => {
  return (
    <div>
      <label className="mb-2 block text-xs font-bold text-slate-700">
        {label}
      </label>

      <div className="group flex items-center rounded-xl border border-slate-200 bg-slate-50 px-4 transition-all focus-within:border-emerald-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-500/10">
        <Icon
          size={18}
          className="shrink-0 text-slate-400 transition group-focus-within:text-emerald-500"
        />

        <select
          value={value === null || value === undefined ? "" : String(value)}
          onChange={(e) => onChange(e.target.value)}
          className="w-full cursor-pointer bg-transparent px-3 py-3.5 text-sm font-medium text-slate-800 outline-none"
        >
          {options.map(([optionValue, optionLabel]) => (
            <option key={`${optionValue}-${optionLabel}`} value={optionValue}>
              {optionLabel}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default Profile;
