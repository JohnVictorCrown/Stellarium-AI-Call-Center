import fs from "fs";
export function extractUSNumbers(csvText) {
  const found = csvText.match(/\+?1?[\s().-]*\d{3}[\s().-]*\d{3}[\s().-]*\d{4}/g) || [];
  const norm = found.map(s => {
    let d = s.replace(/\D/g, "");
    if (d.length === 10) d = "1" + d;
    return d.length === 11 && d.startsWith("1") ? "+" + d : null;
  }).filter(Boolean);
  return [...new Set(norm)];
}
export function loadQueue(path = "contacts.csv") {
  const numbers = extractUSNumbers(fs.readFileSync(path, "utf8"));
  const suppressed = new Set(fs.existsSync("suppression.txt") ? fs.readFileSync("suppression.txt","utf8").split(/\s+/).filter(Boolean) : []);
  const called = new Set(fs.existsSync("called_log.csv") ? fs.readFileSync("called_log.csv","utf8").split("\n").map(l=>l.split(",")[0]) : []);
  return numbers.filter(n => !suppressed.has(n) && !called.has(n));
}
