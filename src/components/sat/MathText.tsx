import "katex/dist/katex.min.css";
import katex from "katex";
import { Fragment } from "react";

/**
 * Matn ichidagi $...$ LaTeX ifodalarini KaTeX bilan chizadi,
 * [[...]] — tagiga chizilgan qism, "______" — bo'sh joy.
 */
export function MathText({ children }: { children: string }) {
  const parts = children.split(/(\$[^$]+\$)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("$") && p.endsWith("$") && p.length > 2) {
          const html = katex.renderToString(p.slice(1, -1), { throwOnError: false, output: "html" });
          return <span key={i} dangerouslySetInnerHTML={{ __html: html }} />;
        }
        return <Rich key={i} text={p} />;
      })}
    </>
  );
}

function Rich({ text }: { text: string }) {
  const parts = text.split(/(\[\[[^\]]+\]\]|_{5,})/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("[[") ? (
          <u key={i} className="decoration-ink-900 decoration-2 underline-offset-4">
            {p.slice(2, -2)}
          </u>
        ) : /^_{5,}$/.test(p) ? (
          <span key={i} className="mx-0.5 inline-block w-20 translate-y-0.5 border-b-2 border-ink-900" aria-label="blank" />
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}
