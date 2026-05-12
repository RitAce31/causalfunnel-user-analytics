import Script from "next/script";
import Link from "next/link";
import { ArrowLeft, BarChart3, Check, ShoppingCart, Sparkles } from "lucide-react";

const features = [
  "Real-time ceramic temperature control",
  "Reusable steel filter with zero paper waste",
  "Subscription-ready bean recommendations",
];

export default function DemoPage() {
  return (
    <>
      <Script src="/tracker.js" strategy="afterInteractive" />
      <main className="min-h-screen bg-[#f7f4ee] text-[#1b1d1f]">
        <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#42464d] hover:text-[#111318]"
          >
            <ArrowLeft className="size-4" />
            Dashboard
          </Link>
          <span className="rounded-full border border-[#d8d1c5] bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#6f675e]">
            Tracked demo
          </span>
        </header>

        <section className="mx-auto grid max-w-6xl gap-10 px-5 pb-16 pt-6 lg:grid-cols-[1fr_440px] lg:items-center">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#e6f2ef] px-3 py-1 text-sm font-semibold text-[#116452]">
              <Sparkles className="size-4" />
              New launch
            </p>
            <h1 className="max-w-3xl text-5xl font-semibold leading-[1.02] text-[#111318] sm:text-6xl">
              Ember Brew Studio
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-[#555b63]">
              A compact smart brewer for teams that want better coffee without
              turning the pantry into a science lab.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-[#111318] px-5 text-sm font-semibold text-white hover:bg-[#2b3036]">
                <ShoppingCart className="size-4" />
                Add to cart
              </button>
              <button className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-[#cfc7ba] bg-white px-5 text-sm font-semibold text-[#20242a] hover:bg-[#f1ede6]">
                Compare plans
              </button>
            </div>
          </div>

          <div className="rounded-lg border border-[#ded6c9] bg-white p-5 shadow-sm">
            <div className="aspect-[4/3] rounded-md bg-[linear-gradient(135deg,#252a30,#59636e_58%,#e0b870)] p-6 text-white">
              <div className="flex h-full flex-col justify-between rounded-md border border-white/20 p-5">
                <div>
                  <p className="text-sm font-medium text-white/75">Starter kit</p>
                  <p className="mt-2 text-3xl font-semibold">$149</p>
                </div>
                <div className="h-20 rounded-md bg-white/18 backdrop-blur" />
              </div>
            </div>
            <div className="mt-5 grid gap-3">
              {features.map((feature) => (
                <div key={feature} className="flex items-center gap-3 text-sm text-[#3b4047]">
                  <Check className="size-4 text-[#16775f]" />
                  {feature}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-[#ddd4c6] bg-white">
          <div className="mx-auto grid max-w-6xl gap-6 px-5 py-10 md:grid-cols-3">
            {[
              ["42%", "faster morning service"],
              ["18k", "cups tracked in beta"],
              ["4.8", "average team rating"],
            ].map(([value, label]) => (
              <button
                key={label}
                className="rounded-lg border border-[#e1ddd5] p-5 text-left hover:border-[#b8afa2] hover:bg-[#faf8f4]"
              >
                <span className="block text-3xl font-semibold text-[#111318]">{value}</span>
                <span className="mt-2 block text-sm text-[#666b72]">{label}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-14">
          <div className="flex flex-col gap-4 rounded-lg bg-[#172026] p-6 text-white sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold">See tracking in action</h2>
              <p className="mt-2 text-sm text-white/70">
                Every page load and click on this demo is sent to the dashboard.
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-white px-4 text-sm font-semibold text-[#172026] hover:bg-[#edf0f2]"
            >
              <BarChart3 className="size-4" />
              View dashboard
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
