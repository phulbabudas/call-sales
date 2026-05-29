import "dotenv/config";
import OpenAI from "openai";
import { generateTranscript } from "./transcriptGenerator.js";
import { summarizeTranscript } from "./transcriptSummarizer.js";
import { saveToFiles } from "./fileOutput.js";

// check if we should run in mock mode (no real API key)
function isMockMode() {
  const key = (process.env.OPENAI_API_KEY || "").trim();

  if (process.env.USE_MOCK === "true") return true;
  if (!key) return true;
  if (key === "your_openai_api_key_here") return true;
  if (key === "your_api_key_here") return true;
  if (!key.startsWith("sk-")) return true;

  return false;
}

// basic env check before we start
function checkEnv(mockMode) {
  if (mockMode) return;

  if (!process.env.OPENAI_API_KEY) {
    console.error("ERROR: OPENAI_API_KEY is missing in your .env file");
    process.exit(1);
  }

  if (process.env.OPENAI_API_KEY === "your_openai_api_key_here") {
    console.error("ERROR: Please replace the placeholder API key in .env");
    process.exit(1);
  }
}

// run the mock flow (used when API is not available)
async function runMockFlow(client, callType) {
  const transcript = await generateTranscript(client, callType);

  console.log("\n--- TRANSCRIPT ---");
  console.log(transcript);

  const summary = await summarizeTranscript(client, transcript, callType);

  console.log("\n--- SUMMARY ---");
  console.log(summary);

  saveToFiles(transcript, summary, callType);

  console.log("\nDone! (Mock Mode)");
}

// main function
async function main() {
  console.log("AI Call Transcript Generator");
  console.log("Powered by OpenAI gpt-4o-mini");
  console.log("------------------------------");

  const mockMode = isMockMode();
  checkEnv(mockMode);

  const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || "mock-key",
  });
  client.isMock = mockMode;

  if (mockMode) {
    console.log("Running in Mock Mode (no real API key found)");
  } else {
    console.log("API key found, connecting to OpenAI...");
  }

  const callType = process.env.CALL_TYPE === "sales" ? "sales" : "support";
  console.log("Call type:", callType);

  try {
    const transcript = await generateTranscript(client, callType);

    console.log("\n--- TRANSCRIPT ---");
    console.log(transcript);

    const summary = await summarizeTranscript(client, transcript, callType);

    console.log("\n--- SUMMARY ---");
    console.log(summary);

    saveToFiles(transcript, summary, callType);

    console.log("\nDone!");
  } catch (err) {
    // if quota exceeded or invalid key, just fall back to mock mode
    if (
      err instanceof OpenAI.APIError &&
      (err.status === 401 || err.status === 429) &&
      !client.isMock
    ) {
      if (err.status === 429) {
        console.warn("OpenAI quota exceeded. Add billing at https://platform.openai.com/account/billing");
      } else {
        console.warn("API key is invalid (401).");
      }
      console.warn("Falling back to Mock Mode...\n");

      client.isMock = true;

      try {
        await runMockFlow(client, callType);
      } catch (fallbackErr) {
        showError(fallbackErr);
      }

      return;
    }

    showError(err);
  }
}

// print error and exit
function showError(err) {
  console.error("\nSomething went wrong:");

  if (err instanceof OpenAI.APIError) {
    console.error("Status:", err.status);
    console.error("Message:", err.message);

    if (err.status === 401) {
      console.error("Fix: Check your API key in the .env file.");
    } else if (err.status === 429) {
      console.error("Fix: You ran out of API credits. Add billing to your OpenAI account.");
    } else if (err.status === 500) {
      console.error("Fix: OpenAI server error. Try again later.");
    }
  } else {
    console.error(err.message);
  }

  process.exit(1);
}

main();
