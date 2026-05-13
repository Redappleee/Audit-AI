import OpenAI from "openai";
import { getRequiredEnv } from "@/lib/env";

let openai: OpenAI | null = null;

export function getOpenAIClient() {
  if (!openai) {
    openai = new OpenAI({
      apiKey: getRequiredEnv("OPENAI_API_KEY"),
    });
  }

  return openai;
}
