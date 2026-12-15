/**
 * 从 docs/dock2、docs/dock3、docs/dock4、docs/ground-station/o4 的官方 Markdown 文档
 * 自动提取所有 MQTT method 目录与字段元数据，生成 src/shared/protocol/generated-catalog.ts。
 */
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const DOCS_ROOT = path.join(ROOT, "docs");
const OUT_FILE = path.join(ROOT, "src/shared/protocol/generated-catalog.ts");

const SOURCES = [
  { target: "dock2", dir: path.join(DOCS_ROOT, "dock2") },
  { target: "dock3", dir: path.join(DOCS_ROOT, "dock3") },
  { target: "dock4", dir: path.join(DOCS_ROOT, "dock4") },
  { target: "o4", dir: path.join(DOCS_ROOT, "ground-station", "o4") },
];

function cleanMarkdown(text) {
  return text
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .replace(/_\{([^}]+)\}_/g, "{$1}")
    .replace(/(^|\s)_([^_\s][^_]*)_(?=\s|$|\/)/g, "$1$2")
    .replace(/\\_/g, "_")
    .replace(/\\+$/g, "")
    .trim();
}

const META_CONSTRAINT_KEYS = new Set([
  "min",
  "max",
  "step",
  "unit_name",
  "size",
  "item_type",
  "length",
  "precision",
]);

