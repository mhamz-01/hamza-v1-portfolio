import { Fragment } from "react";
import { parseInline, toBlocks, type Inline } from "@/lib/post-format";

/**
 * Renders a post body. Used by the public post page AND the dashboard editor's live preview,
 * so what you see while writing is exactly what gets published. Text only, never raw HTML.
 */
function Text({ nodes }: { nodes: Inline[] }) {
  return (
    <>
      {nodes.map((n, i) => {
        switch (n.t) {
          case "text": return <Fragment key={i}>{n.v}</Fragment>;
          case "b": return <strong key={i}><Text nodes={n.c} /></strong>;
          case "i": return <em key={i}><Text nodes={n.c} /></em>;
          case "code": return <code key={i}>{n.v}</code>;
          case "a": {
            const external = /^https?:\/\//i.test(n.href);
            return <a key={i} href={n.href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}><Text nodes={n.c} /></a>;
          }
        }
      })}
    </>
  );
}

const T = ({ s }: { s: string }) => <Text nodes={parseInline(s)} />;

export default function PostBody({ body }: { body: string }) {
  const blocks = toBlocks(body);
  return (
    <div className="post-body">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h2": return <h2 key={i} id={b.id}><T s={b.text} /></h2>;
          case "h3": return <h3 key={i} id={b.id}><T s={b.text} /></h3>;
          case "quote": return <blockquote key={i}><p><T s={b.text} /></p></blockquote>;
          case "ul": return <ul key={i}>{b.items.map((it, j) => <li key={j}><T s={it} /></li>)}</ul>;
          case "ol": return <ol key={i}>{b.items.map((it, j) => <li key={j}><T s={it} /></li>)}</ol>;
          case "code": return <pre key={i}><code>{b.text}</code></pre>;
          case "hr": return <hr key={i} />;
          default: return <p key={i}><T s={b.text} /></p>;
        }
      })}
    </div>
  );
}
