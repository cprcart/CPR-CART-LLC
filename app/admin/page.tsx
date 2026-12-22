import type { Metadata } from "next";
import { isOwner } from "@/lib/auth";
import AdminPanel from "./AdminPanel";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Owner sign-in", robots: { index: false } };

export default async function AdminPage() {
  return (
    <div className="shell page">
      <AdminPanel signedIn={await isOwner()} />
    </div>
  );
}
