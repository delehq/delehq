import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ReactNode } from "react";

export function MarkdownContent({ content }: { content: string }) {
  return (
    <div className="flex max-w-[68ch] flex-col gap-6 text-[17px] leading-[1.7] text-white/80">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }: { children?: ReactNode }) => (
            <h2 className="mt-6 font-geist text-[clamp(26px,2.8vw,38px)] leading-[1.15] font-medium tracking-[-0.03em] text-white">
              {children}
            </h2>
          ),
          h2: ({ children }: { children?: ReactNode }) => (
            <h2 className="mt-6 font-geist text-[clamp(24px,2.5vw,34px)] leading-[1.18] font-medium tracking-[-0.03em] text-white">
              {children}
            </h2>
          ),
          h3: ({ children }: { children?: ReactNode }) => (
            <h3 className="mt-4 font-geist text-[clamp(20px,2vw,26px)] leading-[1.22] font-medium tracking-[-0.02em] text-white">
              {children}
            </h3>
          ),
          h4: ({ children }: { children?: ReactNode }) => (
            <h4 className="mt-3 font-geist text-[19px] leading-[1.3] font-medium text-white">
              {children}
            </h4>
          ),
          p: ({ children }: { children?: ReactNode }) => (
            <p className="text-[17px] leading-[1.72] text-white/80">
              {children}
            </p>
          ),
          a: ({ children, href }: { children?: ReactNode; href?: string }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cinema-mint underline decoration-cinema-mint/45 underline-offset-4 transition-colors hover:decoration-cinema-mint"
            >
              {children}
            </a>
          ),
          ul: ({ children }: { children?: ReactNode }) => (
            <ul className="list-disc space-y-2.5 pl-6 text-[17px] leading-[1.68] text-white/80 marker:text-cinema-sage">
              {children}
            </ul>
          ),
          ol: ({ children }: { children?: ReactNode }) => (
            <ol className="list-decimal space-y-2.5 pl-6 text-[17px] leading-[1.68] text-white/80 marker:text-cinema-sage">
              {children}
            </ol>
          ),
          strong: ({ children }: { children?: ReactNode }) => (
            <strong className="font-semibold text-white">{children}</strong>
          ),
          blockquote: ({ children }: { children?: ReactNode }) => (
            <blockquote className="rounded-r-xl border border-white/12 bg-cinema-surface px-5 py-4 text-white/85">
              {children}
            </blockquote>
          ),
          code: ({ children, className }: { children?: ReactNode; className?: string }) => {
            const isBlock = Boolean(className);
            if (isBlock) {
              return (
                <code className="font-mono-code text-[14px] leading-[1.6] text-[#d6dce6]">
                  {children}
                </code>
              );
            }
            return (
              <code className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono-code text-[14px] text-cinema-mint">
                {children}
              </code>
            );
          },
          pre: ({ children }: { children?: ReactNode }) => (
            <pre className="overflow-x-auto rounded-xl border border-white/12 bg-[#0a0b0e] p-5 font-mono-code text-[14px]">
              {children}
            </pre>
          ),
          hr: () => <hr className="my-4 border-white/12" />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
