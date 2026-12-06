import { HomeSummary } from "./HomeSummary";

// Temporary home page. The real home screen ("who's next", Wish / Gift) comes in step 9.
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-title font-semibold tracking-tight">Birthday &amp; Gifting App</h1>
      <HomeSummary />
    </main>
  );
}
