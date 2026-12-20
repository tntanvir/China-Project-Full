import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  Factory,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { WhatsAppIcon } from "@/components/ui/SocialLinksBar";

interface OfficeLocation {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  hours: string;
  mapEmbedUrl: string;
  mapExternalUrl: string;
  highlights: string[];
  icon: "factory" | "office";
}

const OFFICE_LOCATIONS: OfficeLocation[] = [
  {
    id: "wuping-factory",
    badge: "Manufacturing Headquarters",
    title: "Wuping Factory Headquarters",
    subtitle: "Wuping Feitian Electronic Technology Co., Ltd.",
    address:
      "Yanqian Industrial Cluster, Wuping County, Longyan City, Fujian Province, China",
    phone: "+86 189 2742 6587",
    whatsapp: "+8613270595743",
    email: "ft-osr@feitianpcb.com",
    hours: "Mon – Sat, 9:00 AM – 6:00 PM (CST)",
    mapEmbedUrl:
      "https://maps.google.com/maps?q=Yanqian+Industrial+Cluster,+Wuping+County,+Longyan,+Fujian,+China&t=&z=13&ie=UTF8&iwloc=&output=embed",
    mapExternalUrl:
      "https://www.google.com/maps/search/?api=1&query=Yanqian+Industrial+Cluster+Wuping+County+Longyan+Fujian+China",
    highlights: [
      "15,000 m² Campus (3 Buildings)",
      "100,000 m² Monthly Capacity",
      "IATF 16949 & ISO 9001 Audited",
    ],
    icon: "factory",
  },
  {
    id: "shenzhen-office",
    badge: "Global Operations Hub",
    title: "Shenzhen International Office",
    subtitle: "Sales, CAM Coordination & Export Desk",
    address:
      "Fenghuang Zhi Gu, Country Garden, Tie Zai Road, Xixiang Street, Baoan District, Shenzhen, China",
    phone: "+86 189 2742 6587",
    whatsapp: "+8613270595743",
    email: "ft-osr@feitianpcb.com / support@ftpcb.com",
    hours: "Mon – Sat, 9:00 AM – 6:00 PM (CST)",
    mapEmbedUrl:
      "https://maps.google.com/maps?q=Xixiang+Street,+Baoan+District,+Shenzhen,+Guangdong,+China&t=&z=13&ie=UTF8&iwloc=&output=embed",
    mapExternalUrl:
      "https://www.google.com/maps/search/?api=1&query=Fenghuang+Zhi+Gu+Country+Garden+Tie+Zai+Road+Xixiang+Street+Baoan+District+Shenzhen+China",
    highlights: [
      "International Sales & Account Desk",
      "CAM Engineering & DFM Coordination",
      "Global Logistics & Express Dispatch",
    ],
    icon: "office",
  },
];

const CONTACT_CHANNELS = [
  {
    title: "Official Email Desk",
    value: "ft-osr@feitianpcb.com",
    secondary: "support@ftpcb.com",
    note: "Send Gerber files, BOMs, quote requests, or factory visit inquiries.",
    href: "mailto:ft-osr@feitianpcb.com",
    actionLabel: "Send Email",
    icon: Mail,
  },
  {
    title: "Phone & WhatsApp Line",
    value: "+86 189 2742 6587",
    secondary: "WhatsApp: +8613270595743",
    note: "Reach our sales and engineering coordinators directly during CST business hours.",
    href: "https://wa.me/8613270595743",
    actionLabel: "Chat on WhatsApp",
    icon: Phone,
  },
  {
    title: "Factory Audits & Visits",
    value: "Scheduled Customer Tours",
    secondary: "Wuping, Fujian & Baoan, Shenzhen",
    note: "Book an in-person facility inspection, cleanroom walkthrough, or engineering meeting.",
    href: "/contact/support-team",
    actionLabel: "Meet Support Team",
    icon: ShieldCheck,
  },
];

export const metadata: Metadata = {
  title: "FT PCB Office Address | Wuping Factory & Shenzhen Office",
  description:
    "Find FT PCB office and factory addresses in Wuping (Longyan, Fujian) and Baoan District (Shenzhen). View interactive maps, directions, phone, email, and WhatsApp contacts.",
  keywords: [
    "FT PCB Office Address",
    "Wuping Feitian Factory Address",
    "FT PCB Shenzhen Office",
    "PCB Manufacturer China Address",
    "Yanqian Industrial Cluster Wuping",
    "Xixiang Street Baoan Shenzhen",
  ],
};

