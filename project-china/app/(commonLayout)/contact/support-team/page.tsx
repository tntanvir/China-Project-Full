import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileCheck2,
  Globe2,
  Headphones,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { WhatsAppIcon } from "@/components/ui/SocialLinksBar";
import SupportTeamActions from "@/components/module/Contact/SupportTeamActions";

interface SupportMember {
  id: string;
  code: string;
  name: string;
  role: string;
  focusLabel: string;
  company: string;
  email: string;
  whatsapp: string;
  whatsappHref: string;
  image: string;
  imageAlt: string;
  summary: string;
  responsibilities: string[];
}

const SUPPORT_MEMBERS: SupportMember[] = [
  {
    id: "finance-department",
    code: "FT-FIN-01",
    name: "Finance Department",
    role: "Order Settlement, Invoicing & Export Billing",
    focusLabel: "Invoices & Payments",
    company: "Wuping Feitian Electronic Technology Co., Ltd.",
    email: "ft-osr@feitianpcb.com",
    whatsapp: "+8613270595743",
    whatsappHref: "https://wa.me/8613270595743",
    image: "/suport_Team/WhatsApp Image 2026-11-30 at 5.49.45 PM.jpeg?v=20261216",
    imageAlt: "Finance Department - Wuping Feitian Electronic Technology Co., Ltd.",
    summary:
      "Supports global customers with proforma and commercial invoices, wire transfer verification, multi-currency payment confirmation, and export clearance paperwork.",
    responsibilities: [
      "Proforma & Commercial Invoicing",
      "Payment & Wire Transfer Verification",
      "Export Clearance & Customs Records",
    ],
  },
  {
    id: "alin",
    code: "FT-REP-02",
    name: "Alin",
    role: "Company Representative",
    focusLabel: "Quotes & Account Care",
    company: "Wuping Feitian Electronic Technology Co., Ltd.",
    email: "ft-osr@feitianpcb.com",
    whatsapp: "+8613270595743",
    whatsappHref: "https://wa.me/8613270595743",
    image: "/suport_Team/WhatsApp Image 2026-11-30 at 5.49.46 PM.jpeg?v=20261216",
    imageAlt: "Alin, Company Representative - Wuping Feitian Electronic Technology Co., Ltd.",
    summary:
      "Dedicated international representative helping hardware engineers and sourcing teams with custom PCB & PCBA quotations, production updates, and timely delivery follow-up.",
    responsibilities: [
      "Custom PCB & PCBA Quotations",
      "Order Status & Dispatch Tracking",
      "Direct International Client Support",
    ],
  },
  {
    id: "weilin",
    code: "FT-REP-03",
    name: "Weilin",
    role: "Company Representative",
    focusLabel: "Gerber & CAM Coordination",
    company: "Wuping Feitian Electronic Technology Co., Ltd.",
    email: "ft-osr@feitianpcb.com",
    whatsapp: "+8613270595743",
    whatsappHref: "https://wa.me/8613270595743",
    image: "/suport_Team/WhatsApp Image 2026-11-30 at 5.49.46 PMd.jpeg?v=20261216",
    imageAlt: "Weilin, Company Representative - Wuping Feitian Electronic Technology Co., Ltd.",
    summary:
      "Works closely with our 45+ CAM engineers to coordinate Gerber and BOM pre-checks, surface finish selection, and rapid turnaround from prototype to volume production.",
    responsibilities: [
      "Gerber & BOM Pre-Check Routing",
      "CAM Engineering Coordination",
      "Prototype to Mass Production Support",
    ],
  },
];

const SUPPORT_CHANNELS = [
  {
    title: "Official Email Desk",
    value: "ft-osr@feitianpcb.com",
    secondary: "support@ftpcb.com",
    note: "Send Gerber ZIPs, BOM spreadsheets, or billing documents directly.",
    href: "mailto:ft-osr@feitianpcb.com",
    actionLabel: "Write an Email",
    icon: Mail,
  },
  {
    title: "WhatsApp Direct Line",
    value: "+86 132 7059 5743",
    secondary: "Direct Factory Desk",
    note: "Fast real-time messaging for urgent orders and live status checks.",
    href: "https://wa.me/8613270595743",
    actionLabel: "Open WhatsApp",
    icon: Phone,
  },
  {
    title: "Factory & Shenzhen Hubs",
    value: "Wuping, Fujian & Baoan, Shenzhen",
    secondary: "Mon – Sat Service Hours",
    note: "Integrated R&D, CAM engineering, and manufacturing coordination.",
    href: "/contact/office-address",
    actionLabel: "View Office Addresses",
    icon: MapPin,
  },
];

export const metadata: Metadata = {
  title: "Support Team | Wuping Feitian Electronic Technology Co., Ltd. (FT PCB)",
  description:
    "Connect directly with the FT PCB support team — Finance Department, Alin, and Weilin at Wuping Feitian Electronic Technology Co., Ltd. via email and WhatsApp.",
  keywords: [
    "FT PCB Support Team",
    "Wuping Feitian Support",
    "Alin Feitian PCB",
    "Weilin Feitian PCB",
    "PCB Finance Department",
    "ft-osr@feitianpcb.com",
  ],
};

