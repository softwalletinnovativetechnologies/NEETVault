import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles, Target, CheckCircle2 } from "lucide-react";

import questionService from "../../../services/questionService";
import upscPracticeService from "../../../services/upscPracticeService";
import { useAuth } from "../../../contexts/AuthContext";
import { EXAM_CONFIG } from "../../../config/examConfig";

const Practice = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const activeExamCode = user?.activeExam?.code || "NEET_UG";
  const config = EXAM_CONFIG[activeExamCode] || EXAM_CONFIG.NEET_UG;
  const subjects = config.subjects;

  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadQuestionCounts = async () => {
      try {
        setLoading(true);
        if (activeExamCode === "UPSC_CSE") {
          const response = await upscPracticeService.getSubjectPracticeCounts("PRELIMS_PRACTICE");
          const data = response?.data || [];
          const updatedCounts = {};
          data.forEach((item) => {
            updatedCounts[item.subject] = item.count;
          });
          setCounts(updatedCounts);
        } else {
          const results = await Promise.all(
            subjects.map(async (subject) => {
              const response = await questionService.getPracticeQuestions({
                subject: subject.name,
                limit: 1,
              });
              return {
                subject: subject.name,
                count: response?.data?.totalQuestions || 0,
              };
            })
          );
          const updatedCounts = {};
          results.forEach((item) => {
            updatedCounts[item.subject] = item.count;
          });
          setCounts(updatedCounts);
        }
      } catch (error) {
        console.error("Practice questions loading failed:", error);
      } finally {
        setLoading(false);
      }
    };
    loadQuestionCounts();
  }, [subjects, activeExamCode]);

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#082B36] via-[#073D45] to-[#087E70] p-10 text-white shadow-xl">
        <div className="relative max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-black/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
            <Sparkles size={15} />
            Daily Question Practice
          </div>
          <h1 className="mt-5 text-5xl font-black tracking-tight">
            Build your {config.title} <br />
            <span className="text-[#63E6B7]">preparation through practice.</span>
          </h1>
          <p className="mt-5 text-[15px] leading-7 text-white/80">
            {config.description}
          </p>
          <div className="mt-6 flex gap-4">
            <div className="flex items-center gap-2 rounded-full bg-black/20 px-4 py-2 text-sm text-white">
              <Target size={16} /> Chapter-wise practice
            </div>
            <div className="flex items-center gap-2 rounded-full bg-black/20 px-4 py-2 text-sm text-white">
              <CheckCircle2 size={16} /> Instant explanations
            </div>
          </div>
        </div>
      </section>

      <section>
        <p className="text-xs font-bold uppercase tracking-widest text-[#10B98A]">CHOOSE YOUR SUBJECT</p>
        <h2 className="mt-2 text-[27px] font-bold text-[#101C32]">What do you want to practice?</h2>
        <p className="mt-1 text-[13px] text-[#718096]">Select a subject to continue with chapter-wise question practice.</p>
        <div className="mt-8 grid grid-cols-3 gap-5">
          {subjects.map((subject) => {
            const Icon = subject.icon;
            return (
              <button
                key={subject.name}
                type="button"
                onClick={() => navigate(`/questions/practice/${subject.paperCode}`)}
                className="group flex flex-col overflow-hidden rounded-[24px] border border-[#E2E8F0] bg-white text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className={`relative bg-gradient-to-br ${subject.gradient} h-[185px] p-6 text-white`}>
                  <div className="flex items-center justify-between">
                    <div className="flex h-[50px] w-[50px] items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
                      <Icon size={24} />
                    </div>
                    <span className="rounded-full bg-white/20 px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
                      {subject.short}
                    </span>
                  </div>
                  <h3 className="mt-6 text-[21px] font-bold">{subject.name}</h3>
                  <p className="mt-1 text-[13px] text-white/90">{subject.description}</p>
                </div>
                <div className="flex h-[90px] flex-1 items-center justify-between px-6">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#718096]">Available Practice</p>
                    <p className="mt-0.5 text-[18px] font-bold text-[#101C32]">
                      {loading ? "Loading..." : `${counts[subject.name] ?? 0}`}
                    </p>
                  </div>
                  <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full bg-[#F5F8F7] text-[#718096] transition group-hover:bg-[#10B98A] group-hover:text-white">
                    <ArrowRight size={20} />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Practice;
