import type { Metadata } from "next";
import OnlineGerberViewer from "@/components/module/gerber/OnlineGerberViewer";

export const metadata: Metadata = {
  title: "Free Online Gerber Viewer & DFM Check | FT PCB",
  description:
    "Inspect RS-274X Gerber, Gerber X2, and Excellon drill files directly in your browser. Drag & drop or paste (Ctrl+V) a Gerber .zip archive for instant 2D layers, realistic bare PCB Top/Bottom preview, 3D inspection, ruler measurements, and automated DFM analysis.",
};

export default function GerberViewPage() {
  return <OnlineGerberViewer />;
}
