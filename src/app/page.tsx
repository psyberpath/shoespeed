import HomeTabs from "@/components/HomeTabs";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pt-5 pb-10">
      <header className="mb-4">
        <p className="font-mono-tab text-xs font-medium tracking-[0.08em] text-cognac uppercase">
          Live today
        </p>
        <h1 className="font-heading mt-1 text-[2rem] leading-[1.05] font-bold text-ink">
          Shoe Speed Hangout
        </h1>
        <p className="mt-1.5 text-sm text-stone-warm">
          Welcome in. Check yourself in, then tell the workbench what to do with your shoes.
        </p>
      </header>

      <HomeTabs />
    </main>
  );
}
