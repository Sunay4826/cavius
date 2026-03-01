import { env } from "../config/env.js";

const keywordMap = {
  finance: [
    "Step 1: List finance workflows and success KPIs (accounts, ledger, reconciliation, reporting).",
    "Step 2: Define entities and data contracts for accounts, transactions, balances, and statements.",
    "Step 3: Design MongoDB schemas and indexes for high-volume transaction and reporting queries.",
    "Step 4: Build secure auth + RBAC boundaries for finance-admin and end-user operations.",
    "Step 5: Implement ledger write path with idempotency keys and audit logging for each mutation.",
    "Step 6: Add reconciliation jobs and exception queues for mismatched or failed transaction states.",
    "Step 7: Add compliance controls (KYC/AML flags, encryption at rest/in transit, retention policy).",
    "Step 8: Ship dashboards and alerts for settlement latency, failure rate, and data-integrity drift."
  ],
  ai: [
    "Step 1: Capture 30 representative user prompts grouped by intent and difficulty.",
    "Step 2: Define expected output schema and quality rubric for each prompt category.",
    "Step 3: Convert prompt+expected-output pairs into automated acceptance tests.",
    "Step 4: Implement prompt templates with strict response formatting constraints.",
    "Step 5: Add parser and validator to reject malformed AI outputs before UI consumption.",
    "Step 6: Implement retries, timeout limits, and deterministic fallback responses.",
    "Step 7: Add observability for latency, error rate, token usage, and provider-level failures.",
    "Step 8: Run weekly evals on saved prompts and tighten prompts/rules based on failures."
  ],
  platform: [
    "Step 1: Define module boundaries (auth, core domain, AI, integrations) and ownership.",
    "Step 2: Separate API routes by domain and add shared middleware only in one central place.",
    "Step 3: Introduce DTO/request validation contracts for every route and mutation payload.",
    "Step 4: Implement RBAC policy checks per route and data-access guardrails per user.",
    "Step 5: Add repository/service layers to avoid business logic in controllers.",
    "Step 6: Add environment-based config and secret validation at startup.",
    "Step 7: Add integration tests for cross-module flows and route-level auth coverage.",
    "Step 8: Add CI checks (lint, tests, migration checks) before deployment."
  ],
  todo: [
    "Step 1: Define task entity fields (title, description, status, due date, owner) and validation constraints.",
    "Step 2: Design protected REST routes for task CRUD with JWT auth middleware on all task endpoints.",
    "Step 3: Implement MongoDB Task schema with indexes for owner and status to optimize dashboard queries.",
    "Step 4: Build task list UI with create, update-status, and delete actions wired to Axios API client.",
    "Step 5: Add optimistic UI updates and rollback handling for failed create/update/delete requests.",
    "Step 6: Add filters (status, due date) and sorting (newest, due soon) to improve task discoverability.",
    "Step 7: Add input validation and consistent error states on both frontend forms and backend controllers.",
    "Step 8: Add integration tests for auth-protected task lifecycle and finalize deployment environment configs."
  ]
};

const buildGenericSuggestions = (cleanContext) => [
  `Step 1: Define project scope, constraints, and success metrics for ${cleanContext}.`,
  "Step 2: Break scope into modules and map dependencies between them.",
  "Step 3: Finalize route contracts and validation rules for each API endpoint.",
  "Step 4: Implement authentication and authorization before protected domain routes.",
  "Step 5: Build the core CRUD workflow with persistence and error handling.",
  "Step 6: Add tests for happy path, invalid input, and unauthorized access.",
  "Step 7: Add observability (logs, metrics, and error traces) for core endpoints.",
  "Step 8: Run end-to-end QA and ship with a rollback + monitoring checklist."
];

const createFallbackSuggestions = (context) => {
  const cleanContext = (context || "your project").trim().slice(0, 180);
  const lowerContext = cleanContext.toLowerCase();
  const suggestions = [];

  const keywordMatchers = [
    { terms: ["todo", "to do", "to-do", "task manager"], key: "todo" },
    { terms: ["finance"], key: "finance" },
    { terms: ["ai"], key: "ai" },
    { terms: ["platform"], key: "platform" }
  ];

  keywordMatchers.forEach(({ terms, key }) => {
    if (terms.some((term) => lowerContext.includes(term))) {
      suggestions.push(...(keywordMap[key] || []));
    }
  });

  if (!suggestions.length) {
    suggestions.push(...buildGenericSuggestions(cleanContext));
  }

  return suggestions.slice(0, 8);
};

const parseSuggestions = (text) =>
  (text || "")
    .split("\n")
    .map((line) => line.replace(/^[-\d.)\s]+/, "").trim())
    .filter(Boolean)
    .slice(0, 8);

