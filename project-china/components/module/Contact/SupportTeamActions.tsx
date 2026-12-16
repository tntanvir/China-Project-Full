"use client";

import { useState } from "react";
import { Check, Copy, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/SocialLinksBar";

interface SupportTeamActionsProps {
  memberName: string;
  email: string;
  whatsapp: string;
  whatsappHref: string;
}

export default function SupportTeamActions({
  memberName,
  email,
  whatsapp,
  whatsappHref,
}: SupportTeamActionsProps) {
  const [copiedField, setCopiedField] = useState<"email" | "whatsapp" | null>(null);

  const handleCopy = async (value: string, field: "email" | "whatsapp", label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      toast.success(`${label} copied for ${memberName}`);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      toast.error(`Could not copy ${label.toLowerCase()}`);
    }
  };

  return (
    <div className="space-y-3 border-t border-border/70 pt-5">
      <div className="grid gap-2.5 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => handleCopy(email, "email", "Email")}
          className="group/copy flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/50 px-3 py-2 text-left text-xs transition hover:border-emerald-500/40 hover:bg-muted"
          title="Click to copy email"
        >
          <span className="flex min-w-0 items-center gap-2">
            <Mail className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="truncate font-mono text-foreground">{email}</span>
          </span>
          {copiedField === "email" ? (
            <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Copy className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-70 transition group-hover/copy:opacity-100" />
          )}
        </button>

        <button
          type="button"
          onClick={() => handleCopy(whatsapp, "whatsapp", "WhatsApp number")}
          className="group/copy flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/50 px-3 py-2 text-left text-xs transition hover:border-emerald-500/40 hover:bg-muted"
          title="Click to copy WhatsApp number"
        >
          <span className="flex min-w-0 items-center gap-2">
            <WhatsAppIcon className="h-3.5 w-3.5 shrink-0 text-[#25D366]" />
            <span className="truncate font-mono text-foreground">{whatsapp}</span>
          </span>
          {copiedField === "whatsapp" ? (
            <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Copy className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-70 transition group-hover/copy:opacity-100" />
          )}
        </button>
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <Button
          asChild
          className="flex-1 rounded-xl bg-[#25D366] font-bold text-white shadow-sm shadow-[#25D366]/20 transition hover:bg-[#1fb857]"
        >
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="mr-2 h-4 w-4" />
            Chat on WhatsApp
          </a>
        </Button>
        <Button asChild variant="outline" className="flex-1 rounded-xl font-bold">
          <a href={`mailto:${email}?subject=FT%20PCB%20Support%20Inquiry%20-%20${encodeURIComponent(memberName)}`}>
            <Mail className="mr-2 h-4 w-4" />
            Send Email
          </a>
        </Button>
      </div>
    </div>
  );
}
