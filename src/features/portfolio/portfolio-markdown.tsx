import { Link } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function PortfolioMarkdown({ children }: { children: string }) {
  return (
    <div className="markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => {
            const project = href?.match(/^\.\/([\w-]+)$/)?.[1];
            return project ? (
              <Link to="/projects/$project" params={{ project }}>
                {children}
              </Link>
            ) : (
              <a href={href}>{children}</a>
            );
          },
          img: ({ src, alt }) => <img src={src} alt={alt ?? ""} loading="lazy" decoding="async" />,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
