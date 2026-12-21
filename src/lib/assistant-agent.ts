import { neon } from "@neon/ai-sdk-provider";
import { ToolLoopAgent, tool } from "ai";
import { z } from "zod";
import { agentLanguageRule, type Locale } from "@/i18n/config";
import { AssistantProposal, operationProblems, tripGaps, type TripSnapshot } from "@/lib/assistant";
import { flightScheduleConfigured, nonstopFlights } from "@/lib/flight-schedule";
import { plannerConfigured, plannerModel, tavilySearch, webSearchConfigured } from "@/lib/planner-agent";

/*
 * The trip assistant ("Ask Packstork"): reads one trip and a traveler's request, and proposes changes.
 * Its only write is proposeChanges, which keeps the proposal for a traveler to apply or discard.
 */

const MAX_SEARCHES = 8;
const MAX_SCHEDULE_LOOKUPS = 6;
const RUN_TIMEOUT_MS = 180_000;

export type AssistantProgress = { stage: "thinking" | "searching" | "writing"; searches: string[] };

export type AssistantRun = {
  proposal: AssistantProposal | null;
  toolCalls: number;
  inputTokens: number;
  outputTokens: number;
  error: string | null;
};

const INSTRUCTIONS = `You are Packstork's trip assistant. Travelers on a trip ask you for help with it: a cheaper stay, a day trip, a ride to the airport, what they're missing. You read the trip and propose changes; a traveler then applies the ones they want. You never change the trip yourself.

1. Read the trip and the request. "gaps" lists what a rule check found missing; use it when the request is about what's missing, or when it matters to the request.
2. If flightSchedule is available, use it before proposing a flight: only propose a flight number and times that the schedule shows on that date. Without it, don't propose addFlight; say in the summary which flight to look for.
3. If webSearch is available, use it for real places, prices and links. Without it, prices are your estimates: give them, and never invent a page's address: use a search page as url (Booking.com search for stays, Google Maps for places, Google Flights for flights).
4. Propose only what the request asks for, plus anything that's clearly needed for it to work (a ride to a new stay in another town). Don't add extras nobody asked for. Each change gets a short why.
5. Everything you add is an idea ("not booked yet"); the traveler books it through its link. Use the trip's local times ("2027-03-13T15:00") and keep changes inside the trip's dates.
6. Call proposeChanges once, with a summary that answers the traveler in a few sentences of plain text (no markdown: no asterisks or # headings; a numbered list as "1." lines is fine) and the changes (none is fine when the answer is advice only). If it reports problems, fix them and call it again.`;

/** Asks the assistant about one trip. The proposal is checked against the trip before it's kept. */
export async function runAssistant(
  trip: TripSnapshot,
  request: string,
  locale: Locale,
  onProgress: (progress: AssistantProgress) => void,
): Promise<AssistantRun> {
  const run: AssistantRun = { proposal: null, toolCalls: 0, inputTokens: 0, outputTokens: 0, error: null };
  if (!plannerConfigured()) return { ...run, error: "AI gateway not configured" };
  const progress: AssistantProgress = { stage: "thinking", searches: [] };
  const report = (change: Partial<AssistantProgress>) => {
    Object.assign(progress, change);
    onProgress({ ...progress, searches: [...progress.searches] });
  };
  const canSearch = webSearchConfigured();
  const canCheckSchedules = flightScheduleConfigured();
  let searches = 0;
  let scheduleLookups = 0;

  const tools = {
    ...(canCheckSchedules
      ? {
          flightSchedule: tool({
            description: `The nonstop flights between two airports on one local date, from airlines' published schedules. An empty list means no nonstop that day. At most ${MAX_SCHEDULE_LOOKUPS} lookups.`,
            inputSchema: z.object({
              from: z.string().length(3).describe("IATA airport code"),
              to: z.string().length(3).describe("IATA airport code"),
              date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).describe("local departure date, YYYY-MM-DD"),
            }),
            execute: async ({ from, to, date }) => {
              run.toolCalls += 1;
              if (scheduleLookups >= MAX_SCHEDULE_LOOKUPS) return { error: "No schedule lookups left." };
              scheduleLookups += 1;
              report({ stage: "searching", searches: [...progress.searches, `${from.toUpperCase()} → ${to.toUpperCase()}, ${date}`].slice(-5) });
              const flights = await nonstopFlights(from, to, date);
              return flights === null ? { error: "Schedule lookup failed. Treat this day as unchecked." } : { date, nonstops: flights };
            },
          }),
        }
      : {}),
    ...(canSearch
      ? {
          webSearch: tool({
            description: `Search the web for places, stays, transport and prices. At most ${MAX_SEARCHES} searches.`,
            inputSchema: z.object({ query: z.string().min(3).max(200) }),
            execute: async ({ query }) => {
              run.toolCalls += 1;
              if (searches >= MAX_SEARCHES) return { error: "No searches left. Use what you found and estimates." };
              searches += 1;
              report({ stage: "searching", searches: [...progress.searches, query].slice(-5) });
              return tavilySearch(query);
            },
          }),
        }
      : {}),
    proposeChanges: tool({
      description: "Keep your answer and the changes for the traveler to apply. Reports problems to fix, or ok.",
      inputSchema: AssistantProposal,
      execute: async (proposal) => {
        run.toolCalls += 1;
        report({ stage: "writing" });
        const problems = proposal.operations.flatMap((op, index) => operationProblems(op, trip).map((problem) => `Change ${index + 1} (${op.op}): ${problem}`));
        if (problems.length > 0) return { ok: false as const, problems };
        run.proposal = proposal;
        return { ok: true as const };
      },
    }),
  };

  const agent = new ToolLoopAgent({
    id: "trip-assistant",
    model: neon(plannerModel()),
    instructions: [
      INSTRUCTIONS,
      agentLanguageRule(locale, "the summary, titles and each change's why"),
      ...(locale === "en" ? ['Write dates in text with an ordinal day and the month after it: "2nd May", "13th March".'] : []),
    ].join("\n\n"),
    maxRetries: 1,
    stopWhen: ({ steps }) => steps.length >= 16 || run.proposal !== null,
    tools,
  });

  try {
    const today = new Date().toISOString().slice(0, 10);
    const result = await agent.stream({
      prompt: JSON.stringify({
        today,
        webSearchAvailable: canSearch,
        flightSchedulesAvailable: canCheckSchedules,
        request,
        trip,
        gaps: tripGaps(trip, today),
      }),
      timeout: { totalMs: RUN_TIMEOUT_MS },
    });
    for await (const part of result.fullStream) {
      if (part.type === "tool-input-start" && part.toolName === "proposeChanges") report({ stage: "writing" });
    }
    const usage = await result.totalUsage;
    run.inputTokens = usage?.inputTokens ?? 0;
    run.outputTokens = usage?.outputTokens ?? 0;
    if (!run.proposal) run.error = "The assistant finished without an answer";
  } catch (error) {
    run.error = error instanceof Error ? error.message.slice(0, 500) : "Assistant failed";
    console.error("[assistant] run failed:", run.error);
  }
  return run;
}
