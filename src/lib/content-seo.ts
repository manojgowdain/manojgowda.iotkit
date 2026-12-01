const MAX_DESCRIPTION_LENGTH = 160;
const MAX_TITLE_LENGTH = 58;
const MAX_KEYWORDS = 12;

const stopWords = new Set([
  "about", "after", "also", "and", "any", "are", "because", "before", "being",
  "but", "can", "could", "for", "from", "get", "had", "has", "have", "how",
  "into", "its", "just", "like", "more", "most", "not", "our", "out", "over",
  "such", "than", "that", "the", "their", "them", "then", "there", "these",
  "they", "this", "those", "through", "under", "use", "using", "was", "were",
  "what", "when", "where", "which", "while", "who", "will", "with", "would",
  "you", "your",
]);

function plainText(value: string | null | undefined) {
  return (value || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/(^|\s)#{1,6}\s/g, "$1")
    .replace(/(^|\s)>\s/g, "$1")
    .replace(/[`*_~]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function truncateAtWord(value: string, maxLength: number) {
  if (value.length <= maxLength) return value;

  const contentLimit = maxLength - 3;
  const lastSpace = value.lastIndexOf(" ", contentLimit);
  const end = lastSpace > contentLimit * 0.7 ? lastSpace : contentLimit;
  return `${value.slice(0, end).trimEnd()}...`;
}

export function buildSeoTitle(preferred: string | null | undefined, fallback: string) {
  return truncateAtWord(plainText(preferred) || plainText(fallback), MAX_TITLE_LENGTH);
}

export function buildSeoDescription(
  preferred: string | null | undefined,
  sourceText: Array<string | null | undefined>,
  fallback: string,
) {
  const preferredText = plainText(preferred);
  const sources = sourceText.map(plainText).filter(Boolean);
  const bestSource = sources.find((source) => source.length >= 80) || sources[0];
  const description = preferredText || bestSource || plainText(fallback);

  return truncateAtWord(description, MAX_DESCRIPTION_LENGTH);
}

export function buildSeoKeywords(
  primaryTerms: Array<string | null | undefined>,
  supportingText: string,
) {
  const keywords = new Map<string, string>();

  for (const term of primaryTerms) {
    const keyword = plainText(term).slice(0, 80).trim();
    if (keyword && !keywords.has(keyword.toLowerCase())) {
      keywords.set(keyword.toLowerCase(), keyword);
    }
  }

  const frequencies = new Map<string, number>();
  const tokens = plainText(supportingText).toLowerCase().match(/[a-z][a-z0-9+#.-]{1,}/g) || [];
  for (const token of tokens) {
    if (stopWords.has(token) || /^\d+$/.test(token)) continue;
    frequencies.set(token, (frequencies.get(token) || 0) + 1);
  }

  const extracted = [...frequencies.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([token]) => token);

  for (const keyword of extracted) {
    if (keywords.size >= MAX_KEYWORDS) break;
    if (!keywords.has(keyword)) keywords.set(keyword, keyword);
  }

  return [...keywords.values()].slice(0, MAX_KEYWORDS);
}

export function limitSeoKeywords(keywords: string[] | undefined) {
  return buildSeoKeywords(keywords || [], "");
}
