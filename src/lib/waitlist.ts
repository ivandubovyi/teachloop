import path from "path";
import { promises as fs } from "fs";
import ExcelJS from "exceljs";

const IS_PROD = process.env.NODE_ENV === "production";
const DATA_DIR =
  process.env.WAITLIST_DATA_DIR ||
  (IS_PROD ? path.join("/tmp", "teachloop-waitlist") : path.join(process.cwd(), "data"));
const WAITLIST_XLSX = path.join(DATA_DIR, "waitlist.xlsx");
const WAITLIST_CSV = path.join(DATA_DIR, "waitlist.csv");
const GIST_ID = process.env.WAITLIST_GIST_ID;
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
const GIST_FILENAME = "waitlist.csv";

type WaitlistEntry = {
  email: string;
  joinedAt: string;
};

type WaitlistResult = {
  count: number;
  joinedAt: string;
};

let writeChain: Promise<void> = Promise.resolve();

function enqueueWrite<T>(task: () => Promise<T>): Promise<T> {
  const run = writeChain.then(task, task);
  writeChain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function parseCsv(content: string): WaitlistEntry[] {
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const entries: WaitlistEntry[] = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (i === 0 && /^email,/i.test(line)) continue;

    const comma = line.indexOf(",");
    if (comma === -1) continue;

    const email = line
      .slice(0, comma)
      .trim()
      .replace(/^"|"$/g, "")
      .toLowerCase();
    const joinedAt = line
      .slice(comma + 1)
      .trim()
      .replace(/^"|"$/g, "");

    if (email) entries.push({ email, joinedAt });
  }

  return entries;
}

function toCsv(entries: WaitlistEntry[]): string {
  const rows = [
    "Email,Joined At",
    ...entries.map((entry) => `${entry.email},${entry.joinedAt}`),
  ];
  return `${rows.join("\n")}\n`;
}

function mergeEntries(...groups: WaitlistEntry[][]): WaitlistEntry[] {
  const byEmail = new Map<string, WaitlistEntry>();

  for (const group of groups) {
    for (const entry of group) {
      const existing = byEmail.get(entry.email);
      if (!existing || entry.joinedAt < existing.joinedAt) {
        byEmail.set(entry.email, entry);
      }
    }
  }

  return [...byEmail.values()].sort((a, b) =>
    a.joinedAt.localeCompare(b.joinedAt),
  );
}

function gistConfigured(): boolean {
  return Boolean(GIST_ID && GITHUB_TOKEN);
}

async function writeLocalFiles(entries: WaitlistEntry[]): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(WAITLIST_CSV, toCsv(entries), "utf8");

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Waitlist");
    sheet.columns = [
      { header: "Email", key: "email", width: 36 },
      { header: "Joined At", key: "joinedAt", width: 28 },
    ];
    sheet.getRow(1).font = { bold: true };
    for (const entry of entries) {
      sheet.addRow([entry.email, entry.joinedAt]);
    }
    await workbook.xlsx.writeFile(WAITLIST_XLSX);
  } catch (error) {
    // Serverless filesystems are often read-only outside /tmp.
    console.error("Local waitlist sheet write skipped", error);
  }
}

async function readLocalEntries(): Promise<WaitlistEntry[]> {
  try {
    const csv = await fs.readFile(WAITLIST_CSV, "utf8");
    return parseCsv(csv);
  } catch {
    // Fall through to Excel.
  }

  try {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(WAITLIST_XLSX);
    const sheet = workbook.getWorksheet("Waitlist");
    if (!sheet) return [];

    const entries: WaitlistEntry[] = [];
    sheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return;
      const email = String(row.getCell(1).value ?? "")
        .trim()
        .toLowerCase();
      const joinedAt = String(row.getCell(2).value ?? "").trim();
      if (email) entries.push({ email, joinedAt });
    });
    return entries;
  } catch {
    return [];
  }
}

async function fetchGistEntries(): Promise<WaitlistEntry[]> {
  if (!gistConfigured()) {
    throw new Error("WAITLIST_GIST_ID and GITHUB_TOKEN are required");
  }

  const res = await fetch(`https://api.github.com/gists/${GIST_ID}`, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "Cache-Control": "no-cache",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to read waitlist gist (${res.status})`);
  }

  const data = (await res.json()) as {
    files?: Record<string, { content?: string } | undefined>;
  };
  const content = data.files?.[GIST_FILENAME]?.content ?? "Email,Joined At\n";
  return parseCsv(content);
}

async function saveGistEntries(entries: WaitlistEntry[]): Promise<void> {
  if (!gistConfigured()) {
    throw new Error("WAITLIST_GIST_ID and GITHUB_TOKEN are required");
  }

  const res = await fetch(`https://api.github.com/gists/${GIST_ID}`, {
    method: "PATCH",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      files: {
        [GIST_FILENAME]: {
          content: toCsv(entries),
        },
      },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Failed to update waitlist gist (${res.status}): ${body}`);
  }
}

async function loadEntries(): Promise<WaitlistEntry[]> {
  if (!gistConfigured()) {
    if (IS_PROD) {
      throw new Error("Waitlist storage is not configured");
    }
    return readLocalEntries();
  }

  const remote = await fetchGistEntries();
  const local = await readLocalEntries();
  return mergeEntries(remote, local);
}

async function persistEntries(entries: WaitlistEntry[]): Promise<void> {
  await saveGistEntries(entries);
  await writeLocalFiles(entries);
}

export async function getWaitlistCount(): Promise<number> {
  return enqueueWrite(async () => {
    const entries = await loadEntries();
    await writeLocalFiles(entries);
    return entries.length;
  });
}

export async function addToWaitlist(email: string): Promise<WaitlistResult> {
  return enqueueWrite(async () => {
    const normalized = email.trim().toLowerCase();
    const entries = await loadEntries();

    if (entries.some((entry) => entry.email === normalized)) {
      const error = new Error("Duplicate email") as Error & { code?: string };
      error.code = "DUPLICATE";
      throw error;
    }

    const joinedAt = new Date().toISOString();
    const next = mergeEntries(entries, [{ email: normalized, joinedAt }]);
    await persistEntries(next);

    return { count: next.length, joinedAt };
  });
}

export function getWaitlistGistUrl(): string | null {
  if (!GIST_ID) return null;
  return `https://gist.github.com/${GIST_ID}`;
}
