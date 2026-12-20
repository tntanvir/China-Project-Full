import type { Metadata } from "next";
import PartnershipClient from "@/components/module/about/PartnershipClient";

export const metadata: Metadata = {
  title: "Strategic Partnership: FT PCB & FT HU TECH | Hardware Ecosystem Alliance | FT PCB",
  description:
    "FT PCB & FT HU TECH Strategic Partnership: Closing the gap between hardware design and factory production. Eliminating hand-off friction from layout to verified hardware with zero design compromises.",
  keywords: [
    "Strategic Partnership FT PCB FT HU TECH",
    "FT PCB FT HU TECH",
    "Hardware Design and Factory Production",
    "FT PCB Partnership",
    "PCB Distributor Program",
    "EMS Contract Manufacturing Partner",
    "Hardware Incubator PCB",
    "FT HU TECH",
  ],
};

export default function PartnershipPage() {
  return <PartnershipClient />;
}
