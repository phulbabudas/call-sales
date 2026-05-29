import OpenAI from "openai";

export async function generateTranscript(client, callType = "support") {
  console.log("\nGenerating a", callType, "call transcript...");

  // use mock data if no real API key
  if (client.isMock) {
    const { mockTranscripts } = await import("./mockData.js");
    console.log("Transcript ready (Mock)");
    return mockTranscripts[callType] || mockTranscripts["support"];
  }

  const supportPrompt = `Generate a realistic customer support call transcript between a customer and a support agent for a SaaS project management tool.

The conversation should:
- Be around 15-20 exchanges long
- Start with a greeting, then move into the problem, troubleshooting, and resolution
- Have the customer dealing with a login or billing issue
- Use natural dialogue with words like "uh", "hmm", "let me check that"
- Show the agent being helpful and professional
- End with the issue resolved

Format each line like this:
[AGENT]: what the agent says
[CUSTOMER]: what the customer says`;

  const salesPrompt = `Generate a realistic outbound sales call transcript between a sales rep and a potential client for a CRM software product.

The conversation should:
- Be around 15-20 exchanges long
- Include introduction, finding the prospect's needs, the pitch, handling objections, and next steps
- Have the prospect start off hesitant but become more interested
- Use natural filler words and real-sounding dialogue
- Show the rep using a consultative approach
- End with a demo or follow-up scheduled

Format each line like this:
[SALES REP]: what the rep says
[PROSPECT]: what the prospect says`;

  const prompt = callType === "sales" ? salesPrompt : supportPrompt;

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: "You write realistic business call transcripts that sound like real conversations.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    temperature: 0.8,
    max_tokens: 1500,
  });

  const transcript = response.choices[0].message.content;

  console.log("Transcript ready!");
  console.log(`  Model: ${response.model} | Tokens used: ${response.usage.total_tokens}`);

  return transcript;
}
