import useCurrentUser from "../../hooks/useCurrentUser";

const Dashboard = () => {
  const { user, loading } = useCurrentUser();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-10">
      <div className="rounded-3xl bg-white p-10 shadow-lg">
        <h1 className="text-4xl font-bold">Welcome {user?.fullName} 👋</h1>

        <p className="mt-3">{user?.email}</p>

        <p className="mt-2">{user?.phone}</p>

        <p className="mt-2 capitalize">{user?.role}</p>
      </div>
    </div>
  );
};

export default Dashboard;
