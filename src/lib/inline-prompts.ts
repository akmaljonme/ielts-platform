// Imported papers sometimes keep the entire form in the instruction block.
// Move a row only when every numbered placeholder maps unambiguously.
export function inlinePrompts(text: string, prompts: string[]) {
  const lines = text.split(/\r?\n/);
  const marker = /\[(\d{1,3})\]\s*_{2,}/g;
  const rows = lines.flatMap((line, i) => {
    const matches = [...line.matchAll(marker)];
    return matches.length ? [{ line, i, matches }] : [];
  });
  if (
    !rows.length ||
    rows.length !== prompts.length ||
    rows.some((r) => r.matches.length !== 1)
  )
    return null;
  const first = Number(rows[0].matches[0][1]);
  if (rows.some((r, i) => Number(r.matches[0][1]) !== first + i)) return null;
  const expanded: string[] = [];
  let last = rows[0].i;
  for (const { line, i } of rows) {
    const prefix = lines.slice(last, i).filter(Boolean);
    const prompt = line.replace(marker, "____").trim();
    if (!prompt.replace(/[_\s.\-]/g, "")) return null;
    expanded.push([...prefix, prompt].join("\n"));
    last = i + 1;
  }
  if (lines.slice(last).some((l) => l.trim())) return null;
  return {
    instructions: lines.slice(0, rows[0].i).join("\n").trim(),
    prompts: expanded,
  };
}
