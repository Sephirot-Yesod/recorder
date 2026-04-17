import Recorder from "@/components/Recorder";

export default function Home() {
  return (
    <main className="flex flex-col flex-1 min-h-dvh bg-gradient-to-b from-background via-background to-muted/30">
      {/* Header */}
      <header className="shrink-0 border-b border-border/60 bg-card/80 backdrop-blur-sm shadow-sm">
        <div className="max-w-lg mx-auto w-full px-5 py-4">
          <h1 className="text-base font-semibold tracking-tight text-foreground">
            录音分析
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            录音 · 转录 · 智能分析
          </p>
        </div>
      </header>

      {/* Main content */}
      <Recorder />
    </main>
  );
}
