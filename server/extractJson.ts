/**
 * Lenient JSON object extraction for model output.
 * Order: direct parse -> markdown fence strip -> outermost braces -> curly-quote/control repair.
 */

function parseCandidate(candidate: string): unknown {
  return JSON.parse(candidate) as unknown;
}

function stripFence(text: string): string | null {
  const match = text.match(/```(?:json|JSON)?\s*([\s\S]*?)```/);
  return match ? match[1].trim() : null;
}

function outermostObject(text: string): string | null {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  return text.slice(start, end + 1);
}

/**
 * Normalizes curly quotes, escapes literal tabs/newlines inside strings,
 * and removes trailing commas outside strings.
 */
export function repairJsonLoose(input: string): string {
  let text = input
    .replace(/[\u201C\u201D\u201E\u201F\u2033\u2036]/g, '"')
    .replace(/[\u2018\u2019\u201A\u201B\u2032]/g, "'")
    .replace(/^\uFEFF/, '')
    .replace(/\u00A0/g, ' ');

  let out = '';
  let inString = false;
  let escaped = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (inString) {
      if (escaped) {
        out += char;
        escaped = false;
      } else if (char === '\\') {
        out += char;
        escaped = true;
      } else if (char === '"') {
        out += char;
        inString = false;
      } else if (char === '\n') {
        out += '\\n';
      } else if (char === '\r') {
        // Skip CR; a following LF becomes \n, otherwise use \n.
        if (text[i + 1] !== '\n') out += '\\n';
      } else if (char === '\t') {
        out += '\\t';
      } else if (char.charCodeAt(0) < 0x20) {
        out += ' ';
      } else {
        out += char;
      }
      continue;
    }

    if (char === '"') {
      inString = true;
      out += char;
    } else {
      out += char;
    }
  }

  // Remove trailing commas before } or ] (safe: strings are already balanced).
  let cleaned = '';
  inString = false;
  escaped = false;
  for (let i = 0; i < out.length; i += 1) {
    const char = out[i];
    if (inString) {
      cleaned += char;
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') {
      inString = true;
      cleaned += char;
      continue;
    }
    if (char === ',') {
      let j = i + 1;
      while (j < out.length && /\s/.test(out[j])) j += 1;
      if (out[j] === '}' || out[j] === ']') continue;
    }
    cleaned += char;
  }

  return cleaned.trim();
}

export function extractJsonObject(text: string): Record<string, unknown> {
  if (typeof text !== 'string' || !text.trim()) {
    throw new Error('Model returned empty text');
  }

  const trimmed = text.replace(/^\uFEFF/, '').trim();
  const candidates: string[] = [];
  const fenced = stripFence(trimmed);

  candidates.push(trimmed);
  if (fenced) candidates.push(fenced);

  const outerRaw = outermostObject(trimmed);
  const outerFenced = fenced ? outermostObject(fenced) : null;
  if (outerRaw) candidates.push(outerRaw);
  if (outerFenced && outerFenced !== outerRaw) candidates.push(outerFenced);

  // Repaired variants last: they are the most permissive.
  const bases = [trimmed, fenced, outerRaw, outerFenced].filter(
    (value, index, list): value is string => Boolean(value) && list.indexOf(value) === index,
  );
  for (const base of bases) candidates.push(repairJsonLoose(base));

  let lastError: unknown = new Error('No JSON object found');
  const seen = new Set<string>();
  for (const candidate of candidates) {
    if (seen.has(candidate)) continue;
    seen.add(candidate);
    try {
      const parsed = parseCandidate(candidate);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
      lastError = new Error('JSON value is not an object');
    } catch (error) {
      lastError = error;
    }
  }

  throw new Error(`Could not parse JSON object: ${lastError instanceof Error ? lastError.message : String(lastError)}`);
}
