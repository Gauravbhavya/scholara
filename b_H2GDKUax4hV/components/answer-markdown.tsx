import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

export function AnswerMarkdown({ content }: { content: string }) {
  return (
    <div className="prose-academic">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="font-serif text-2xl md:text-3xl font-semibold text-foreground mt-0 mb-3 text-balance">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="font-serif text-xl md:text-2xl font-semibold text-foreground mt-6 mb-2 pb-1 border-b border-border text-balance">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="font-serif text-lg font-semibold text-foreground mt-4 mb-2 text-balance">{children}</h3>
          ),
          p: ({ children }) => (
            <p className="leading-relaxed text-foreground/90 mb-3 text-pretty">{children}</p>
          ),
          ul: ({ children }) => (
            <ul className="list-disc pl-6 mb-3 space-y-1 text-foreground/90 leading-relaxed">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-6 mb-3 space-y-1 text-foreground/90 leading-relaxed">{children}</ol>
          ),
          li: ({ children }) => <li className="text-pretty">{children}</li>,
          strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
          em: ({ children }) => <em className="italic text-foreground/90">{children}</em>,
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-primary/40 bg-secondary/60 pl-4 pr-3 py-2 my-3 rounded-r italic text-foreground/80">
              {children}
            </blockquote>
          ),
          code: ({ children, className }) => {
            const isBlock = className?.includes("language-")
            if (isBlock) {
              return (
                <code className="block bg-secondary text-foreground rounded-md p-3 my-3 text-sm font-mono overflow-x-auto">
                  {children}
                </code>
              )
            }
            return (
              <code className="bg-secondary text-foreground rounded px-1.5 py-0.5 text-[0.9em] font-mono">
                {children}
              </code>
            )
          },
          pre: ({ children }) => <pre className="my-3">{children}</pre>,
          table: ({ children }) => (
            <div className="my-4 overflow-x-auto rounded-md border border-border">
              <table className="w-full text-sm">{children}</table>
            </div>
          ),
          thead: ({ children }) => <thead className="bg-secondary">{children}</thead>,
          th: ({ children }) => (
            <th className="text-left font-semibold px-3 py-2 border-b border-border">{children}</th>
          ),
          td: ({ children }) => <td className="px-3 py-2 border-b border-border/60 align-top">{children}</td>,
          hr: () => <hr className="my-5 border-border" />,
          a: ({ children, href }) => (
            <a href={href} className="text-primary underline underline-offset-2 hover:opacity-80" target="_blank" rel="noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
