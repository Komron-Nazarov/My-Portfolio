import "server-only";
import { after } from "next/server";
import { Resend } from "resend";
import { adminEmail } from "./admin-account";

export function notifyAdmin(subject: string, detail: string) {
  after(async () => {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.error("Admin notification skipped: Resend is not configured.");
      return;
    }
    try {
      const { error } = await new Resend(apiKey).emails.send({
        from: process.env.CONTACT_FROM_EMAIL || "Komron Portfolio <onboarding@resend.dev>",
        to: [adminEmail],
        subject: `KN Portfolio · ${subject}`,
        text: `${detail}\n\nReview recent changes in the Activity section of your portfolio admin panel.`,
      });
      if (error) console.error("Admin notification rejected:", error.name);
    } catch {
      console.error("Admin notification delivery failed.");
    }
  });
}
