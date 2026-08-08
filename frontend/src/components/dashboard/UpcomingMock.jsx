import { Calendar, Clock, ArrowRight } from "lucide-react";

const UpcomingMock = () => {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-lg">
      <h2 className="text-2xl font-bold text-slate-800">Upcoming Mock Test</h2>

      <div className="mt-6 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
        <h3 className="text-xl font-bold">NEET Grand Mock Test</h3>

        <div className="mt-5 space-y-3">
          <div className="flex items-center gap-3">
            <Calendar size={18} />
            Sunday, 10 August
          </div>

          <div className="flex items-center gap-3">
            <Clock size={18} />
            09:00 AM
          </div>
        </div>

        <button className="mt-6 flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-blue-700">
          View Details
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
};

export default UpcomingMock;
