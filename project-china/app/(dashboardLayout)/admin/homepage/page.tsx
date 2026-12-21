import type { Metadata } from "next";
import AdminHomepageManager from "@/components/module/Dashboard/AdminHomepageManager";

export const metadata: Metadata = {
  title: "Homepage CMS Studio | Admin Dashboard",
  description:
    "Manage all homepage stats, cleanroom plant zones, advantages, manufacturing steps, marquee reviews, contact info, and section visibility.",
};

export default function AdminHomepagePage() {
  return <AdminHomepageManager />;
}
