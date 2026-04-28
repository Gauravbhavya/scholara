"use client"

import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport, type UIMessage } from "ai"
import { useEffect, useRef, useState } from "react"
import { ArrowUp, BookOpen, Download, FileText, GraduationCap, Lightbulb, ListChecks, RefreshCw, Sparkles, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { AnswerMarkdown } from "@/components/answer-markdown"
import { exportAnswerToPDF } from "@/lib/export-pdf"
import { cn } from "@/lib/utils"

const EXAMPLE_PROMPTS = [
  {
    icon: BookOpen,
    title: "Explain Newton's Laws of Motion",
    hint: "Physics · Mechanics",
  },
  {
    icon: Sparkles,
    title: "What is the difference between mitosis and meiosis?",
    hint: "Biology · Cell Division",
  },
  {
    icon: GraduationCap,
    title: "Derive the quadratic formula step by step",
    hint: "Mathematics · Algebra",
  },
  {
    icon: FileText,
    title: "Summarize the causes of World War I",
    hint: "History · 20th Century",
  },
]

const QUICK_MODES: { label: string; prompt: string; icon: React.ElementType }[] = [
  { label: "Explain simply", prompt: "Explain simply.", icon: Lightbulb },
  { label: "Give notes", prompt: "Give notes.", icon: ListChecks },
  { label: "Short answer", prompt: "Give short answer.", icon: FileText },
  { label: "Improve PDF", prompt: "Make PDF better.", icon: RefreshCw },
]

function getMessageText(msg: UIMessage): string {
  if (!msg.parts || !Array.isArray(msg.parts)) return ""
  return msg.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("")
}

export function ScholaraChat() {
  const [input, setInput] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)
  const answerRefs = useRef<Record<string, HTMLDivElement | null>>({})

  const { messages, sendMessage, status, error, stop } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  })

  const isStreaming = status === "streaming" || status === "submitted"

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
  }, [messages, status])

  const handleSend = (text?: string) => {
    const message = (text ?? input).trim()
    if (!message || isStreaming) return
    sendMessage({ text: message })
    setInput("")
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleDownload = (assistantMessage: UIMessage) => {
    const node = answerRefs.current[assistantMessage.id]
    if (!node) return

    // Find the most recent user question before this assistant message
    const idx = messages.findIndex((m) => m.id === assistantMessage.id)
    let question = "Academic question"
    for (let i = idx - 1; i >= 0; i--) {
      if (messages[i].role === "user") {
        question = getMessageText(messages[i])
        break
      }
    }

    exportAnswerToPDF({
      question,
      htmlContent: node.innerHTML,
      title: question.slice(0, 80),
    })
  }

  const hasMessages = messages.length > 0

  return (
    <div className="flex flex-col h-[100svh] bg-background">
      {/* Header */}
      <header className="border-b border-border bg-background/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-primary text-primary-foreground flex items-center justify-center">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-serif text-base font-semibold">Scholara</span>
              <span className="text-[11px] text-muted-foreground">AI Academic Assistant</span>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            Ready to help you learn
          </div>
        </div>
      </header>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 md:px-6 py-6 md:py-8">
          {!hasMessages ? (
            <WelcomeScreen onPick={handleSend} />
          ) : (
            <div className="space-y-6">
              {messages.map((m) => {
                const text = getMessageText(m)
                if (m.role === "user") {
                  return (
                    <div key={m.id} className="flex justify-end">
                      <div className="flex items-start gap-3 max-w-[85%]">
                        <div className="rounded-2xl rounded-tr-sm bg-primary text-primary-foreground px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap">
                          {text}
                        </div>
                        <div className="h-8 w-8 shrink-0 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center mt-0.5">
                          <User className="h-4 w-4" aria-hidden="true" />
                        </div>
                      </div>
                    </div>
                  )
                }
                return (
                  <div key={m.id} className="flex justify-start">
                    <div className="flex items-start gap-3 w-full">
                      <div className="h-8 w-8 shrink-0 rounded-full bg-primary text-primary-foreground flex items-center justify-center mt-0.5">
                        <GraduationCap className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="rounded-2xl rounded-tl-sm border border-border bg-card px-5 py-4 shadow-sm">
                          <div
                            ref={(el) => {
                              answerRefs.current[m.id] = el
                            }}
                          >
                            {text ? (
                              <AnswerMarkdown content={text} />
                            ) : (
                              <TypingIndicator />
                            )}
                          </div>

                          {text && !isStreaming && (
                            <div className="mt-4 pt-3 border-t border-border flex flex-wrap items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleDownload(m)}
                                className="h-8 gap-1.5"
                              >
                                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                Download PDF
                              </Button>
                              {QUICK_MODES.map((mode) => (
                                <Button
                                  key={mode.label}
                                  size="sm"
                                  variant="ghost"
                                  className="h-8 gap-1.5 text-muted-foreground hover:text-foreground"
                                  onClick={() => handleSend(mode.prompt)}
                                >
                                  <mode.icon className="h-3.5 w-3.5" aria-hidden="true" />
                                  {mode.label}
                                </Button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}

              {error && (
                <div className="rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                  Something went wrong. Please try again.
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Composer */}
      <div className="border-t border-border bg-background">
        <div className="max-w-4xl mx-auto px-4 md:px-6 py-3 md:py-4">
          <div
            className={cn(
              "relative flex items-end gap-2 rounded-2xl border border-border bg-card px-3 py-2 shadow-sm transition",
              "focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20",
            )}
          >
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask any academic question — physics, biology, history, math…"
              rows={1}
              className="flex-1 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-1 py-2 min-h-[40px] max-h-40 text-sm leading-relaxed"
              disabled={isStreaming}
              aria-label="Ask an academic question"
            />
            {isStreaming ? (
              <Button
                type="button"
                size="icon"
                variant="secondary"
                onClick={() => stop()}
                className="h-9 w-9 shrink-0 rounded-xl"
                aria-label="Stop generating"
              >
                <span className="h-3 w-3 rounded-sm bg-foreground" aria-hidden="true" />
              </Button>
            ) : (
              <Button
                type="button"
                size="icon"
                onClick={() => handleSend()}
                disabled={!input.trim()}
                className="h-9 w-9 shrink-0 rounded-xl"
                aria-label="Send question"
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground text-center">
            Scholara provides structured answers for study. Always verify critical information.
          </p>
        </div>
      </div>
    </div>
  )
}

function WelcomeScreen({ onPick }: { onPick: (text: string) => void }) {
  return (
    <div className="py-6 md:py-10">
      <div className="flex flex-col items-center text-center mb-8 md:mb-10">
        <div className="h-14 w-14 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center mb-4 shadow-sm">
          <GraduationCap className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-balance">
          Your personal study assistant
        </h1>
        <p className="mt-3 text-sm md:text-base text-muted-foreground max-w-xl text-pretty leading-relaxed">
          Ask any academic question and get a structured, exam-ready answer — with definitions,
          step-by-step explanations, examples, and a downloadable PDF.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-3xl mx-auto">
        {EXAMPLE_PROMPTS.map((p) => (
          <button
            key={p.title}
            onClick={() => onPick(p.title)}
            className="group text-left rounded-xl border border-border bg-card hover:bg-secondary/50 transition px-4 py-3.5 flex items-start gap-3"
          >
            <div className="h-9 w-9 shrink-0 rounded-lg bg-secondary text-foreground flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition">
              <p.icon className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium text-foreground leading-snug text-pretty">
                {p.title}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">{p.hint}</div>
            </div>
          </button>
        ))}
      </div>

      <div className="mt-8 max-w-3xl mx-auto">
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
          <span className="font-medium">Every answer includes:</span>
          <span className="rounded-full border border-border bg-card px-2.5 py-1">Title &amp; Introduction</span>
          <span className="rounded-full border border-border bg-card px-2.5 py-1">Step-by-step breakdown</span>
          <span className="rounded-full border border-border bg-card px-2.5 py-1">Key points</span>
          <span className="rounded-full border border-border bg-card px-2.5 py-1">Examples</span>
          <span className="rounded-full border border-border bg-card px-2.5 py-1">PDF download</span>
        </div>
      </div>
    </div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 py-2" aria-label="Generating answer">
      <span className="h-2 w-2 rounded-full bg-muted-foreground/50 animate-bounce [animation-delay:-0.3s]" />
      <span className="h-2 w-2 rounded-full bg-muted-foreground/50 animate-bounce [animation-delay:-0.15s]" />
      <span className="h-2 w-2 rounded-full bg-muted-foreground/50 animate-bounce" />
    </div>
  )
}
