import { Bot, Sparkles, Brain, ArrowRight } from "lucide-react";

const AIRecommendation = () => {
  return (
    <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-700 p-6 text-white shadow-xl">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-white/20 p-4 backdrop-blur">
          <Bot size={30} />
        </div>

        <div>
          <h2 className="text-2xl font-bold">AI Mentor</h2>

          <p className="text-white/80">Personalized recommendation</p>
        </div>
      </div>

      <div className="mt-8 rounded-2xl bg-white/10 p-5 backdrop-blur">
        <div className="flex items-center gap-3">
          <Sparkles />

          <h3 className="font-bold">Good Morning 👋</h3>
        </div>

        <p className="mt-4 leading-8 text-white/90">
          Based on your last 7 days performance, you should revise Organic
          Chemistry today and solve at least 50 Physics numerical questions.
        </p>
      </div>

      <div className="mt-6 space-y-4">
        <div className="flex items-center gap-3">
          <Brain />

          <span>Revise Organic Chemistry</span>
        </div>

        <div className="flex items-center gap-3">
          <Brain />

          <span>Solve 50 Physics Numericals</span>
        </div>

        <div className="flex items-center gap-3">
          <Brain />

          <span>Biology Mock Test</span>
        </div>
      </div>

      <div className="mt-8 rounded-2xl bg-white/15 p-5">
        <h3 className="font-semibold">Estimated Improvement</h3>

        <h1 className="mt-2 text-5xl font-black">+22 Marks</h1>
      </div>

      <button className="mt-8 flex w-full items-center justify-center gap-3 rounded-2xl bg-white py-4 font-bold text-indigo-700 transition hover:scale-[1.02]">
        Generate New Plan
        <ArrowRight size={18} />
      </button>
    </div>
  );
};

export default AIRecommendation;
