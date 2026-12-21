import type { Metadata } from "next";
import AdminVideosManager from "@/components/module/Dashboard/AdminVideosManager";

export const metadata: Metadata = {
  title: "YouTube Videos Manager | Admin Dashboard",
  description: "Manage all Cleanroom Plant and homepage YouTube videos directly from the admin dashboard.",
};

export default function AdminVideosPage() {
  return <AdminVideosManager />;
}
