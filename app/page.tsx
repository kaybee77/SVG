import { SvgGenerator } from "@/components/svg-generator";

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-slate-100 px-5 py-8 text-slate-950 dark:bg-slate-950 dark:text-white sm:px-8 lg:px-12">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(6,182,212,0.28),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(99,102,241,0.2),transparent_30%)]" />
      <div className="mx-auto max-w-7xl">
        <SvgGenerator />
      </div>
    </main>
  );
}
