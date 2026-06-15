// File: app/page.tsx

import { headers } from "next/headers";
import Image from "next/image";
import UserGlobe from "./components/UserGlobe";
import { getCountryGreeting } from "../lib/country-greetings";
import {
  resolveEdgeCoordinates,
  resolveUserCoordinates,
} from "../lib/locations";

type Signal = {
  label: string;
  value: string;
  source: string;
  highlight?: boolean;
};

function StatRow({ label, value, source, highlight }: Signal) {
  return (
    <div className="flex items-start justify-between gap-4 py-4 border-b border-bunny-sky last:border-0">
      <div className="min-w-0">
        <p className="text-xs text-bunny-navy/50 uppercase tracking-wider font-semibold mb-1">
          {label}
        </p>
        <p className="text-xs text-bunny-navy/40 font-mono">{source}</p>
      </div>
      <p
        className={`text-lg font-bold shrink-0 text-right break-all ${
          highlight ? "text-bunny-stat" : "text-bunny-navy capitalize"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

export default async function Home() {
  const headersList = await headers();

  const country = headersList.get("x-country") || "unknown";
  const state = headersList.get("x-state") || "—";
  const device = headersList.get("x-device") || "desktop";
  const edgeZone = headersList.get("x-edge-zone") || "—";
  const clientIp = headersList.get("x-client-ip") || "—";

  const greeting = getCountryGreeting(country);
  const location =
    state !== "—" ? `${country.toUpperCase()} · ${state}` : country.toUpperCase();

  const userCoords = resolveUserCoordinates(country, state);
  const edgeCoords = resolveEdgeCoordinates(edgeZone);

  const signals: Signal[] = [
    {
      label: "Country",
      value: country.toUpperCase(),
      source: "cdn-requestcountrycode → x-country",
      highlight: true,
    },
    {
      label: "State / Region",
      value: state,
      source: "cdn-requeststatecode → x-state",
    },
    {
      label: "Device",
      value: device,
      source: "cdn-mobiledevice → x-device",
      highlight: true,
    },
    {
      label: "Edge POP",
      value: edgeZone,
      source: "cdn-serverzone → x-edge-zone",
      highlight: true,
    },
    {
      label: "Client IP",
      value: clientIp,
      source: "x-real-ip → x-client-ip",
    },
  ];

  return (
    <main className="min-h-screen flex flex-col">
      <header className="border-b border-bunny-sky bg-white">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image
              src="https://bunny.net/static/bunnynet-dark-d6a41260b1e4b665cb2dc413e3eb84ca.svg"
              alt="bunny.net"
              width={120}
              height={28}
              className="h-7 w-auto"
              priority
            />
            <span className="hidden sm:inline text-xs font-medium text-bunny-navy/60 border-l border-bunny-sky pl-3">
              Edge Scripting Demo
            </span>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-bunny-orange/15 text-bunny-orange capitalize">
            {device}
          </span>
        </div>
      </header>

      <section className="bg-bunny-hero text-white">
        <div className="max-w-6xl mx-auto px-6 py-12 w-full">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4 leading-tight">
            {greeting},{" "}
            <span className="text-bunny-orange">glad you&apos;re here</span>.
          </h1>
          <p className="text-lg text-white/75 max-w-2xl leading-relaxed">
            Personalization signals were injected at the edge and forwarded to
            Magic Containers.
          </p>
        </div>
      </section>

      <section className="bg-bunny-section border-t border-bunny-sky flex-1">
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <div className="lg:sticky lg:top-8">
              <UserGlobe
                userLocation={userCoords}
                edgeLocation={edgeCoords}
                locationLabel={location}
                edgeLabel={edgeZone !== "—" ? edgeZone : undefined}
              />
            </div>

            <div className="rounded-xl border border-bunny-sky bg-white px-6 shadow-sm">
              <div className="py-5 border-b border-bunny-sky">
                <h2 className="text-lg font-semibold text-bunny-navy mb-1">
                  Your signals
                </h2>
                <p className="text-sm text-bunny-navy/60">
                  Read from CDN headers and passed to Next.js as{" "}
                  <code className="text-xs bg-bunny-sky/40 px-1.5 py-0.5 rounded">
                    x-*
                  </code>{" "}
                  headers.
                </p>
              </div>
              {signals.map((signal) => (
                <StatRow key={signal.label} {...signal} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-bunny-sky bg-bunny-navy-dark text-white/80">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <p className="text-sm font-mono text-center">
            Browser →{" "}
            <span className="text-bunny-orange">Pull Zone</span> (Edge Script) →{" "}
            <span className="text-bunny-orange">Magic Containers</span> (Next.js)
          </p>
        </div>
      </section>
    </main>
  );
}
