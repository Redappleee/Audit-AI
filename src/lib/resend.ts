import { Resend } from "resend";
import { getRequiredEnv } from "@/lib/env";

let resend: Resend | null = null;

export function getResendClient() {
  if (!resend) {
    resend = new Resend(getRequiredEnv("RESEND_API_KEY"));
  }

  return resend;
}
