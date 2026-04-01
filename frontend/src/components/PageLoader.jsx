function PageLoader({ label = "Loading..." }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 px-8 py-10 text-center shadow-panel backdrop-blur">
        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-teal-300/30 border-t-teal-300" />
        <p className="mt-4 text-sm text-slate-300">{label}</p>
      </div>
    </div>
  );
}

export default PageLoader;
