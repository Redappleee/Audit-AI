import type { AiTool } from "@/lib/types";

export type ToolPlanOption = {
  label: string;
  value: string;
};

export type ToolCatalogEntry = {
  tool: AiTool;
  label: string;
  strapline: string;
  plans: ToolPlanOption[];
};

export const TOOL_CATALOG: ToolCatalogEntry[] = [
  {
    tool: "cursor",
    label: "Cursor",
    strapline: "AI-native IDE for engineering teams moving fast.",
    plans: [
      { label: "Hobby", value: "hobby" },
      { label: "Pro", value: "pro" },
      { label: "Business", value: "business" },
      { label: "Enterprise", value: "enterprise" },
    ],
  },
  {
    tool: "github-copilot",
    label: "GitHub Copilot",
    strapline: "Inline coding assistance inside the GitHub ecosystem.",
    plans: [
      { label: "Individual", value: "individual" },
      { label: "Business", value: "business" },
      { label: "Enterprise", value: "enterprise" },
    ],
  },
  {
    tool: "claude",
    label: "Claude",
    strapline: "General-purpose AI for research, writing, and coding.",
    plans: [
      { label: "Free", value: "free" },
      { label: "Pro", value: "pro" },
      { label: "Max", value: "max" },
      { label: "Team", value: "team" },
      { label: "Enterprise", value: "enterprise" },
      { label: "API direct", value: "api-direct" },
    ],
  },
  {
    tool: "chatgpt",
    label: "ChatGPT",
    strapline: "Team knowledge work, analysis, and everyday automation.",
    plans: [
      { label: "Plus", value: "plus" },
      { label: "Team", value: "team" },
      { label: "Enterprise", value: "enterprise" },
      { label: "API direct", value: "api-direct" },
    ],
  },
  {
    tool: "anthropic-api",
    label: "Anthropic API",
    strapline: "Direct model usage billed by credits and tokens.",
    plans: [{ label: "API direct", value: "api-direct" }],
  },
  {
    tool: "openai-api",
    label: "OpenAI API",
    strapline: "Direct API usage across app, agent, and workflow surfaces.",
    plans: [{ label: "API direct", value: "api-direct" }],
  },
  {
    tool: "gemini",
    label: "Gemini",
    strapline: "Google's model suite for general productivity and API usage.",
    plans: [
      { label: "Pro", value: "pro" },
      { label: "Ultra", value: "ultra" },
      { label: "API", value: "api" },
    ],
  },
  {
    tool: "windsurf",
    label: "Windsurf",
    strapline: "Agentic developer workflow surface for software teams.",
    plans: [{ label: "Standard", value: "standard" }],
  },
];

export function getToolLabel(tool: AiTool) {
  return TOOL_CATALOG.find((entry) => entry.tool === tool)?.label ?? tool;
}

export function getPlanLabel(tool: AiTool, plan: string) {
  return (
    TOOL_CATALOG.find((entry) => entry.tool === tool)?.plans.find(
      (option) => option.value === plan,
    )?.label ?? plan
  );
}
