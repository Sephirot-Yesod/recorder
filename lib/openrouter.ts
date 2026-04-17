const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = "google/gemini-3.1-pro-preview";

export interface AnalysisTranscriptSegment {
  timestamp: string;
  text: string;
  speaker?: string;
}

export interface AnalysisHighlight {
  type: "action_item" | "decision" | "key_point" | "deadline" | "question";
  text: string;
  reason: string;
  timestamp: string;
}

export interface AnalysisWarning {
  severity: "high" | "medium" | "low";
  type: string;
  text: string;
  explanation: string;
}

export interface AnalysisResult {
  summary: string;
  transcript: AnalysisTranscriptSegment[];
  highlights: AnalysisHighlight[];
  warnings: AnalysisWarning[];
}

export async function analyzeAudio(
  base64Audio: string,
  audioFormat: string,
  systemPrompt: string,
  userPrompt: string
): Promise<AnalysisResult> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }

  const response = await fetch(OPENROUTER_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://recorder.app",
      "X-Title": "Audio Recorder & Analyzer",
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: [
            { type: "text", text: userPrompt },
            {
              type: "input_audio",
              input_audio: {
                data: base64Audio,
                format: audioFormat,
              },
            },
          ],
        },
      ],
      temperature: 0.3,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(
      `OpenRouter API error (${response.status}): ${errorBody}`
    );
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("No content in API response");
  }

  const jsonStr = content.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
  const parsed: AnalysisResult = JSON.parse(jsonStr);

  return parsed;
}
