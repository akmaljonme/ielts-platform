import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const SYMBOLS: [RegExp, string][] = [
  [/\\leftrightarrow|\\Leftrightarrow/g, "↔"], [/\\rightarrow|\\Rightarrow|\\to\b/g, "→"], [/\\leftarrow/g, "←"],
  [/\\times/g, "×"], [/\\div/g, "÷"], [/\\cdot/g, "·"], [/\\leq?\b/g, "≤"], [/\\geq?\b/g, "≥"], [/\\neq?\b/g, "≠"], [/\\approx/g, "≈"], [/\\pm/g, "±"], [/\\pi\b/g, "π"],
  [/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "($1)/($2)"], [/\\sqrt\{([^{}]+)\}/g, "√($1)"], [/\\(?:text|mathrm|mathbf)\{([^{}]+)\}/g, "$1"], [/\\[,;! ]/g, " "], [/\\%/g, "%"],
];

/**
 * AI ba'zan matn ichida LaTeX yozadi ($\leftrightarrow$, $\frac{1}{2}$) — o'quvchi uni
 * xom holda ko'rmasligi uchun oddiy belgilarga aylantiramiz.
 */
function plain(src: string) {
  return src.replace(/\$\$?([^$\n]{1,200})\$\$?/g, (_, body: string) => {
    let s = body;
    for (const [re, to] of SYMBOLS) s = s.replace(re, to);
    return s.replace(/[{}]/g, "").replace(/\\/g, "").trim();
  });
}

export function Markdown({ children }: { children: string }) {
  return (
    <div className="md">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{plain(children)}</ReactMarkdown>
    </div>
  );
}
