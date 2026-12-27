export default function Loading() {
  return (
    <div className="min-h-screen bg-north-bg px-5 md:px-12 pt-28 mx-auto max-w-[1440px]" aria-busy="true" aria-label="Loading page">
      <div className="h-10 w-56 rounded-xl bg-north-surface-2 animate-pulse mb-8" />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {[0,1,2,3,4,5].map(i => <div key={i} className="h-64 rounded-2xl bg-north-surface-2 animate-pulse" />)}
      </div>
    </div>
  );
}
