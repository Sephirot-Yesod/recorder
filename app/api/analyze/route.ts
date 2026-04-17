import { NextRequest, NextResponse } from "next/server";
import { analyzeAudio } from "@/lib/openrouter";
import { ANALYSIS_SYSTEM_PROMPT, ANALYSIS_USER_PROMPT } from "@/lib/prompts";

export const maxDuration = 60;

const FORMAT_MAP: Record<string, string> = {
  webm: "webm",
  mp4: "m4a",
  mp3: "mp3",
  wav: "wav",
  ogg: "ogg",
  flac: "flac",
  aac: "aac",
  m4a: "m4a",
};

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get("audio") as File | null;

    if (!audioFile) {
      return NextResponse.json(
        { error: "未提供音频文件" },
        { status: 400 }
      );
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const base64Audio = Buffer.from(arrayBuffer).toString("base64");

    const mimeType = audioFile.type || "audio/webm";
    const rawFormat = mimeType.split("/")[1]?.split(";")[0] || "webm";
    const format = FORMAT_MAP[rawFormat] || "m4a";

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
      error instanceof Error ? error.message : "分析失败";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
