import { useEffect, useState } from "react";
import { api } from "../../api/axios.js";

const Profile = () => {
  const [loading, setLoading] = useState(true);
  
  const [userDetails, setUserDetails] = useState({
  name: "",
  branch: "",
  yograd: "",
});


  const fetchProfile = async () => {
    try {
      const response = await api.get("/user/profile");
      setUserDetails(response.data);
    } catch (err) {
      console.log(err.message);
    } finally {
      setLoading(false);
    }
  }
useEffect(() => {
  fetchProfile();
}, []);

  if (loading) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-slate-950 text-slate-100">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-700 border-t-indigo-400" />
        <p role="status" className="animate-pulse text-lg font-bold text-white">
          Loading...
        </p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 text-slate-100">
      <section className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-8 shadow-2xl shadow-black/30">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-indigo-400">
          Profile
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">
          {userDetails.name}
        </h1>

        <dl className="mt-8 divide-y divide-white/10">
          <div className="flex items-center justify-between gap-4 py-4">
            <dt className="text-sm text-slate-400">Branch</dt>
            <dd className="font-medium text-slate-100">{userDetails.branch}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-4">
            <dt className="text-sm text-slate-400">Year of graduation</dt>
            <dd className="font-medium text-slate-100">
              {userDetails.yograd}
            </dd>
          </div>
        </dl>
        <button
          type="button"
          className="mt-6 w-full rounded-lg bg-indigo-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-400/30"
          onClick={fetchProfile}
        >
          Get Profile
        </button>
      </section>
    </main>
  );
};

export default Profile;