function parseConstraintObject(rawCell) {
  if (!rawCell) return null;
  const normalized = rawCell
    .replace(/\\_/g, "_")
    .replace(/\\\[/g, "[")
    .replace(/\\\]/g, "]")
    .replace(/`/g, "")
    .trim();
  const jsonStart = normalized.indexOf("{");
  const jsonEnd = normalized.lastIndexOf("}");
  if (jsonStart < 0 || jsonEnd <= jsonStart) return null;
  const candidate = normalized.slice(jsonStart, jsonEnd + 1);
  try {
    const parsed = JSON.parse(candidate);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    // 兼容部分官方文档中未加引号的数字 key，如 {1: "手动标定"}
    try {
      const quoted = candidate.replace(/([{,]\s*)(-?\d+)\s*:/g, '$1"$2":');
      const parsed = JSON.parse(quoted);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
}

function extractFieldConstraints(type, rawConstraint) {
  const lowerType = type.toLowerCase();
  const obj = parseConstraintObject(rawConstraint);
  const out = {};

  if (obj) {
    const minVal = Number(obj.min);
    if (obj.min !== undefined && obj.min !== "" && Number.isFinite(minVal)) {
      out.min = minVal;
    }
    const maxVal = Number(obj.max);
    if (obj.max !== undefined && obj.max !== "" && Number.isFinite(maxVal)) {
      out.max = maxVal;
    }

    const enumEntries = Object.entries(obj).filter(
      ([k, v]) => !META_CONSTRAINT_KEYS.has(k) && (typeof v === "string" || typeof v === "number"),
    );
    if (enumEntries.length > 0 && (lowerType.includes("enum") || lowerType.includes("bool"))) {
      out.enumOptions = enumEntries.map(([k, v]) => ({
        value: String(k),
        label: `${k} — ${String(v).trim()}`,
      }));
    }
  }

  if (!out.enumOptions && lowerType === "bool") {
    out.enumOptions = [
      { value: "false", label: "false — 关闭 / 否" },
      { value: "true", label: "true — 开启 / 是" },
    ];
  }

  return out;
}

function parseDocFile(content, moduleName, docPath) {
  const entries = [];
  const sections = content.split(/\r?\n(?=##\s+)/);

  for (const section of sections) {
    const titleMatch = section.match(/^##\s+(.+?)\r?\n/);
    if (!titleMatch) continue;
    const title = cleanMarkdown(titleMatch[1]);

    const methodMatch = section.match(/\*\*Method:\*\*\s*([^\r\n]+)/i);
    if (!methodMatch) continue;
    const method = cleanMarkdown(methodMatch[1]);
    if (!method || method.includes(" ")) continue;

    const topicMatch = section.match(/\*\*Topic:\*\*\s*([^\r\n]+)/i);
    const dirMatch = section.match(/\*\*Direction:\*\*\s*(up|down)/i);

    const topic = topicMatch ? cleanMarkdown(topicMatch[1]).replace(/\/\s+\{/g, "/{") : "";
    const direction = dirMatch ? dirMatch[1].toLowerCase() : "unknown";

    // Parse top-level Data fields (stop before reply topic block if present)
    const firstBlock = section.split(/\*\*Topic:\*\*/i)[1] ?? section;
    const fields = [];
    const tableLines = firstBlock.split(/\r?\n/);
    let inTable = false;
    for (const line of tableLines) {
      if (line.startsWith("| Column ")) {
        inTable = true;
        continue;
      }
      if (!inTable) continue;
      if (line.startsWith("| ---")) continue;
      if (!line.startsWith("|")) break;
      const rawCells = line.split("|").slice(1, -1);
      const cells = rawCells.map((c) => cleanMarkdown(c));
      if (cells.length >= 3 && cells[0] && !cells[0].startsWith("»")) {
        const fieldType = cells[2] ?? "unknown";
        const constraints = extractFieldConstraints(fieldType, rawCells[3] ?? "");
        fields.push({
          key: cells[0],
          name: cells[1] ?? cells[0],
          type: fieldType,
          ...constraints,
        });
      }
    }

    entries.push({
      method,
      title,
      module: moduleName,
      topic,
      direction,
      docPath,
      fields,
    });
  }

  return entries;
}

const catalog = { dock2: [], dock3: [], dock4: [], o4: [] };

for (const src of SOURCES) {
  const files = (await readdir(src.dir)).filter((f) => f.endsWith(".md")).sort();
  for (const file of files) {
    const full = path.join(src.dir, file);
    const content = await readFile(full, "utf-8");
    const moduleName = file.replace(/\.md$/, "");
    const relPath = path.relative(DOCS_ROOT, full).replace(/\\/g, "/");
    const parsed = parseDocFile(content, moduleName, relPath);
    catalog[src.target].push(...parsed);
  }
}

await mkdir(path.dirname(OUT_FILE), { recursive: true });

const banner = `/**
 * AUTO-GENERATED by scripts/codegen-protocol.mjs from docs/ official DJI Cloud API Markdown.
 * Do not edit manually; re-run \`pnpm protocol:codegen\` after updating docs/.
 */

export interface ProtocolMethodField {
  readonly key: string;
  readonly name: string;
  readonly type: string;
  readonly enumOptions?: ReadonlyArray<{ readonly value: string; readonly label: string }>;
  readonly min?: number;
  readonly max?: number;
}

export interface ProtocolMethodEntry {
  readonly method: string;
  readonly title: string;
  readonly module: string;
  readonly topic: string;
  readonly direction: "up" | "down" | "unknown";
  readonly docPath: string;
  readonly fields: readonly ProtocolMethodField[];
}

export type CatalogTarget = "dock2" | "dock3" | "dock4" | "o4";

export const PROTOCOL_CATALOG: Record<CatalogTarget, readonly ProtocolMethodEntry[]> = ${JSON.stringify(catalog, null, 2)} as const;
`;

await writeFile(OUT_FILE, banner, "utf-8");
console.log(
  `[codegen] Generated ${OUT_FILE}: dock2=${catalog.dock2.length}, dock3=${catalog.dock3.length}, dock4=${catalog.dock4.length}, o4=${catalog.o4.length}`,
);

// 2. 从 docs/reference/error-code.md 与 error-code-extra.md 自动提取返回码及排查建议字典
const ERROR_CODE_DOC = path.join(DOCS_ROOT, "reference", "error-code.md");
const ERROR_CODE_EXTRA_DOC = path.join(DOCS_ROOT, "reference", "error-code-extra.md");
const ERROR_CODE_OUT = path.join(ROOT, "src/shared/protocol/generated-error-codes.ts");

function cleanErrorCell(raw) {
  return raw
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "$1")
    .replace(/\\_/g, "_")
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .split("\n")
    .map((part) => part.trim())
    .filter(Boolean)
    .join("；")
    .trim();
}

function expandErrorCodes(cell) {
  const cleaned = cell.replace(/<br\s*\/?>/gi, "").trim();
  const rangeMatch = cleaned.match(/^(\d{3,10})\s*-\s*(\d{3,10})$/);
  if (rangeMatch) {
    const start = Number(rangeMatch[1]);
    const end = Number(rangeMatch[2]);
    if (Number.isFinite(start) && Number.isFinite(end) && end >= start && end - start <= 50) {
      const list = [];
      for (let c = start; c <= end; c++) list.push(c);
      return list;
    }
  }
  const singleMatch = cleaned.match(/^(\d{3,10})$/);
  if (singleMatch) {
    const code = Number(singleMatch[1]);
    if (Number.isFinite(code)) return [code];
  }
  return [];
}

const errorDoc = await readFile(ERROR_CODE_DOC, "utf-8");
const errorCodes = {};
const errorSolutions = {};

for (const line of errorDoc.split(/\r?\n/)) {
  const m = line.match(/^\|\s*(\d{3,10})\s*\|\s*(.+?)\s*\|$/);
  if (!m) continue;
  const code = Number(m[1]);
  const desc = cleanMarkdown(m[2]);
  if (Number.isFinite(code) && desc) {
    errorCodes[code] = desc;
  }
}

try {
  const extraDoc = await readFile(ERROR_CODE_EXTRA_DOC, "utf-8");
  for (const line of extraDoc.split(/\r?\n/)) {
    if (!line.trim().startsWith("|")) continue;
    const cells = line.split("|").slice(1, -1);
    if (cells.length < 2) continue;
    const codes = expandErrorCodes(cells[0] ?? "");
    if (codes.length === 0) continue;
    const desc = cleanErrorCell(cells[1] ?? "");
    const solution = cleanErrorCell(cells[2] ?? "");

    for (const code of codes) {
      if (desc && !errorCodes[code]) {
        errorCodes[code] = desc;
      } else if (!errorCodes[code] && solution) {
        // 少数条目仅给出排查建议、未给简短描述时，用排查建议作为兜底说明
        errorCodes[code] = solution;
      }
      if (solution) {
        const existingSol = errorSolutions[code];
        if (!existingSol) {
          errorSolutions[code] = solution;
        } else if (!existingSol.includes(solution) && !solution.includes(existingSol)) {
          errorSolutions[code] = `${existingSol}；${solution}`;
        } else if (solution.length > existingSol.length) {
          errorSolutions[code] = solution;
        }
      }
    }
  }
} catch {
  // error-code-extra.md 为可选补充源
}

const errorBanner = `/**
 * AUTO-GENERATED by scripts/codegen-protocol.mjs from docs/reference/error-code.md & error-code-extra.md.
 * Do not edit manually; re-run \`pnpm protocol:codegen\` after updating docs/.
 */

export const DJI_ERROR_CODES: Record<number, string> = ${JSON.stringify(errorCodes, null, 2)};

export const DJI_ERROR_SOLUTIONS: Record<number, string> = ${JSON.stringify(errorSolutions, null, 2)};
`;

await writeFile(ERROR_CODE_OUT, errorBanner, "utf-8");
console.log(
  `[codegen] Generated ${ERROR_CODE_OUT}: ${Object.keys(errorCodes).length} error codes, ${Object.keys(errorSolutions).length} troubleshooting hints`,
);

// 3. 从 docs/reference/hms.json 与可选 hms-extra.json 提取官方中文 HMS 健康告警文案字典
const HMS_DOC = path.join(DOCS_ROOT, "reference", "hms.json");
const HMS_EXTRA_DOC = path.join(DOCS_ROOT, "reference", "hms-extra.json");
const HMS_OUT = path.join(ROOT, "src/shared/protocol/generated-hms.ts");

function mergeHmsEntries(target, raw) {
  for (const [rawKey, entry] of Object.entries(raw)) {
    if (!entry || typeof entry !== "object") continue;
    const normalizedKey = rawKey.toLowerCase();
    // 跳过官方源中的拼写重复键（如 fpv_tip_0x0x161000c5）
    if (normalizedKey.includes("0x0x")) continue;
    const zh = typeof entry.zh === "string" ? entry.zh.trim() : "";
    const en = typeof entry.en === "string" ? entry.en.trim() : "";
    const text = zh || en;
    if (!text) continue;
    target[normalizedKey] = text;
  }
}

const hmsRaw = JSON.parse(await readFile(HMS_DOC, "utf-8"));
const hmsDict = {};
mergeHmsEntries(hmsDict, hmsRaw);

try {
  const extraRaw = JSON.parse(await readFile(HMS_EXTRA_DOC, "utf-8"));
  mergeHmsEntries(hmsDict, extraRaw);
} catch {
  // hms-extra.json 为可选补充源，用于登记官方 hms.json 暂未同步的新固件告警码
}

const hmsBanner = `/**
 * AUTO-GENERATED by scripts/codegen-protocol.mjs from docs/reference/hms.json & optional hms-extra.json.
 * Do not edit manually; re-run \`pnpm protocol:codegen\` after updating docs/.
 */

export const DJI_HMS_MESSAGES: Record<string, string> = ${JSON.stringify(hmsDict, null, 2)};
`;

await writeFile(HMS_OUT, hmsBanner, "utf-8");
console.log(`[codegen] Generated ${HMS_OUT}: ${Object.keys(hmsDict).length} HMS templates`);
