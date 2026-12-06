// TEMPORARY page: shows every design building block in one place so we can check the look.
// Visit /styleguide while the dev server is running. Delete before launch.
import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

export const metadata: Metadata = { title: "Style guide" };

const colours = [
  { name: "Background", token: "bg-background", hex: "#0B0B0F" },
  { name: "Surface", token: "bg-surface", hex: "#15151C" },
  { name: "Surface raised", token: "bg-surface-raised", hex: "#1D1D26" },
  { name: "Line", token: "bg-line", hex: "#2A2A35" },
  { name: "Muted", token: "bg-muted", hex: "#8E8E9C" },
  { name: "Foreground", token: "bg-foreground", hex: "#EDEDF2" },
  { name: "Accent", token: "bg-accent", hex: "#E8B04B" },
];

function Label({ children }: { children: React.ReactNode }) {
  return <p className="font-mono text-small uppercase tracking-widest text-muted">{children}</p>;
}

export default function StyleGuide() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-12 px-4 py-12">
      <header className="flex flex-col gap-2">
        <Label>Temporary</Label>
        <h1 className="text-title font-semibold tracking-tight">Style guide</h1>
        <p className="text-muted">The building blocks every screen is made from.</p>
      </header>

      <section className="flex flex-col gap-4">
        <Label>Colours</Label>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {colours.map((c) => (
            <div key={c.name} className="flex flex-col gap-1.5">
              <div className={`h-14 rounded-field border border-line ${c.token}`} />
              <span className="text-small font-medium">{c.name}</span>
              <span className="font-mono text-small text-muted">{c.hex}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <Label>Text sizes</Label>
        <p className="text-countdown font-semibold text-accent tabular-nums">6</p>
        <p className="text-title font-semibold tracking-tight">Priya&apos;s birthday</p>
        <p className="text-heading font-semibold">Priya</p>
        <p className="text-body">Order by Tuesday for delivery in time.</p>
        <p className="text-small text-muted">Sister · Turns 30</p>
      </section>

      <section className="flex flex-col gap-4">
        <Label>Buttons</Label>
        <div className="flex flex-wrap gap-3">
          <Button>Gift</Button>
          <Button variant="secondary">Wish</Button>
          <Button disabled>Disabled</Button>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <Label>Cards</Label>
        <Card>
          <Label>Who&apos;s next</Label>
          <p className="mt-1 text-countdown font-semibold text-accent tabular-nums">
            6<span className="ml-1.5 text-body font-medium tracking-normal text-muted">days</span>
          </p>
          <p className="mt-2 text-heading font-semibold">Priya</p>
          <p className="text-small text-muted">Birthday · Sister · Sat 12 Dec</p>
        </Card>
        <Card variant="plain">
          <p className="text-heading font-semibold">Plain card</p>
          <p className="text-small text-muted">For lists, so the gold glow stays special.</p>
        </Card>
      </section>

      <section className="flex flex-col gap-4">
        <Label>Inputs</Label>
        <Input label="Name" placeholder="e.g. Priya" />
        <Input label="Birthday" placeholder="12 December" hint="Year is optional." />
      </section>
    </main>
  );
}
