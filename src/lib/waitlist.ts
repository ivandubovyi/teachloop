import path from "path";
import { promises as fs } from "fs";
import ExcelJS from "exceljs";

const DATA_DIR = path.join(process.cwd(), "data");
const WAITLIST_PATH = path.join(DATA_DIR, "waitlist.xlsx");

type WaitlistResult = {
  count: number;
  joinedAt: string;
};

async function ensureWorkbook(): Promise<ExcelJS.Workbook> {
  await fs.mkdir(DATA_DIR, { recursive: true });

  const workbook = new ExcelJS.Workbook();

  try {
    await fs.access(WAITLIST_PATH);
    await workbook.xlsx.readFile(WAITLIST_PATH);
  } catch {
    const sheet = workbook.addWorksheet("Waitlist");
    sheet.columns = [
      { header: "Email", key: "email", width: 36 },
      { header: "Joined At", key: "joinedAt", width: 28 },
    ];
    sheet.getRow(1).font = { bold: true };
    await workbook.xlsx.writeFile(WAITLIST_PATH);
  }

  if (!workbook.getWorksheet("Waitlist")) {
    const sheet = workbook.addWorksheet("Waitlist");
    sheet.columns = [
      { header: "Email", key: "email", width: 36 },
      { header: "Joined At", key: "joinedAt", width: 28 },
    ];
    sheet.getRow(1).font = { bold: true };
  }

  return workbook;
}

function getSheet(workbook: ExcelJS.Workbook): ExcelJS.Worksheet {
  const sheet = workbook.getWorksheet("Waitlist");
  if (!sheet) {
    throw new Error("Waitlist sheet missing");
  }
  return sheet;
}

function countEntries(sheet: ExcelJS.Worksheet): number {
  let count = 0;
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const email = String(row.getCell(1).value ?? "").trim();
    if (email) count += 1;
  });
  return count;
}

export async function getWaitlistCount(): Promise<number> {
  const workbook = await ensureWorkbook();
  return countEntries(getSheet(workbook));
}

export async function addToWaitlist(email: string): Promise<WaitlistResult> {
  const normalized = email.trim().toLowerCase();
  const workbook = await ensureWorkbook();
  const sheet = getSheet(workbook);

  let duplicate = false;
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const existing = String(row.getCell(1).value ?? "")
      .trim()
      .toLowerCase();
    if (existing === normalized) duplicate = true;
  });

  if (duplicate) {
    const error = new Error("Duplicate email") as Error & { code?: string };
    error.code = "DUPLICATE";
    throw error;
  }

  const joinedAt = new Date().toISOString();
  sheet.addRow([normalized, joinedAt]);
  await workbook.xlsx.writeFile(WAITLIST_PATH);

  return { count: countEntries(sheet), joinedAt };
}
