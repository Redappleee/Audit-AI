export type PrimaryUseCase = "coding" | "writing" | "data" | "research" | "mixed";

export type AiTool =
  | "cursor"
  | "github-copilot"
  | "claude"
  | "chatgpt"
  | "anthropic-api"
  | "openai-api"
  | "gemini"
  | "windsurf";

export type SpendInput = {
  teamSize: number;
  primaryUseCase: PrimaryUseCase;
  tools: ToolSpendInput[];
};

export type ToolSpendInput = {
  tool: AiTool;
  plan: string;
  monthlySpend: number;
  seats: number;
};

export type ActiveToolSnapshot = {
  tool: AiTool;
  label: string;
  plan: string;
  monthlySpend: number;
  seats: number;
};

export type ToolAuditResult = {
  toolLabel: string;
  tool: AiTool;
  plan: string;
  planLabel: string;
  badge: "keep" | "downgrade" | "consolidate" | "credits" | "review";
  currentSpend: number;
  recommendation: string;
  monthlySavings: number;
  annualSavings: number;
  reasoning: string;
};

export type AuditResult = {
  tools: ToolAuditResult[];
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  confidenceScore: number;
  efficientSetup: boolean;
  shouldPromoteConsultation: boolean;
  statusMessage: string;
  consultationMessage: string | null;
};

export type SpendSnapshot = {
  teamSize: number;
  primaryUseCase: PrimaryUseCase;
  activeTools: ActiveToolSnapshot[];
  totalMonthlySpend: number;
  totalAnnualSpend: number;
  totalConfiguredSeats: number;
};
