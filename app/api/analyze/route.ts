import { NextRequest, NextResponse } from "next/server";
import { analyzeAudio } from "@/lib/openrouter";
import { ANALYSIS_SYSTEM_PROMPT, ANALYSIS_USER_PROMPT } from "@/lib/prompts";

export const maxDuration = 120;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get("audio") as File | null;

    if (!audioFile) {
      return NextResponse.json(
        { error: "No audio file provided" },
        { status: 400 }
      );
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const base64Audio = Buffer.from(arrayBuffer).toString("base64");

    const mimeType = audioFile.type || "audio/webm";
    const format = mimeType.split("/")[1]?.split(";")[0] || "webm";

    const result = await analyzeAudio(
      base64Audio,
      format,
      ANALYSIS_SYSTEM_PROMPT,
      ANALYSIS_USER_PROMPT
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Analysis error:", error);

    const message =
      error instanceof Error ? error.message : "Analysis failed";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
