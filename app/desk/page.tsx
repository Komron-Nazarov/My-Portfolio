import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { admitted } from "@/lib/admin/config";
import { findSession, readCookie } from "@/lib/admin/session";
import DeskApp from "./DeskApp";
import "./desk.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { absolute: "KN" }, description: null, robots: { index: false, follow: false }, referrer: "no-referrer",
  alternates: null, openGraph: null, twitter: null,
};

// Reached only through the proxy, see proxy.ts. The page itself holds no data: everything comes after the sign-in.
export default async function DeskPage() {
  const config = admitted(await headers());
  if (!config) notFound();
  const session = await findSession(await readCookie(config, "session")).catch(() => null);
  return <DeskApp signedIn={!!session} />;
}