export default function SupportTeamPage() {
  return (
    <main className="premium-shell min-h-screen scroll-smooth pb-24">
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
          <span className="truncate text-foreground">Support Team</span>
        </nav>
      </div>

      {/* Asymmetric Executive Hero Card */}
      <section className="premium-container pt-8 sm:pt-10">
        <div className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-card via-card to-emerald-500/[0.06] p-6 shadow-xl sm:p-10 lg:p-12">
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-teal-500/10 blur-3xl" />

          <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
            {/* Left Value Prop & CTAs */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Direct Factory Support · Mon–Sat</span>
              </div>

              <div className="space-y-3">
                <h1 className="text-3xl font-black tracking-tight text-foreground sm:text-5xl lg:leading-[1.08]">
                  Direct Factory Support,{" "}
                  <span className="text-emerald-600 dark:text-emerald-400">
                    Faster PCB Delivery.
                  </span>
                </h1>
                <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Connect directly with Wuping Feitian Electronic Technology Co., Ltd. — work with
                  our dedicated representatives and finance specialists for fast quotes, billing,
                  and CAM engineering coordination with zero middleman delay.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  asChild
                  size="lg"
                  className="rounded-full bg-[#25D366] px-7 font-bold text-white shadow-md shadow-[#25D366]/20 hover:bg-[#1fb857]"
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
                <Button asChild variant="outline" size="lg" className="rounded-full px-7 font-bold">
                  <Link href="/pcb-quote">
                    Request Instant Quote
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs font-semibold text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  2-Hour CAM & Quote Review
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  50+ Countries Served
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  IATF 16949 & ISO 9001 Certified
                </span>
              </div>
            </div>

            {/* Right Interactive Quick-Connect Directory Panel */}
            <div className="rounded-2xl border border-border/80 bg-background/85 p-5 shadow-lg backdrop-blur-md">
              <div className="mb-4 flex items-center justify-between border-b border-border/60 pb-3">
                <div className="flex items-center gap-2">
                  <Headphones className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-xs font-black uppercase tracking-wider text-foreground">
                    Quick Specialist Directory
                  </span>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  3 Specialists
                </span>
              </div>

              <div className="space-y-2.5">
                {SUPPORT_MEMBERS.map((member, index) => (
                  <a
                    key={member.id}
                    href={`#${member.id}`}
                    className="group/item flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-card/90 px-3.5 py-3 transition hover:border-emerald-500/50 hover:bg-emerald-500/[0.06]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 font-mono text-xs font-black text-emerald-700 dark:text-emerald-300">
                        0{index + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-foreground">
                          {member.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {member.focusLabel}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition group-hover/item:translate-x-0.5 group-hover/item:-translate-y-0.5 group-hover/item:text-emerald-600 dark:group-hover/item:text-emerald-400" />
                  </a>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl bg-muted/60 px-3.5 py-2.5 text-xs">
                <span className="text-muted-foreground">Official Desk</span>
                <a
                  href="mailto:ft-osr@feitianpcb.com"
                  className="font-mono font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
                >
                  ft-osr@feitianpcb.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Support Team Member Showcase Cards (Clean Photos - Zero Text Overlays) */}
      <section className="premium-container pt-12 sm:pt-14">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
              Feitian Support Directory
            </p>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-foreground sm:text-3xl">
              Your Factory Representatives & Finance Team
            </h2>
          </div>
          <p className="max-w-md text-sm text-muted-foreground">
            Click any email or WhatsApp number below to copy it instantly, or launch a direct
            conversation.
          </p>
        </div>

        <div className="space-y-8">
          {SUPPORT_MEMBERS.map((member) => (
            <Card
              id={member.id}
              key={member.id}
              className="group scroll-mt-24 overflow-hidden rounded-3xl border border-border/80 bg-card/95 p-0 shadow-lg transition-all duration-300 hover:border-emerald-500/40 hover:shadow-xl"
            >
              <div className="grid items-stretch lg:grid-cols-[1.35fr_1fr]">
                {/* Clean Unobstructed Image Showcase */}
                <div className="flex items-center justify-center border-b border-border/60 bg-slate-100/90 p-3 sm:p-5 dark:bg-slate-900/90 lg:border-b-0 lg:border-r">
                  <div className="w-full overflow-hidden rounded-2xl border border-border/60 bg-white shadow-sm">
                    <Image
                      src={member.image}
                      alt={member.imageAlt}
                      width={1080}
                      height={458}
                      unoptimized
                      className="block h-auto w-full object-cover transition-transform duration-500 group-hover:scale-[1.01]"
                    />
                  </div>
                </div>

                {/* Member Information & Interactive Contact Actions */}
                <div className="flex flex-col justify-between p-6 sm:p-8">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        <Building2 className="h-3.5 w-3.5" />
                        Feitian Official Support
                      </span>
                      <span className="font-mono text-xs text-muted-foreground">{member.code}</span>
                    </div>

                    <div>
                      <h3 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
                        {member.name}
                      </h3>
                      <p className="mt-1 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        {member.role}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                        {member.company}
                      </p>
                    </div>

                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {member.summary}
                    </p>

                    <ul className="space-y-2 pt-1">
                      {member.responsibilities.map((item) => (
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

                  <div className="mt-6">
                    <SupportTeamActions
                      memberName={member.name}
                      email={member.email}
                      whatsapp={member.whatsapp}
                      whatsappHref={member.whatsappHref}
                    />
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Support Channels Bento */}
      <section className="premium-container pt-14 sm:pt-16">
        <div className="grid gap-5 md:grid-cols-3">
          {SUPPORT_CHANNELS.map((channel) => {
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

      {/* Bottom Engineering & Order CTA */}
      <section className="premium-container pt-14 sm:pt-16">
        <Card className="overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 p-8 text-white shadow-xl sm:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
                <FileCheck2 className="h-3.5 w-3.5" />
                <span>Ready for Production?</span>
              </div>
              <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
                Need Urgent CAM Review, Quotation, or Billing Assistance?
              </h2>
              <p className="text-sm leading-relaxed text-emerald-100/85 sm:text-base">
                Upload your Gerber files directly for instant pricing and free DFM inspection, or
                reach our support team on WhatsApp and email.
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
