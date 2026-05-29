import OpenAI from "openai";

export async function summarizeTranscript(client, transcript, callType = "support") {
  console.log("\nAnalyzing the transcript...");

  // return mock data if no real API key
  if (client.isMock) {
    const { mockSummaries } = await import("./mockData.js");
    console.log("Summary ready (Mock)");
    return mockSummaries[callType] || mockSummaries["support"];
  }

  const supportPrompt = `Analyze this customer support call transcript and give a structured summary.

TRANSCRIPT:
${transcript}

Use this format:

## Call Summary

**Overview:**
- Call Type: Support
- Duration: (estimated)
- Outcome: Resolved / Unresolved / Escalated

**Customer Info:**
- Sentiment: Frustrated / Neutral / Satisfied
- Issue Category: Billing / Technical / Account / Other
- Urgency: High / Medium / Low

**Issue:**
- Main Problem: (short description)
- Other Issues: (if any)

**What Was Done:**
- (step 1)
- (step 2)
- (step 3 if needed)

**Results:**
- Issue resolved? Yes / No
- Follow-up needed? Yes / No
- Customer happy? Yes / No

**Agent Notes:**
- Did well: (list)
- Can improve: (if any)

**Action Items:**
- (any pending tasks)`;

  const salesPrompt = `Analyze this sales call transcript and give a structured summary.

TRANSCRIPT:
${transcript}

Use this format:

## Sales Call Summary

**Overview:**
- Call Type: Outbound Sales
- Duration: (estimated)
- Outcome: Deal Progressed / No Interest / Follow-up Scheduled

**Prospect Info:**
- Interest Level: Cold / Warm / Hot
- Company Type: (if mentioned)
- Decision Maker: Yes / No / Unknown

**Pain Points Found:**
- (list what the prospect is struggling with)
- Current Solution: (what they use now)
- Budget: Positive / Negative / Unclear

**Pitch:**
- Key Points Presented: (list)
- What resonated: (list)
- Objections: (list)

**Objection Handling:**
- (objection 1 and how it was handled)
- (objection 2 if any)

**Deal Status:**
- Lead Quality: Hot / Warm / Cold
- Chance to Close: High / Medium / Low
- Timeline: (if mentioned)

**Next Steps:**
- (follow-up tasks, demos, materials to send)`;

  const prompt = callType === "sales" ? salesPrompt : supportPrompt;

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: "You are a call analyst. Read call transcripts and give clear, structured summaries.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    temperature: 0.3,
    max_tokens: 1000,
  });

  const summary = response.choices[0].message.content;

  console.log("Summary ready!");
  console.log(`  Model: ${response.model} | Tokens used: ${response.usage.total_tokens}`);

  return summary;
}
