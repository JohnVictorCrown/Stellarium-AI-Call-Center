import fs from "node:fs";

/** Extract US (+1) numbers from any CSV text, normalize to E.164, dedupe. */
export function extractUSNumbers(csvText: string): string[] {
  const found =
    csvText.match(/\+?1?[\s().-]*\d{3}[\s().-]*\d{3}[\s().-]*\d{4}/g) ?? [];
  const norm = found
    .map((s): string | null => {
      let d = s.replace(/\D/g, "");
      if (d.length === 10) d = "1" + d;
      return d.length === 11 && d.startsWith("1") ? "+" + d : null;
    })
    .filter((n): n is string => n !== null);
  return [...new Set(norm)];
}

/**
 * Load the call queue from a contacts CSV: US numbers only, minus
 * suppression.txt (opt-outs) and numbers already in called_log.csv.
 * Returns an empty queue (with a warning) if the CSV does not exist yet.
 */
export function loadQueue(path = "contacts.csv"): string[] {
  if (!fs.existsSync(path)) {
    console.warn(`[dialer] ${path} not found — queue is empty`);
    return [];
  }
  const numbers = extractUSNumbers(fs.readFileSync(path, "utf8"));
  const suppressed = new Set<string>(
    fs.existsSync("suppression.txt")
      ? fs.readFileSync("suppression.txt", "utf8").split(/\s+/).filter(Boolean)
      : [],
  );
  const called = new Set<string>(
    fs.existsSync("called_log.csv")
      ? fs
          .readFileSync("called_log.csv", "utf8")
          .split("\n")
          .map((l) => l.split(",")[0] ?? "")
      : [],
  );
  return numbers.filter((n) => !suppressed.has(n) && !called.has(n));
}