export default function OfficeAddressPage() {
  return (
    <main className="premium-shell min-h-screen pb-24">
      {/* Breadcrumb Bar */}
      <div className="border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <nav className="premium-container flex items-center gap-2 py-4 text-xs font-semibold text-muted-foreground sm:text-sm">
          <Link href="/" className="transition hover:text-primary">
            Home
          </Link>
          <ChevronRight className="h-4 w-4 shrink-0" />
          <Link href="/contact" className="transition hover:text-primary">
            Contact
          </Link>
          <ChevronRight className="h-4 w-4 shrink-0" />
          <span className="truncate text-foreground">FT PCB Office Address</span>
        </nav>
      </div>

      {/* 2-Column Executive Hero Card */}
      <section className="premium-container pt-8 sm:pt-12">
        <div className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-card via-card to-emerald-500/[0.06] p-6 shadow-xl sm:p-10 lg:p-12">
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-teal-500/10 blur-3xl" />

          <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
            {/* Left Copy & Actions */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                <MapPin className="h-3.5 w-3.5" />
                <span>Wuping &amp; Shenzhen Hubs</span>
              </div>

              <div className="space-y-3">
                <h1 className="text-3xl font-black tracking-tight text-foreground sm:text-5xl lg:leading-[1.08]">
                  FT PCB{" "}
                  <span className="text-emerald-600 dark:text-emerald-400">
                    Office Address
                  </span>
                </h1>
                <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Visit Wuping Feitian Electronic Technology Co., Ltd. across our 15,000 m²
                  manufacturing headquarters in Wuping, Fujian and our international operations
                  office in Baoan District, Shenzhen.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  asChild
                  size="lg"
                  className="rounded-full bg-[#25D366] px-6 font-bold text-white shadow-md shadow-[#25D366]/20 hover:bg-[#1fb857]"
                >
                  <a
                    href="https://wa.me/8613270595743"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <WhatsAppIcon className="mr-2 h-4 w-4" />
                    Chat on WhatsApp
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="rounded-full px-6 font-bold"
                >
                  <Link href="/pcb-quote">
                    Request Instant Quote
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="ghost"
                  size="lg"
                  className="rounded-full px-5 font-bold text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300"
                >
                  <Link href="/contact/support-team">Support Team</Link>
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs font-semibold text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Factory className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  15,000 m² Wuping Factory
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  Baoan Shenzhen Office
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  Mon–Sat (CST)
                </span>
              </div>
            </div>

            {/* Right Facility Photo Card */}
            <Card className="overflow-hidden rounded-3xl border border-border/80 bg-background/90 p-3 shadow-lg">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-muted">
                <Image
                  src="/images/categories/about-ft-pcb/company-profile.jpg"
                  alt="FT PCB Wuping Manufacturing Headquarters & Office Campus"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover"
                />
              </div>
              <div className="flex items-center justify-between gap-3 px-2 pt-3 pb-1">
                <div className="min-w-0">
                  <p className="truncate text-sm font-black text-foreground">
                    FT PCB Manufacturing Campus
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    Wuping County, Longyan, Fujian &amp; Baoan, Shenzhen
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  Direct Factory
                </span>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Two Location Cards with Embedded Interactive Google Maps */}
      <section className="premium-container pt-12 sm:pt-16">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
              Locations &amp; Maps
            </p>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-foreground sm:text-3xl">
              Factory Headquarters &amp; Shenzhen Office
            </h2>
          </div>
          <p className="max-w-md text-sm text-muted-foreground">
            Explore our live interactive maps below or open directions directly in Google Maps.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {OFFICE_LOCATIONS.map((loc) => {
            const LocationIcon = loc.icon === "factory" ? Factory : Building2;
            return (
              <Card
                key={loc.id}
                id={loc.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-border/80 bg-card/95 p-0 shadow-lg transition hover:border-emerald-500/40"
              >
                {/* Embedded Interactive Map */}
                <div className="relative h-72 w-full border-b border-border/70 bg-muted">
                  <iframe
                    src={loc.mapEmbedUrl}
                    title={`${loc.title} Google Map`}
                    className="h-full w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>

                {/* Location Details */}
                <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        <LocationIcon className="h-3.5 w-3.5" />
                        {loc.badge}
                      </span>
                      <a
                        href={loc.mapExternalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                      >
                        Open in Google Maps
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>

                    <div>
                      <h3 className="text-2xl font-black tracking-tight text-foreground">
                        {loc.title}
                      </h3>
                      <p className="mt-0.5 text-xs font-semibold text-muted-foreground">
                        {loc.subtitle}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-border/70 bg-muted/40 p-4 text-sm leading-relaxed text-foreground">
                      <div className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>{loc.address}</span>
                      </div>
                    </div>

                    <div className="grid gap-2.5 text-xs text-muted-foreground sm:grid-cols-2">
                      <div className="flex items-center gap-2 rounded-xl bg-muted/50 px-3 py-2">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span className="truncate font-mono text-foreground">{loc.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 rounded-xl bg-muted/50 px-3 py-2">
                        <WhatsAppIcon className="h-3.5 w-3.5 shrink-0 text-[#25D366]" />
                        <span className="truncate font-mono text-foreground">{loc.whatsapp}</span>
                      </div>
                      <div className="flex items-center gap-2 rounded-xl bg-muted/50 px-3 py-2 sm:col-span-2">
                        <Mail className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span className="truncate font-mono text-foreground">{loc.email}</span>
                      </div>
                      <div className="flex items-center gap-2 rounded-xl bg-muted/50 px-3 py-2 sm:col-span-2">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-foreground">{loc.hours}</span>
                      </div>
                    </div>

                    <ul className="space-y-1.5 pt-1">
                      {loc.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-center gap-2 text-xs font-semibold text-foreground/90 sm:text-sm"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex flex-col gap-2.5 border-t border-border/70 pt-5 sm:flex-row">
                    <Button
                      asChild
                      className="flex-1 rounded-xl bg-emerald-600 font-bold text-white hover:bg-emerald-500"
                    >
                      <a
                        href={loc.mapExternalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MapPin className="mr-2 h-4 w-4" />
                        Get Directions
                      </a>
                    </Button>
                    <Button asChild variant="outline" className="flex-1 rounded-xl font-bold">
                      <a href={`mailto:ft-osr@feitianpcb.com?subject=Visit%20-%20${encodeURIComponent(loc.title)}`}>
                        <Mail className="mr-2 h-4 w-4" />
                        Schedule Visit
                      </a>
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Direct Contact Channels Strip */}
      <section className="premium-container pt-14 sm:pt-16">
        <div className="grid gap-5 md:grid-cols-3">
          {CONTACT_CHANNELS.map((channel) => {
            const Icon = channel.icon;
            const isExternal = channel.href.startsWith("http");
            return (
              <Card
                key={channel.title}
                className="flex flex-col justify-between rounded-2xl border border-border/80 bg-card/90 p-6 shadow-xs transition hover:border-emerald-500/40 hover:shadow-md"
              >
                <div>
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-black text-foreground">{channel.title}</h3>
                  <p className="mt-1.5 break-all text-sm font-bold text-emerald-700 dark:text-emerald-400">
                    {channel.value}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-muted-foreground">
                    {channel.secondary}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {channel.note}
                  </p>
                </div>

                <div className="mt-5 border-t border-border/60 pt-4">
                  {channel.href.startsWith("/") ? (
                    <Link
                      href={channel.href}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                    >
                      <span>{channel.actionLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <a
                      href={channel.href}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                    >
                      <span>{channel.actionLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Bottom Factory Visit & Quote CTA */}
      <section className="premium-container pt-14 sm:pt-16">
        <Card className="overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 p-8 text-white shadow-xl sm:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
                <Factory className="h-3.5 w-3.5" />
                <span>Direct Manufacturer</span>
              </div>
              <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
                Planning a Factory Audit or Need a Fast PCB Quote?
              </h2>
              <p className="text-sm leading-relaxed text-emerald-100/85 sm:text-base">
                Send us your preferred date for a Wuping or Shenzhen visit, or upload your Gerber
                files online for instant pricing and free DFM verification.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
              <Button
                asChild
                size="lg"
                className="rounded-full bg-emerald-500 px-7 font-black text-slate-950 hover:bg-emerald-400"
              >
                <Link href="/pcb-quote">
                  Get Instant Quote
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full border-white/25 bg-white/5 px-7 font-bold text-white hover:bg-white/15 hover:text-white"
              >
                <Link href="/contact">Send Contact Form</Link>
              </Button>
            </div>
          </div>
        </Card>
      </section>
    </main>
  );
}
