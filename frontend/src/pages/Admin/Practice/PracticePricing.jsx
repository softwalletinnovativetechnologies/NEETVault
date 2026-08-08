import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Edit3,
  Trash2,
  Power,
  PowerOff,
  BookOpen,
  IndianRupee,
  Clock,
  Target,
  Star,
  X,
  Loader2,
  RefreshCw,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import practicePricingService from "../../../services/practicePricingService";

const SUBJECTS = ["Biology", "Physics", "Chemistry"];

const EMPTY_FORM = {
  name: "",
  description: "",
  subject: "Biology",
  chapter: "",
  originalPrice: "",
  sellingPrice: "",
  validityDays: 30,
  questionLimit: 100,
  isFeatured: false,
  isActive: true,
};

const PracticePricing = () => {
  const [packs, setPacks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("ALL");
  const [status, setStatus] = useState("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPack, setEditingPack] = useState(null);

  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // =====================================================
  // FETCH
  // =====================================================

  const fetchPacks = async () => {
    try {
      setLoading(true);

      const response = await practicePricingService.getPacks({
        search,
        subject,
        isActive: status,
      });

      setPacks(response?.data || []);
    } catch (error) {
      console.error(error);

      toast.error(
        error?.response?.data?.message || "Unable to load practice pricing.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPacks();
  }, [subject, status]);

  // =====================================================
  // SEARCH
  // =====================================================

  const handleSearch = (e) => {
    setSearch(e.target.value);
  };

  const handleSearchSubmit = () => {
    fetchPacks();
  };

  // =====================================================
  // FORM
  // =====================================================

  const updateField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const openCreateModal = () => {
    setEditingPack(null);
    setFormData(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (pack) => {
    setEditingPack(pack);

    setFormData({
      name: pack.name || "",
      description: pack.description || "",
      subject: pack.subject || "Biology",
      chapter: pack.chapter || "",
      originalPrice: pack.originalPrice ?? "",
      sellingPrice: pack.sellingPrice ?? "",
      validityDays: pack.validityDays ?? 30,
      questionLimit: pack.questionLimit ?? 100,
      isFeatured: Boolean(pack.isFeatured),
      isActive: Boolean(pack.isActive),
    });

    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingPack(null);
    setFormData(EMPTY_FORM);
  };

  // =====================================================
  // DISCOUNT
  // =====================================================

  const discount = useMemo(() => {
    const original = Number(formData.originalPrice);
    const selling = Number(formData.sellingPrice);

    if (
      !Number.isFinite(original) ||
      !Number.isFinite(selling) ||
      original <= 0 ||
      selling >= original
    ) {
      return 0;
    }

    return Math.round(((original - selling) / original) * 100);
  }, [formData.originalPrice, formData.sellingPrice]);

  // =====================================================
  // SAVE
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Pack name is required.");
      return;
    }

    if (!formData.chapter.trim()) {
      toast.error("Chapter is required.");
      return;
    }

    const original = Number(formData.originalPrice);
    const selling = Number(formData.sellingPrice);

    if (!Number.isFinite(original) || original < 0) {
      toast.error("Enter a valid original price.");
      return;
    }

    if (!Number.isFinite(selling) || selling < 0) {
      toast.error("Enter a valid selling price.");
      return;
    }

    if (selling > original) {
      toast.error("Selling price cannot be greater than original price.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...formData,
        name: formData.name.trim(),
        chapter: formData.chapter.trim(),
        description: formData.description.trim(),
        originalPrice: original,
        sellingPrice: selling,
        validityDays: Number(formData.validityDays),
        questionLimit: Number(formData.questionLimit),
      };

      if (editingPack) {
        await practicePricingService.updatePack(editingPack._id, payload);

        toast.success("Practice pack updated successfully.");
      } else {
        await practicePricingService.createPack(payload);

        toast.success("Practice pack created successfully.");
      }

      closeModal();
      await fetchPacks();
    } catch (error) {
      console.error(error);

      toast.error(
        error?.response?.data?.message || "Unable to save practice pack.",
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // ACTIVATE / DEACTIVATE
  // =====================================================

  const toggleStatus = async (pack) => {
    try {
      if (pack.isActive) {
        await practicePricingService.deactivatePack(pack._id);

        toast.success("Practice pack deactivated.");
      } else {
        await practicePricingService.activatePack(pack._id);

        toast.success("Practice pack activated.");
      }

      await fetchPacks();
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Unable to update pack status.",
      );
    }
  };

  // =====================================================
  // DELETE
  // =====================================================

  const deletePack = async (pack) => {
    const confirmed = window.confirm(`Delete "${pack.name}" permanently?`);

    if (!confirmed) return;

    try {
      await practicePricingService.deletePack(pack._id);

      toast.success("Practice pack deleted.");

      await fetchPacks();
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Unable to delete practice pack.",
      );
    }
  };

  // =====================================================
  // STATS
  // =====================================================

  const stats = useMemo(() => {
    const total = packs.length;

    const active = packs.filter((item) => item.isActive).length;

    const featured = packs.filter((item) => item.isFeatured).length;

    const free = packs.filter((item) => Number(item.sellingPrice) === 0).length;

    return {
      total,
      active,
      featured,
      free,
    };
  }, [packs]);

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      {/* =================================================
          HEADER
      ================================================= */}

      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-emerald-600">
            Practice Management
          </p>

          <h1 className="text-3xl font-black text-slate-900 md:text-4xl">
            Practice Pricing
          </h1>

          <p className="mt-2 max-w-2xl text-slate-500">
            Manage paid practice packs, chapter pricing, question limits and
            student access.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={fetchPacks}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:opacity-60"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
          >
            <Plus size={19} />
            Create Practice Pack
          </button>
        </div>
      </div>

      {/* =================================================
          STATISTICS
      ================================================= */}

      <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Packs"
          value={stats.total}
          icon={BookOpen}
          iconClass="bg-blue-100 text-blue-600"
        />

        <StatCard
          title="Active Packs"
          value={stats.active}
          icon={CheckCircle2}
          iconClass="bg-emerald-100 text-emerald-600"
        />

        <StatCard
          title="Featured Packs"
          value={stats.featured}
          icon={Star}
          iconClass="bg-amber-100 text-amber-600"
        />

        <StatCard
          title="Free Packs"
          value={stats.free}
          icon={IndianRupee}
          iconClass="bg-purple-100 text-purple-600"
        />
      </div>

      {/* =================================================
          FILTERS
      ================================================= */}

      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-4 lg:grid-cols-[1fr_200px_180px_auto]">
          <div className="relative">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={handleSearch}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSearchSubmit();
                }
              }}
              placeholder="Search pack, chapter or subject..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 outline-none transition focus:border-emerald-500 focus:bg-white"
            />
          </div>

          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-emerald-500"
          >
            <option value="ALL">All Subjects</option>

            {SUBJECTS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-emerald-500"
          >
            <option value="ALL">All Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>

          <button
            onClick={handleSearchSubmit}
            className="rounded-xl bg-slate-900 px-6 py-3 font-semibold text-white transition hover:bg-slate-800"
          >
            Search
          </button>
        </div>
      </div>

      {/* =================================================
          PACK LIST
      ================================================= */}

      {loading ? (
        <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center gap-3 text-slate-500">
            <Loader2 size={24} className="animate-spin" />
            Loading practice packs...
          </div>
        </div>
      ) : packs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-16 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <BookOpen size={30} />
          </div>

          <h3 className="text-xl font-bold text-slate-800">
            No practice packs found
          </h3>

          <p className="mt-2 text-slate-500">
            Create your first practice pricing pack.
          </p>

          <button
            onClick={openCreateModal}
            className="mt-6 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700"
          >
            Create First Pack
          </button>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">
          {packs.map((pack) => (
            <PracticePackCard
              key={pack._id}
              pack={pack}
              onEdit={() => openEditModal(pack)}
              onToggle={() => toggleStatus(pack)}
              onDelete={() => deletePack(pack)}
            />
          ))}
        </div>
      )}

      {/* =================================================
          MODAL
      ================================================= */}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
            {/* Header */}

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5 md:px-8">
              <div>
                <h2 className="text-2xl font-black text-slate-900">
                  {editingPack ? "Edit Practice Pack" : "Create Practice Pack"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Configure chapter access and pricing.
                </p>
              </div>

              <button
                onClick={closeModal}
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            {/* Form */}

            <form onSubmit={handleSubmit} className="space-y-6 p-6 md:p-8">
              <div className="grid gap-5 md:grid-cols-2">
                <InputField
                  label="Pack Name"
                  required
                  value={formData.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="e.g. Human Physiology Master Pack"
                />

                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Subject *
                  </label>

                  <select
                    value={formData.subject}
                    onChange={(e) => updateField("subject", e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500"
                  >
                    {SUBJECTS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <InputField
                  label="Chapter"
                  required
                  value={formData.chapter}
                  onChange={(e) => updateField("chapter", e.target.value)}
                  placeholder="e.g. Human Physiology"
                />

                <InputField
                  label="Question Limit"
                  type="number"
                  min="1"
                  value={formData.questionLimit}
                  onChange={(e) => updateField("questionLimit", e.target.value)}
                />

                <InputField
                  label="Original Price"
                  type="number"
                  min="0"
                  value={formData.originalPrice}
                  onChange={(e) => updateField("originalPrice", e.target.value)}
                  placeholder="999"
                />

                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Selling Price *
                  </label>

                  <div className="relative">
                    <IndianRupee
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="number"
                      min="0"
                      value={formData.sellingPrice}
                      onChange={(e) =>
                        updateField("sellingPrice", e.target.value)
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 outline-none focus:border-emerald-500"
                      placeholder="499"
                    />
                  </div>

                  {discount > 0 && (
                    <p className="mt-2 text-sm font-bold text-emerald-600">
                      {discount}% discount
                    </p>
                  )}
                </div>

                <InputField
                  label="Validity"
                  type="number"
                  min="1"
                  value={formData.validityDays}
                  onChange={(e) => updateField("validityDays", e.target.value)}
                  suffix="days"
                />

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Description
                  </label>

                  <textarea
                    rows={4}
                    value={formData.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    placeholder="Describe what students get with this practice pack..."
                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Toggles */}

              <div className="grid gap-4 md:grid-cols-2">
                <ToggleBox
                  checked={formData.isFeatured}
                  onChange={(value) => updateField("isFeatured", value)}
                  title="Featured Pack"
                  description="Highlight this pack for students."
                  icon={Star}
                />

                <ToggleBox
                  checked={formData.isActive}
                  onChange={(value) => updateField("isActive", value)}
                  title="Active Pack"
                  description="Allow students to access this pack."
                  icon={formData.isActive ? CheckCircle2 : XCircle}
                />
              </div>

              {/* Actions */}

              <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-7 py-3 font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {saving && <Loader2 size={18} className="animate-spin" />}

                  {editingPack ? "Update Pack" : "Create Pack"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ======================================================
// STAT CARD
// ======================================================

const StatCard = ({ title, value, icon: Icon, iconClass }) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-500">{title}</p>

          <p className="mt-2 text-3xl font-black text-slate-900">{value}</p>
        </div>

        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconClass}`}
        >
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
};

// ======================================================
// PACK CARD
// ======================================================

const PracticePackCard = ({ pack, onEdit, onToggle, onDelete }) => {
  const original = Number(pack.originalPrice || 0);
  const selling = Number(pack.sellingPrice || 0);

  const discount =
    original > 0 && selling < original
      ? Math.round(((original - selling) / original) * 100)
      : 0;

  return (
    <div className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      {/* Top */}

      <div className="border-b border-slate-100 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
              <BookOpen size={22} />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-bold text-slate-900">{pack.name}</h3>

                {pack.isFeatured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700">
                    <Star size={12} />
                    Featured
                  </span>
                )}
              </div>

              <p className="mt-1 text-sm text-slate-500">
                {pack.subject} • {pack.chapter}
              </p>
            </div>
          </div>

          <span
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
              pack.isActive
                ? "bg-emerald-100 text-emerald-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {pack.isActive ? "Active" : "Inactive"}
          </span>
        </div>

        {pack.description && (
          <p className="mt-5 line-clamp-2 text-sm leading-6 text-slate-500">
            {pack.description}
          </p>
        )}
      </div>

      {/* Details */}

      <div className="grid grid-cols-3 divide-x border-b border-slate-100">
        <InfoItem icon={Target} value={pack.questionLimit} label="Questions" />

        <InfoItem
          icon={Clock}
          value={`${pack.validityDays}d`}
          label="Validity"
        />

        <InfoItem icon={BookOpen} value={pack.subject} label="Subject" />
      </div>

      {/* Pricing */}

      <div className="p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Student Price
            </p>

            <div className="mt-1 flex items-center gap-3">
              <span className="text-3xl font-black text-slate-900">
                ₹{selling}
              </span>

              {original > selling && (
                <span className="text-sm text-slate-400 line-through">
                  ₹{original}
                </span>
              )}
            </div>
          </div>

          {discount > 0 && (
            <span className="rounded-lg bg-emerald-100 px-3 py-2 text-sm font-black text-emerald-700">
              {discount}% OFF
            </span>
          )}
        </div>

        {/* Actions */}

        <div className="mt-5 grid grid-cols-3 gap-2">
          <button
            onClick={onEdit}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <Edit3 size={16} />
            Edit
          </button>

          <button
            onClick={onToggle}
            className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
              pack.isActive
                ? "bg-orange-50 text-orange-700 hover:bg-orange-100"
                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
            }`}
          >
            {pack.isActive ? <PowerOff size={16} /> : <Power size={16} />}

            {pack.isActive ? "Disable" : "Enable"}
          </button>

          <button
            onClick={onDelete}
            className="flex items-center justify-center gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100"
          >
            <Trash2 size={16} />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

// ======================================================
// INFO ITEM
// ======================================================

const InfoItem = ({ icon: Icon, value, label }) => {
  return (
    <div className="p-4 text-center">
      <div className="flex items-center justify-center gap-1.5 text-slate-800">
        <Icon size={14} />
        <span className="text-sm font-bold">{value}</span>
      </div>

      <p className="mt-1 text-xs text-slate-400">{label}</p>
    </div>
  );
};

// ======================================================
// INPUT FIELD
// ======================================================

const InputField = ({
  label,
  required,
  type = "text",
  value,
  onChange,
  placeholder,
  min,
  suffix,
}) => {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold text-slate-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>

      <div className="relative">
        <input
          type={type}
          min={min}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 ${
            suffix ? "pr-16" : ""
          }`}
        />

        {suffix && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
};

// ======================================================
// TOGGLE
// ======================================================

const ToggleBox = ({ checked, onChange, title, description, icon: Icon }) => {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition ${
        checked
          ? "border-emerald-200 bg-emerald-50"
          : "border-slate-200 bg-slate-50"
      }`}
    >
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-xl ${
          checked
            ? "bg-emerald-100 text-emerald-600"
            : "bg-slate-200 text-slate-500"
        }`}
      >
        <Icon size={21} />
      </div>

      <div className="flex-1">
        <p className="font-bold text-slate-800">{title}</p>

        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </div>

      <div
        className={`h-6 w-11 rounded-full p-1 transition ${
          checked ? "bg-emerald-500" : "bg-slate-300"
        }`}
      >
        <div
          className={`h-4 w-4 rounded-full bg-white shadow transition ${
            checked ? "translate-x-5" : ""
          }`}
        />
      </div>
    </button>
  );
};

export default PracticePricing;
