import { normalizeName } from "./teamNames";

export interface PastedTeam {
  name: string;
  delegate?: string;
}

export interface ParsedPastedTeams {
  teams: PastedTeam[];
  ignored: number;
}

const stripListPrefix = (value: string): string => {
  let result = value.trim();
  let previous: string;
  do {
    previous = result;
    result = result
      .replace(/^\d+\s*[.)]\s*/, "")
      .replace(/^[-*•▪◦]\s*/, "")
      .replace(/^(?:\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*\s*)+/u, "")
      .trim();
  } while (result !== previous);
  return result;
};

const rowValues = (line: string): string[] => {
  const separator = /[\t;,]| (?:-|–|—) /u;
  const match = separator.exec(line);
  if (!match) return [line.trim()];
  const name = line.slice(0, match.index).trim();
  const delegate = line.slice(match.index + match[0].length).trim();
  return [name, delegate];
};

/** Parses one team per line from spreadsheet or chat text, keeping the first normalized name. */
export function parsePastedTeams(text: string): ParsedPastedTeams {
  if (text.length === 0) return { teams: [], ignored: 0 };
  const teams: PastedTeam[] = [];
  const names = new Set<string>();
  let ignored = 0;

  for (const line of text.split(/\r?\n/)) {
    const cleaned = stripListPrefix(line);
    if (!cleaned) {
      ignored += 1;
      continue;
    }

    const [name, delegate] = rowValues(cleaned);
    if (!name || names.has(normalizeName(name))) {
      ignored += 1;
      continue;
    }

    names.add(normalizeName(name));
    teams.push({ name, ...(delegate ? { delegate } : {}) });
  }

  return { teams, ignored };
}
