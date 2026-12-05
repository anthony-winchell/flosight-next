// Renders an update's Markdown body. Used by the public post page and the
// editor's Preview tab, so the preview matches the live page exactly.
//
// react-markdown builds React elements from the Markdown instead of
// injecting an HTML string, and raw HTML in the text is shown as text (we
// don't add rehype-raw). So a post can't run scripts on the site.
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function Markdown({ source }: { source: string }) {
  return (
    <div className="prose prose-invert max-w-none prose-img:rounded-lg">
      <ReactMarkdown
        // GitHub-flavored Markdown: tables, strikethrough, autolinks.
        remarkPlugins={[remarkGfm]}
        components={{
          // Photos in a post can be large; load them as they scroll in.
          // A plain <img> because next/image needs sizes we don't know here.
          // eslint-disable-next-line @next/next/no-img-element
          img: ({ src, alt }) => <img src={typeof src === "string" ? src : undefined} alt={alt ?? ""} loading="lazy" />,
          // Links to other sites open in a new tab.
          a: ({ href, children }) => {
            const external = href?.startsWith("http");
            return (
              <a
                href={href}
                {...(external && { target: "_blank", rel: "noopener noreferrer" })}
              >
                {children}
              </a>
            );
          },
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