const plannerPrompt =
  "You are a senior product + engineering planner. Return exactly 8 actionable steps. Output format must be one line per step as: Step N: <instruction>. Do not add any intro or closing text.";

const userPrompt = (context) =>
  `Project context: ${context || "General product development"}. Focus on architecture, implementation order, and measurable outcomes.`;

const unique = (items) => [...new Set(items.filter(Boolean))];

let lastAiErrorSignature = "";
let lastAiErrorTimestamp = 0;
let geminiBackoffUntil = 0;

const logAiFailureOnce = (error) => {
  const raw = String(error?.message || "Unknown AI error");
  const signature = raw.slice(0, 240);
  const now = Date.now();
  const isDuplicate = signature === lastAiErrorSignature && now - lastAiErrorTimestamp < 60_000;

  if (!isDuplicate) {
    const concise = raw.split("\n").slice(0, 2).join(" ").trim();
    console.error("AI suggestion generation failed, using fallback:", concise);
    lastAiErrorSignature = signature;
    lastAiErrorTimestamp = now;
  }
};

const isRateLimitError = (error) => {
  const message = String(error?.message || "").toLowerCase();
  return message.includes(" 429 ") || message.includes("rate limit") || message.includes("resource_exhausted");
};

const generateWithOpenAI = async (context) => {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.openAiApiKey}`
    },
    body: JSON.stringify({
      model: env.openAiModel,
      messages: [
        { role: "system", content: plannerPrompt },
        { role: "user", content: userPrompt(context) }
      ],
      temperature: 0.6
    })
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`OpenAI error: ${response.status} ${errorBody}`);
  }

  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content || "";
  return parseSuggestions(text);
};

const callGeminiGenerateContent = async ({ context, model, apiVersion }) => {
  const endpoint = `https://generativelanguage.googleapis.com/${apiVersion}/models/${model}:generateContent?key=${env.geminiApiKey}`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: `${plannerPrompt}\n\n${userPrompt(context)}` }]
        }
      ],
      generationConfig: {
        temperature: 0.6
      }
    })
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Gemini error (${apiVersion}/${model}): ${response.status} ${errorBody}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((part) => part.text).join("\n") || "";
  return parseSuggestions(text);
};

const isGeminiModelNotFound = (error) => {
  const message = String(error?.message || "").toLowerCase();
  return message.includes(" 404 ") || message.includes("not_found") || message.includes("is not found for api version");
};

const generateWithGemini = async (context) => {
  const modelsToTry = unique([
    env.geminiModel,
    "gemini-2.0-flash",
    "gemini-2.0-flash-lite",
    "gemini-1.5-flash-latest",
    "gemini-1.5-flash-8b",
    "gemini-1.5-flash"
  ]);
  const versionsToTry = unique([env.geminiApiVersion, "v1", "v1beta"]);

  let lastError;

  for (const apiVersion of versionsToTry) {
    for (const model of modelsToTry) {
      try {
        const suggestions = await callGeminiGenerateContent({ context, model, apiVersion });
        if (suggestions.length) {
          return suggestions;
        }
      } catch (error) {
        lastError = error;
        if (!isGeminiModelNotFound(error)) {
          throw error;
        }
      }
    }
  }

  throw lastError || new Error("Gemini error: no compatible model found");
};

export const generateTaskSuggestions = async (context) => {
  const provider = (env.genAiProvider || "openai").toLowerCase();

  if (provider === "gemini" && !env.geminiApiKey) {
    return {
      provider: "fallback",
      suggestions: createFallbackSuggestions(context)
    };
  }

  if (provider === "openai" && !env.openAiApiKey) {
    return {
      provider: "fallback",
      suggestions: createFallbackSuggestions(context)
    };
  }

  try {
    let suggestions = [];

    if (provider === "gemini") {
      if (Date.now() < geminiBackoffUntil) {
        return {
          provider: "fallback",
          suggestions: createFallbackSuggestions(context)
        };
      }
      suggestions = await generateWithGemini(context);
    } else {
      suggestions = await generateWithOpenAI(context);
    }

    if (!suggestions.length) {
      return {
        provider: "fallback",
        suggestions: createFallbackSuggestions(context)
      };
    }

    return {
      provider,
      suggestions
    };
  } catch (error) {
    if (provider === "gemini" && isRateLimitError(error)) {
      geminiBackoffUntil = Date.now() + 5 * 60 * 1000;
    }
    logAiFailureOnce(error);
    return {
      provider: "fallback",
      suggestions: createFallbackSuggestions(context)
    };
  }
};
