export default function LoadingVolunteerDashboard() {
  return (
    <main className="min-h-screen bg-slate-50 px-8 pt-28 text-slate-900 dark:bg-[#020617] dark:text-slate-100">
      <div className="mx-auto max-w-[1600px] animate-pulse">
        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-6">
          <div className="h-28 rounded-2xl bg-white dark:bg-slate-900 md:col-span-4" />
          <div className="h-28 rounded-2xl bg-white dark:bg-slate-900" />
          <div className="h-28 rounded-2xl bg-white dark:bg-slate-900" />
        </div>
        <div className="mb-8 h-11 rounded-full bg-white dark:bg-slate-900" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="h-72 rounded-2xl bg-white dark:bg-slate-900" />
          ))}
        </div>
      </div>
    </main>
  );
}
