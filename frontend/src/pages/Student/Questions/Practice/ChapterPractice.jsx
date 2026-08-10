import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

const ChapterPractice = () => {
  const { subject } = useParams();

  const navigate = useNavigate();

  useEffect(() => {
    if (subject) {
      navigate(`/questions/practice/${encodeURIComponent(subject)}`, {
        replace: true,
      });
    } else {
      navigate("/questions/practice", {
        replace: true,
      });
    }
  }, [subject, navigate]);

  return (
    <div className="flex min-h-[500px] items-center justify-center">
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-600" />

        <p className="mt-4 text-sm font-bold text-slate-500">
          Opening subject practice...
        </p>
      </div>
    </div>
  );
};

export default ChapterPractice;
