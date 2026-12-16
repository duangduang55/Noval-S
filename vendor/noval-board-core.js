var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames2 = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames2(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var main_exports = {};
__export(main_exports, {
  default: () => NovalBoardPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian21 = require("obsidian");
var import_obsidian = require("obsidian");
function sanitizeBaseUrl(raw) {
  let value = (raw != null ? raw : "").trim().replace(/\s+/g, "");
  const duplicated = /^(https?:\/\/)+(https?:\/\/.*)$/i.exec(value);
  if (duplicated)
    value = duplicated[2];
  return value.replace(/\/+$/, "");
}
function hostOf(url) {
  try {
    return new URL(url).host || url;
  } catch (e) {
    return url;
  }
}
function describeNetworkError(error, url) {
  const message = error instanceof Error ? error.message : String(error);
  const host = hostOf(url);
  if (message.includes("ERR_NAME_NOT_RESOLVED")) {
    return `\u57DF\u540D\u65E0\u6CD5\u89E3\u6790\uFF1A${host}
\u8BF7\u68C0\u67E5\u300C\u63A5\u53E3\u5730\u5740\u300D\u662F\u5426\u5B8C\u6574\u4E14\u6CA1\u6709\u91CD\u590D\u7684 https://\uFF08\u6B63\u786E\u793A\u4F8B\uFF1Ahttps://api.deepseek.com/v1\uFF09`;
  }
  if (message.includes("ERR_CONNECTION_REFUSED")) {
    return `\u8FDE\u63A5\u88AB\u62D2\u7EDD\uFF1A${host}
\u5982\u679C\u4F7F\u7528\u672C\u5730\u6A21\u578B\uFF0C\u8BF7\u786E\u8BA4\u670D\u52A1\u5DF2\u7ECF\u542F\u52A8\u3002`;
  }
  if (message.includes("ERR_INTERNET_DISCONNECTED")) {
    return "\u5F53\u524D\u6CA1\u6709\u7F51\u7EDC\u8FDE\u63A5\u3002";
  }
  if (message.includes("ERR_CERT") || message.includes("SSL")) {
    return `HTTPS \u8BC1\u4E66\u6821\u9A8C\u5931\u8D25\uFF1A${host}`;
  }
  if (message.toLowerCase().includes("timeout")) {
    return `\u8BF7\u6C42\u8D85\u65F6\uFF1A${host}`;
  }
  return `${message}
\u8BF7\u6C42\u5730\u5740\uFF1A${url}`;
}
var CAPABILITY_PRESETS = [
  { match: /claude|sonnet|opus|haiku/i, label: "Anthropic Claude", contextWindow: 2e5, maxOutput: 32e3 },
  { match: /gemini/i, label: "Google Gemini", contextWindow: 1e6, maxOutput: 32768 },
  { match: /gpt-5|gpt-4\.1|gpt-4o|o3|o4-mini/i, label: "OpenAI", contextWindow: 4e5, maxOutput: 32768 },
  { match: /deepseek/i, label: "DeepSeek", contextWindow: 1e6, maxOutput: 32768 },
  { match: /kimi|moonshot/i, label: "Moonshot Kimi", contextWindow: 1e6, maxOutput: 32768 },
  { match: /glm|zhipu|chatglm|智谱/i, label: "\u667A\u8C31 GLM", contextWindow: 1e6, maxOutput: 32768 },
  { match: /qwen|qwq|tongyi|通义/i, label: "\u901A\u4E49\u5343\u95EE", contextWindow: 1e6, maxOutput: 32768 },
  { match: /doubao|skylark|seed-oss/i, label: "\u8C46\u5305", contextWindow: 256e3, maxOutput: 16384 },
  { match: /ernie|wenxin|文心/i, label: "\u6587\u5FC3\u4E00\u8A00", contextWindow: 128e3, maxOutput: 8192 },
  { match: /minimax|abab/i, label: "MiniMax", contextWindow: 245e3, maxOutput: 16384 },
  { match: /llama|mistral|ollama|lmstudio|local/i, label: "\u672C\u5730\u6A21\u578B", contextWindow: 32768, maxOutput: 8192 }
];
var FALLBACK_CAPABILITY = {
  contextWindow: 128e3,
  maxOutput: 8192,
  source: "fallback"
};
function inferCapability(model) {
  const hit = CAPABILITY_PRESETS.find((preset) => preset.match.test(model != null ? model : ""));
  if (!hit)
    return { ...FALLBACK_CAPABILITY };
  return {
    contextWindow: hit.contextWindow,
    maxOutput: hit.maxOutput,
    source: "preset"
  };
}
function isCapabilitySane(value) {
  const cap = value;
  if (!cap || typeof cap !== "object")
    return false;
  const { contextWindow, maxOutput } = cap;
  if (!isSaneNumber(contextWindow, 1e3, 1e7))
    return false;
  if (!isSaneNumber(maxOutput, 64, 1e6))
    return false;
  return maxOutput < contextWindow;
}
function isSaneNumber(value, min, max) {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
}
function formatTokens(value) {
  if (!Number.isFinite(value) || value <= 0)
    return "?";
  if (value >= 1e6) {
    const millions = value / 1e6;
    return `${Number.isInteger(millions) ? millions : millions.toFixed(1)}M`;
  }
  if (value >= 1e3) {
    const thousands = value / 1e3;
    return `${Number.isInteger(thousands) ? thousands : thousands.toFixed(1)}K`;
  }
  return String(Math.round(value));
}
function describeCapability(capability) {
  if (!capability)
    return "\u672A\u8BBE\u7F6E";
  return `${formatTokens(capability.contextWindow)} \u7A97\u53E3 \xB7 ${formatTokens(capability.maxOutput)} \u8F93\u51FA`;
}
function capabilitySourceLabel(source) {
  if (source === "probe")
    return "\u63A5\u53E3\u63A2\u6D4B";
  if (source === "manual")
    return "\u624B\u52A8\u8BBE\u7F6E";
  if (source === "preset")
    return "\u9884\u8BBE\u63A8\u65AD";
  return "\u4FDD\u5B88\u9ED8\u8BA4";
}
async function probeCapability(profile) {
  const notes = [];
  if (profile.protocol === "openai") {
    const fromList = await probeOpenAI(profile, notes);
    if (fromList)
      return { capability: fromList, notes };
    notes.push("\u63A5\u53E3\u6CA1\u6709\u8FD4\u56DE\u7A97\u53E3\u4FE1\u606F\uFF0C\u4FDD\u7559\u9884\u8BBE\u503C\uFF1B\u53EF\u624B\u52A8\u586B\u5199\u6821\u6B63\u3002");
    return { capability: null, notes };
  }
  const fromError = await probeAnthropic(profile, notes);
  if (fromError)
    return { capability: fromError, notes };
  notes.push(
    "Anthropic \u534F\u8BAE\u6CA1\u6709\u6A21\u578B\u5217\u8868\u63A5\u53E3\uFF0C\u8FD9\u4E2A\u7F51\u5173\u4E5F\u6CA1\u6709\u62A5\u51FA\u4E0A\u9650\uFF0C\u4FDD\u7559\u9884\u8BBE\u503C\uFF1B\u53EF\u624B\u52A8\u586B\u5199\u6821\u6B63\u3002"
  );
  return { capability: null, notes };
}
async function probeOpenAI(profile, notes) {
  var _a, _b, _c;
  const url = `${sanitizeBaseUrl(profile.baseUrl)}/models`;
  let body;
  try {
    const response = await (0, import_obsidian.requestUrl)({
      url,
      method: "GET",
      headers: { Authorization: `Bearer ${profile.apiKey}` },
      throw: false
    });
    if (response.status >= 400) {
      notes.push(`\u6A21\u578B\u5217\u8868\u63A5\u53E3\u8FD4\u56DE ${response.status}\uFF0C\u6539\u7528\u624B\u52A8\u503C\u3002`);
      return null;
    }
    body = response.text;
  } catch (error) {
    notes.push("\u6A21\u578B\u5217\u8868\u63A5\u53E3\u8FDE\u4E0D\u4E0A\uFF0C\u6539\u7528\u624B\u52A8\u503C\u3002");
    return null;
  }
  let parsed;
  try {
    parsed = JSON.parse(body);
  } catch (e) {
    notes.push("\u6A21\u578B\u5217\u8868\u4E0D\u662F\u5408\u6CD5 JSON\uFF0C\u6539\u7528\u624B\u52A8\u503C\u3002");
    return null;
  }
  const entries = (_a = parsed.data) != null ? _a : [];
  const modelId = (entry) => typeof entry.id === "string" ? entry.id : "";
  const target = (_b = entries.find((entry) => modelId(entry) === profile.model)) != null ? _b : entries.find((entry) => modelId(entry).includes(profile.model));
  if (!target) {
    notes.push("\u6A21\u578B\u5217\u8868\u91CC\u6CA1\u6709\u8FD9\u4E2A\u6A21\u578B\uFF0C\u6539\u7528\u624B\u52A8\u503C\u3002");
    return null;
  }
  const provider = (_c = target.top_provider) != null ? _c : {};
  const contextWindow = firstNumber([
    target.context_length,
    target.context_window,
    target.max_context_length,
    target.max_model_len,
    provider.context_length
  ]);
  const maxOutput = firstNumber([
    target.max_output_tokens,
    target.max_completion_tokens,
    provider.max_completion_tokens
  ]);
  if (!contextWindow) {
    notes.push("\u6A21\u578B\u5217\u8868\u6CA1\u6709\u7ED9\u7A97\u53E3\u5927\u5C0F\uFF0C\u6539\u7528\u624B\u52A8\u503C\u3002");
    return null;
  }
  return {
    contextWindow: Math.round(contextWindow),
    maxOutput: Math.round(maxOutput != null ? maxOutput : Math.min(8192, contextWindow / 4)),
    source: "probe"
  };
}
async function probeAnthropic(profile, notes) {
  var _a, _b, _c, _d;
  const base = sanitizeBaseUrl(profile.baseUrl);
  const url = base.endsWith("/v1") ? `${base}/messages` : `${base}/v1/messages`;
  try {
    const response = await (0, import_obsidian.requestUrl)({
      url,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": profile.apiKey,
        "anthropic-version": "2023-06-01"
      },
      // An impossible cap: a strict gateway answers with the real maximum.
      body: JSON.stringify({
        model: profile.model,
        max_tokens: 4e6,
        messages: [{ role: "user", content: "ping" }]
      }),
      throw: false
    });
    if (response.status < 400) {
      notes.push("\u7F51\u5173\u6CA1\u6709\u6821\u9A8C max_tokens \u4E0A\u9650\uFF0C\u65E0\u6CD5\u901A\u8FC7\u62A5\u9519\u63A2\u5230\u771F\u5B9E\u503C\u3002");
      return null;
    }
    const text = (_a = response.text) != null ? _a : "";
    const hit = (_b = text.match(/(\d{3,7})\s*(?:tokens?|个\s*token)?[^0-9]{0,20}(?:maximum|max|上限)/i)) != null ? _b : text.match(/(?:maximum|max|上限)[^0-9]{0,24}(\d{3,7})/i);
    if (hit) {
      const value = Number(hit[1]);
      if (Number.isFinite(value) && value >= 256 && value <= 1e6) {
        const contextWindow = (_d = (_c = profile.capability) == null ? void 0 : _c.contextWindow) != null ? _d : 0;
        if (!isCapabilitySane({ contextWindow, maxOutput: value, source: "probe" })) {
          notes.push("\u53EA\u63A2\u5230\u8F93\u51FA\u4E0A\u9650\uFF0C\u7F3A\u5C11\u7A97\u53E3\u5927\u5C0F\uFF0C\u8BF7\u624B\u52A8\u8865\u5168\u3002");
          return null;
        }
        return { contextWindow, maxOutput: value, source: "probe" };
      }
    }
    notes.push("\u62A5\u9519\u91CC\u6CA1\u6709\u53EF\u89E3\u6790\u7684\u4E0A\u9650\u6570\u5B57\uFF0C\u4FDD\u7559\u9884\u8BBE\u503C\u3002");
    return null;
  } catch (error) {
    notes.push("\u63A2\u6D4B\u8BF7\u6C42\u5931\u8D25\uFF0C\u4FDD\u7559\u9884\u8BBE\u503C\u3002");
    return null;
  }
}
function firstNumber(values) {
  for (const value of values) {
    if (typeof value === "number" && Number.isFinite(value) && value > 0)
      return value;
    if (typeof value === "string" && /^\d+$/.test(value))
      return Number(value);
  }
  return null;
}
var GALLERY_FOLDER = "\u753B\u5E03";
var DEFAULT_GALLERY_SETTINGS = {
  boardFolder: GALLERY_FOLDER
};
var DEFAULT_CONTEXT_POLICY = {
  safetyTokens: 1024,
  ladder: [2e3, 800, 400, 200],
  noteFloorChars: 700,
  noteCapChars: 2e4,
  batchThreshold: 80
};
var DEFAULT_SETTINGS2 = {
  showBadge: true,
  badgeFormat: "date",
  boardFolder: "",
  cardFolder: "",
  ai: {
    enabled: false,
    activeId: "",
    profiles: [],
    thinking: "auto",
    onOverflow: "auto",
    continuations: 3,
    policy: { ...DEFAULT_CONTEXT_POLICY }
  },
  conversations: [],
  noval: { ...DEFAULT_GALLERY_SETTINGS }
};
function activeProfile(ai) {
  var _a, _b;
  return (_b = (_a = ai.profiles.find((profile) => profile.id === ai.activeId)) != null ? _a : ai.profiles[0]) != null ? _b : null;
}
function normalizeNovalSettings(raw) {
  const value = raw != null ? raw : {};
  const folder = typeof value.boardFolder === "string" ? value.boardFolder.trim() : "";
  return {
    boardFolder: folder || DEFAULT_GALLERY_SETTINGS.boardFolder
  };
}
function normalizeAISettings(raw) {
  var _a, _b, _c, _d, _e, _f;
  const value = raw != null ? raw : {};
  if (Array.isArray(value.profiles)) {
    const profiles = value.profiles.map((profile2) => normalizeProfile(profile2));
    const activeId = typeof value.activeId === "string" ? value.activeId : "";
    const exists = profiles.some((profile2) => profile2.id === activeId);
    return {
      enabled: Boolean(value.enabled),
      activeId: exists ? activeId : (_b = (_a = profiles[0]) == null ? void 0 : _a.id) != null ? _b : "",
      profiles,
      thinking: thinkingOr(value.thinking, "auto"),
      onOverflow: value.onOverflow === "ask" ? "ask" : "auto",
      continuations: clampNumber(value.continuations, 0, 8, 3),
      policy: normalizePolicy(value.policy)
    };
  }
  const legacy = value;
  const hasLegacy = Boolean(legacy.baseUrl || legacy.model || legacy.apiKey);
  const profile = {
    id: "default",
    name: legacy.model || "\u9ED8\u8BA4\u914D\u7F6E",
    protocol: legacy.protocol === "anthropic" ? "anthropic" : "openai",
    baseUrl: (_c = legacy.baseUrl) != null ? _c : "",
    model: (_d = legacy.model) != null ? _d : "",
    apiKey: (_e = legacy.apiKey) != null ? _e : "",
    capability: inferCapability((_f = legacy.model) != null ? _f : ""),
    thinking: "auto",
    cache: true
  };
  return {
    enabled: Boolean(legacy.enabled),
    activeId: hasLegacy ? profile.id : "",
    profiles: hasLegacy ? [profile] : [],
    thinking: "auto",
    onOverflow: "auto",
    continuations: 3,
    policy: { ...DEFAULT_CONTEXT_POLICY }
  };
}
function normalizeProfile(profile) {
  var _a;
  const capability = isCapabilitySane(profile.capability) ? profile.capability : inferCapability((_a = profile.model) != null ? _a : "");
  return {
    ...profile,
    capability,
    thinking: thinkingOr(profile.thinking, "auto"),
    cache: profile.cache !== false
  };
}
function normalizePolicy(raw) {
  const value = raw != null ? raw : {};
  const ladder = Array.isArray(value.ladder) ? value.ladder.filter((step) => typeof step === "number" && Number.isFinite(step) && step >= 0).map((step) => Math.round(step)).sort((a, b) => b - a) : [];
  return {
    safetyTokens: clampNumber(value.safetyTokens, 0, 32e3, DEFAULT_CONTEXT_POLICY.safetyTokens),
    ladder: ladder.length > 0 ? ladder : [...DEFAULT_CONTEXT_POLICY.ladder],
    noteFloorChars: clampNumber(
      value.noteFloorChars,
      0,
      1e4,
      DEFAULT_CONTEXT_POLICY.noteFloorChars
    ),
    noteCapChars: clampNumber(
      value.noteCapChars,
      200,
      2e5,
      DEFAULT_CONTEXT_POLICY.noteCapChars
    ),
    batchThreshold: clampNumber(
      value.batchThreshold,
      10,
      1e3,
      DEFAULT_CONTEXT_POLICY.batchThreshold
    )
  };
}
function clampNumber(value, min, max, fallback) {
  if (typeof value !== "number" || !Number.isFinite(value))
    return fallback;
  return Math.round(Math.min(max, Math.max(min, value)));
}
function thinkingOr(value, fallback) {
  return value === "on" || value === "off" ? value : fallback;
}
var import_obsidian3 = require("obsidian");
var import_obsidian2 = require("obsidian");
var BOARD_EXTENSION = "noval";
function blankBoardData() {
  return { version: 1, nodes: [], edges: [] };
}
async function nextBoardPath(app, folder) {
  const dir = folder.replace(/^\/+|\/+$/g, "");
  const adapter = app.vault.adapter;
  const base = "\u672A\u547D\u540D";
  let name = `${base}.${BOARD_EXTENSION}`;
  let index = 1;
  let path = dir ? `${dir}/${name}` : name;
  while (await adapter.exists(path)) {
    name = `${base} ${index}.${BOARD_EXTENSION}`;
    path = dir ? `${dir}/${name}` : name;
    index += 1;
  }
  return path;
}
function listBoards(app) {
  return app.vault.getFiles().filter((file) => file.extension.toLowerCase() === BOARD_EXTENSION).sort((a, b) => b.stat.mtime - a.stat.mtime);
}
var PAD = 7;
var MAX_NODES = 14;
var MAX_CARDS = 6;
var TEXT_CAP = 96;
var blockCache = /* @__PURE__ */ new Map();
function clean(text) {
  return text.replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, "$2").replace(/\[\[([^\]]*)\]\]/g, "$1").replace(/[*_`>#~]/g, "").replace(/\s+/g, " ").trim();
}
function cut(text, max = TEXT_CAP) {
  const value = clean(text);
  return value.length > max ? `${value.slice(0, max)}\u2026` : value;
}
function baseName(path) {
  var _a;
  const name = (_a = path.split("/").pop()) != null ? _a : path;
  return name.replace(/\.[^.]+$/, "");
}
function toneOf(node2) {
  const color = node2.color;
  if (!color)
    return "";
  return color;
}
async function blockText(app, node2) {
  if (node2.type !== "card")
    return "";
  const card = node2;
  if (!card.file || !card.blockId)
    return "";
  const file = app.vault.getAbstractFileByPath(card.file);
  if (!(file instanceof import_obsidian2.TFile))
    return "";
  const key = `${file.path}@${file.stat.mtime}`;
  const cached = blockCache.get(key);
  if (cached !== void 0)
    return cached;
  let excerpt = "";
  try {
    const content = await app.vault.cachedRead(file);
    const marker = `^${card.blockId}`;
    const lines = content.split(/\r?\n/);
    const at = lines.findIndex((line) => line.includes(marker));
    if (at >= 0) {
      const parts = [lines[at].replace(marker, "")];
      for (let i = at - 1; i >= 0 && parts.length < 4; i--) {
        const line = lines[i];
        if (!line.trim() || /^#{1,6}\s/.test(line) || /^(---|\*\*\*)/.test(line))
          break;
        parts.unshift(line);
      }
      excerpt = cut(parts.join(" "), 140);
    }
  } catch (e) {
    excerpt = "";
  }
  if (blockCache.size > 300)
    blockCache.clear();
  blockCache.set(key, excerpt);
  return excerpt;
}
function labelOf(node2, cardText) {
  var _a, _b, _c, _d;
  if (node2.type === "text")
    return cut((_a = node2.text) != null ? _a : "");
  if (node2.type === "file")
    return cut(baseName((_b = node2.file) != null ? _b : ""), 40);
  if (node2.type === "card")
    return cardText || cut(baseName((_c = node2.file) != null ? _c : ""), 40);
  if (node2.type === "group")
    return cut((_d = node2.label) != null ? _d : "", 28);
  return "";
}
function layout(data, labels) {
  var _a, _b;
  const nodes = ((_a = data.nodes) != null ? _a : []).filter(
    (node2) => node2.type !== "group" && Number.isFinite(node2.x) && Number.isFinite(node2.y) && node2.width > 0
  );
  if (!nodes.length)
    return { nodes: [], edges: [] };
  const minX = Math.min(...nodes.map((n) => n.x));
  const minY = Math.min(...nodes.map((n) => n.y));
  const maxX = Math.max(...nodes.map((n) => n.x + n.width));
  const maxY = Math.max(...nodes.map((n) => {
    var _a2;
    return n.y + ((_a2 = n.height) != null ? _a2 : 120);
  }));
  const spanX = Math.max(maxX - minX, 1);
  const spanY = Math.max(maxY - minY, 1);
  const area = 100 - PAD * 2;
  const ratio = spanX / spanY;
  const boxW = ratio >= 1 ? area : area * ratio;
  const boxH = ratio >= 1 ? area / ratio : area;
  const offX = PAD + (area - boxW) / 2;
  const offY = PAD + (area - boxH) / 2;
  const pick = [...nodes].sort((a, b) => {
    var _a2, _b2;
    return b.width * ((_a2 = b.height) != null ? _a2 : 120) - a.width * ((_b2 = a.height) != null ? _b2 : 120);
  }).slice(0, MAX_NODES);
  const kept = new Set(pick.map((n) => n.id));
  const built = pick.map((n) => {
    var _a2, _b2;
    return {
      id: n.id,
      box: {
        x: offX + (n.x - minX) / spanX * boxW,
        y: offY + (n.y - minY) / spanY * boxH,
        w: Math.max(n.width / spanX * boxW, 6),
        h: Math.max(((_a2 = n.height) != null ? _a2 : 120) / spanY * boxH, 5),
        kind: n.type,
        tone: toneOf(n),
        text: (_b2 = labels.get(n.id)) != null ? _b2 : ""
      }
    };
  });
  const center = new Map(built.map((entry) => [entry.id, entry.box]));
  const mini = built.map((entry) => entry.box).sort((a, b) => a.w * a.h - b.w * b.h);
  const edges = [];
  for (const edge of (_b = data.edges) != null ? _b : []) {
    if (!kept.has(edge.from) || !kept.has(edge.to))
      continue;
    const from = center.get(edge.from);
    const to = center.get(edge.to);
    if (!from || !to)
      continue;
    edges.push({
      x1: from.x + from.w / 2,
      y1: from.y + from.h / 2,
      x2: to.x + to.w / 2,
      y2: to.y + to.h / 2
    });
    if (edges.length >= 24)
      break;
  }
  return { nodes: mini, edges };
}
function stamp(time) {
  const d = new Date(time);
  const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
  return `${day} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
function isBoardPath(path, folder) {
  if (!path.toLowerCase().endsWith(`.${BOARD_EXTENSION}`))
    return false;
  if (!folder)
    return true;
  const prefix = folder.replace(/^\/+|\/+$/g, "");
  return !prefix || path.startsWith(`${prefix}/`);
}
async function listBoardItems(app, folder) {
  var _a;
  const files = app.vault.getFiles().filter((file) => isBoardPath(file.path, folder)).sort((a, b) => b.stat.mtime - a.stat.mtime);
  const items = [];
  for (const file of files) {
    let nodes = 0;
    let edges = 0;
    let cover = { nodes: [], edges: [] };
    try {
      const data = JSON.parse(await app.vault.read(file));
      nodes = Array.isArray(data.nodes) ? data.nodes.length : 0;
      edges = Array.isArray(data.edges) ? data.edges.length : 0;
      const labels = /* @__PURE__ */ new Map();
      let cards = 0;
      for (const node2 of (_a = data.nodes) != null ? _a : []) {
        if (node2.type === "card") {
          cards += 1;
          labels.set(node2.id, cards <= MAX_CARDS ? await blockText(app, node2) : "");
        } else {
          labels.set(node2.id, labelOf(node2, ""));
        }
      }
      cover = layout(data, labels);
    } catch (e) {
      nodes = 0;
    }
    items.push({
      file,
      title: file.basename,
      nodes,
      edges,
      updated: stamp(file.stat.mtime),
      mtime: file.stat.mtime,
      created: file.stat.ctime,
      cover
    });
  }
  return items;
}
async function createBoardItem(app, folder) {
  const path = await nextBoardPath(app, folder);
  return app.vault.create(path, JSON.stringify(blankBoardData(), null, 2));
}
function listSignature(items, sort) {
  return [
    sort,
    ...items.map((item) => `${item.file.path}:${item.mtime}:${item.nodes}:${item.edges}`)
  ].join("|");
}
var VIEW_TYPE_GALLERY = "noval-gallery";
var SVG_NS = "http://www.w3.org/2000/svg";
var BoardGalleryView = class extends import_obsidian3.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.items = [];
    this.sortMode = "created";
    this.query = "";
    this.filterMode = "all";
    this.groupMode = "folder";
    this.collapsed = /* @__PURE__ */ new Set();
    this.dragPaths = null;
    this.multi = false;
    this.selected = /* @__PURE__ */ new Set();
    this.signature = "";
    this.reloadTimer = null;
    this.watching = false;
    this.plugin = plugin;
  }
  getViewType() {
    return VIEW_TYPE_GALLERY;
  }
  getDisplayText() {
    return "\u753B\u5E03\u96C6";
  }
  getIcon() {
    return "layout-grid";
  }
  async onOpen() {
    try {
      this.renderWall();
    } catch (error) {
      this.reportError("\u7ED8\u5236\u754C\u9762", error);
      return;
    }
    try {
      await this.loadItems();
    } catch (error) {
      this.reportError("\u8BFB\u53D6\u753B\u5E03", error);
    }
    this.watchSources();
  }
  async onClose() {
    if (this.reloadTimer !== null) {
      window.clearTimeout(this.reloadTimer);
      this.reloadTimer = null;
    }
    const root = this.rootEl();
    if (root)
      this.clearRoot(root);
  }
  refreshWall() {
    void this.loadItems();
  }
  /** The wall is a live mirror of the folder: a board saved in another tab, a
   *  file added in the tree or the tab coming back to front all repaint it.
   *  This is why nothing here needs a refresh button. */
  watchSources() {
    if (this.watching)
      return;
    this.watching = true;
    const inFolder = (path) => isBoardPath(path, this.plugin.novalFolder);
    this.registerEvent(
      this.app.vault.on("modify", (file) => {
        if (inFolder(file.path))
          this.schedule(220);
      })
    );
    this.registerEvent(
      this.app.vault.on("create", (file) => {
        if (inFolder(file.path))
          this.schedule(60);
      })
    );
    this.registerEvent(
      this.app.vault.on("delete", (file) => {
        if (inFolder(file.path))
          this.schedule(60);
      })
    );
    this.registerEvent(
      this.app.vault.on("rename", (file, oldPath) => {
        if (inFolder(file.path) || inFolder(oldPath))
          this.schedule(60);
      })
    );
    this.registerEvent(
      this.app.workspace.on("active-leaf-change", (leaf) => {
        if (leaf === this.leaf)
          this.schedule(0);
      })
    );
  }
  schedule(delay) {
    if (this.reloadTimer !== null)
      window.clearTimeout(this.reloadTimer);
    this.reloadTimer = window.setTimeout(() => {
      this.reloadTimer = null;
      void this.loadItems();
    }, delay);
  }
  /** The element the wall is drawn into. `contentEl` is normally present, but
   *  fall back to the view container rather than touching a null reference. */
  rootEl() {
    var _a, _b, _c;
    const content = this.contentEl;
    if (content)
      return content;
    const child = (_b = (_a = this.containerEl) == null ? void 0 : _a.children) == null ? void 0 : _b[1];
    if (child)
      return child;
    return (_c = this.containerEl) != null ? _c : null;
  }
  clearRoot(el) {
    while (el.firstChild)
      el.removeChild(el.firstChild);
  }
  reportError(stage, error) {
    const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    console.error(`[noval] \u753B\u5E03\u96C6${stage}\u5931\u8D25`, error);
    const root = this.rootEl();
    if (root) {
      this.clearRoot(root);
      const box = document.createElement("div");
      box.className = "vw-error";
      const title = document.createElement("strong");
      title.textContent = `\u753B\u5E03\u96C6${stage}\u5931\u8D25`;
      const detail = document.createElement("p");
      detail.textContent = message;
      box.appendChild(title);
      box.appendChild(detail);
      root.appendChild(box);
    }
    new import_obsidian3.Notice(`\u753B\u5E03\u96C6${stage}\u5931\u8D25\uFF1A${message}`);
  }
  async loadItems() {
    let items = [];
    try {
      items = await listBoardItems(this.app, this.plugin.novalFolder);
    } catch (e) {
      new import_obsidian3.Notice("\u8BFB\u53D6\u753B\u5E03\u5217\u8868\u5931\u8D25");
    }
    items = [...items].sort((a, b) => {
      if (this.sortMode === "name")
        return a.title.localeCompare(b.title, "zh-CN");
      if (this.sortMode === "modified")
        return b.mtime - a.mtime;
      return b.created - a.created;
    });
    this.items = items;
    if (listSignature(items, this.sortMode) === this.signature)
      return;
    this.renderWall();
  }
  renderWall() {
    const root = this.rootEl();
    if (!root)
      return;
    const scrolled = root.querySelector(".nvg-scroll");
    const scroll = scrolled ? scrolled.scrollTop : 0;
    this.clearRoot(root);
    root.classList.add("cl-root");
    const frame = node("div", "nvg-frame");
    const toolbar = node("div", "nvg-top");
    toolbar.appendChild(this.buildHead());
    frame.appendChild(toolbar);
    const body = node("div", "nvg-scroll");
    const results = node("div", "nvg-results");
    results.appendChild(this.buildResults());
    body.appendChild(results);
    frame.appendChild(body);
    root.appendChild(frame);
    body.scrollTop = scroll;
    this.signature = listSignature(this.items, this.sortMode);
  }
  /** Typing only swaps the results: the input keeps focus and caret. */
  updateResults() {
    const root = this.rootEl();
    if (!root)
      return;
    const results = root.querySelector(".nvg-results");
    const count2 = root.querySelector(".nvg-count");
    if (!results)
      return;
    this.clearRoot(results);
    results.appendChild(this.buildResults());
    const visible = this.visibleItems();
    if (count2) {
      count2.textContent = visible.length === this.items.length ? `${this.items.length} \u5757` : `${visible.length} / ${this.items.length} \u5757`;
    }
  }
  matchesFilter(item) {
    if (this.filterMode === "favorites")
      return isFavoriteBoard(this.plugin && this.plugin.settings, item.file.path);
    if (this.filterMode === "recent")
      return Date.now() - item.mtime < 7 * 864e5;
    return true;
  }
  visibleItems() {
    const q = this.query.trim().toLocaleLowerCase();
    return this.items.filter((item) => {
      if (!this.matchesFilter(item))
        return false;
      if (!q)
        return true;
      return [item.title, ...item.cover.nodes.map((box) => box.text)].some(
        (text) => text.toLocaleLowerCase().includes(q)
      );
    });
  }
  buildResults() {
    const visible = this.visibleItems();
    const extraKeys = this.filterMode === "all" && !this.query.trim()
      ? boardFolderGroupKeys(this.app, this.plugin.novalFolder)
      : [];
    if (!visible.length && !(this.groupMode === "folder" && extraKeys.length)) {
      return this.buildEmpty(this.query.trim().length > 0 || this.filterMode !== "all");
    }
    if (this.groupMode !== "folder") {
      const grid2 = node("div", "nvg-grid");
      for (const item of visible)
        grid2.appendChild(this.buildCard(item));
      return grid2;
    }
    const wrap = node("div", "nvg-groups");
    for (const group of boardGroupBoards(visible, this.plugin.novalFolder, extraKeys))
      wrap.appendChild(this.buildGroupSection(group));
    return wrap;
  }
  buildGroupSection(group) {
    const section = node("div", "nvg-group");
    const collapsed = this.collapsed.has(group.key);
    if (collapsed)
      section.classList.add("is-collapsed");
    if (!group.key)
      section.classList.add("is-root");
    const head = node("div", "nvg-ghead");
    const chev = node("button", "nvg-chev");
    chev.setAttribute("title", collapsed ? "\u5C55\u5F00\u5206\u7EC4" : "\u6298\u53E0\u5206\u7EC4");
    (0, import_obsidian3.setIcon)(chev, collapsed ? "chevron-right" : "chevron-down");
    chev.addEventListener("click", () => this.toggleGroup(group.key));
    const icon = node("span", "nvg-folder");
    (0, import_obsidian3.setIcon)(icon, group.key ? "folder" : "folder-open");
    const name = node("span", "nvg-gname");
    name.textContent = group.label;
    name.addEventListener("click", () => this.toggleGroup(group.key));
    const count2 = node("span", "nvg-gcount");
    count2.textContent = String(group.items.length);
    head.appendChild(chev);
    head.appendChild(icon);
    head.appendChild(name);
    head.appendChild(count2);
    head.appendChild(node("span", "nvg-gline"));
    if (group.key) {
      const add = simpleButton("+ \u65B0\u5EFA\u5230\u6B64\u7EC4", "nvg-ghost nvg-add", () => {
        void this.createBoardIn(group.key);
      });
      add.setAttribute("title", "\u5728\u6B64\u5206\u7EC4\u65B0\u5EFA\u753B\u5E03");
      head.appendChild(add);
      const del = node("button", "nvg-ghost nvg-gdel");
      del.setAttribute("title", "\u5220\u9664\u5206\u7EC4");
      del.setAttribute("aria-label", "\u5220\u9664\u5206\u7EC4");
      (0, import_obsidian3.setIcon)(del, "trash-2");
      del.addEventListener("click", (event) => {
        event.stopPropagation();
        this.toggleGroupDeleteConfirm(group, head);
      });
      head.appendChild(del);
    }
    head.addEventListener("dragover", (event) => {
      event.preventDefault();
      head.classList.add("is-drop-target");
    });
    head.addEventListener("dragleave", () => head.classList.remove("is-drop-target"));
    head.addEventListener("drop", (event) => {
      event.preventDefault();
      head.classList.remove("is-drop-target");
      void this.dropIntoGroup(group.key);
    });
    section.appendChild(head);
    if (!collapsed) {
      const grid2 = node("div", "nvg-grid");
      for (const item of group.items)
        grid2.appendChild(this.buildCard(item));
      section.appendChild(grid2);
    }
    if (!group.key && group.items.length) {
      const hint = node("div", "nvg-roothint");
      hint.textContent = "\u628A\u753B\u5E03\u62D6\u5230\u4E0A\u9762\u7684\u5206\u7EC4\uFF0C\u5373\u53EF\u5F52\u6863\u3002";
      section.appendChild(hint);
    }
    return section;
  }
  toggleGroup(key) {
    if (this.collapsed.has(key))
      this.collapsed.delete(key);
    else
      this.collapsed.add(key);
    this.updateResults();
  }
  setGroupMode(mode) {
    if (this.groupMode === mode)
      return;
    this.groupMode = mode;
    this.renderWall();
  }
  setFilter(mode) {
    if (this.filterMode === mode)
      return;
    this.filterMode = mode;
    this.renderWall();
  }
  async toggleFavorite(item) {
    const settings = this.plugin && this.plugin.settings;
    if (!settings)
      return;
    const map = { ...settings.boardStars || {} };
    if (map[item.file.path])
      delete map[item.file.path];
    else
      map[item.file.path] = true;
    settings.boardStars = map;
    await this.plugin.saveSettings();
    this.renderWall();
  }
  async createBoardIn(groupKey) {
    const root = boardRootFolder(this.plugin.novalFolder);
    const folder = groupKey ? root ? root + "/" + groupKey : groupKey : root;
    try {
      await this.plugin.createGalleryBoardIn(folder);
      await this.loadItems();
    } catch (error) {
      new import_obsidian3.Notice(error instanceof Error ? error.message : "\u65B0\u5EFA\u753B\u5E03\u5931\u8D25");
    }
  }
  async dropIntoGroup(groupKey) {
    const paths = this.dragPaths && this.dragPaths.length ? [...this.dragPaths] : [];
    this.dragPaths = null;
    if (!paths.length)
      return;
    const files = paths.map((path) => this.app.vault.getAbstractFileByPath(path)).filter(
      (file) => file && file.extension === "noval"
    );
    let moved = 0;
    for (const file of files) {
      try {
        if (await moveBoardToFolder(this.app, file, this.plugin.novalFolder, groupKey))
          moved += 1;
      } catch (e) {
      }
    }
    if (moved) {
      await this.loadItems();
      new import_obsidian3.Notice(`\u5DF2\u79FB\u52A8 ${moved} \u5757\u753B\u5E03`);
    }
  }
  buildEmpty(searching) {
    const empty = node("div", "vw-empty");
    const art = node("div", "vw-empty-art");
    art.appendChild(novalMark());
    const title = node("div", "vw-empty-title");
    title.textContent = searching ? "\u6CA1\u6709\u5339\u914D\u7684\u753B\u5E03" : "\u8FD8\u6CA1\u6709\u753B\u5E03";
    const hint = document.createElement("p");
    hint.className = "vw-empty-hint";
    hint.textContent = searching ? "\u6362\u4E2A\u5173\u952E\u8BCD\u8BD5\u8BD5\uFF0C\u641C\u7D22\u8303\u56F4\u5305\u62EC\u753B\u5E03\u540D\u79F0\u548C\u753B\u5E03\u4E0A\u7684\u6587\u5B57\u3002" : "\u65B0\u5EFA\u7684\u753B\u5E03\u4F1A\u5B58\u8FDB\u300C\u753B\u5E03\u300D\u6587\u4EF6\u5939\uFF0C\u548C\u6587\u4EF6\u6811\u5B8C\u5168\u540C\u6B65\u3002";
    const button = document.createElement("button");
    button.className = "vw-primary is-large";
    if (searching) {
      const label = document.createElement("span");
      label.textContent = this.filterMode !== "all" ? "\u67E5\u770B\u5168\u90E8" : "\u6E05\u9664\u641C\u7D22";
      button.appendChild(label);
      button.addEventListener("click", () => {
        var _a;
        if (this.filterMode !== "all") {
          this.setFilter("all");
          return;
        }
        this.query = "";
        this.renderWall();
        const input = (_a = this.rootEl()) == null ? void 0 : _a.querySelector(".nvg-search-input");
        if (input)
          input.focus();
      });
    } else {
      const plus = node("span", "vw-ico");
      (0, import_obsidian3.setIcon)(plus, "plus");
      const label = document.createElement("span");
      label.textContent = "\u65B0\u5EFA\u7B2C\u4E00\u5757\u753B\u5E03";
      button.appendChild(plus);
      button.appendChild(label);
      button.addEventListener("click", () => {
        void this.createBoard();
      });
    }
    empty.appendChild(art);
    empty.appendChild(title);
    empty.appendChild(hint);
    empty.appendChild(button);
    return empty;
  }
  buildHead() {
    const head = node("header", "nvg-head");
    const row1 = node("div", "nvg-row1");
    const titleWrap = node("div", "nvg-titlewrap");
    const h1 = document.createElement("h1");
    h1.textContent = "\u753B\u5E03\u96C6";
    const count2 = node("span", "nvg-count");
    const visible = this.visibleItems();
    count2.textContent = visible.length === this.items.length ? `${this.items.length} \u5757` : `${visible.length} / ${this.items.length} \u5757`;
    titleWrap.appendChild(h1);
    titleWrap.appendChild(count2);
    row1.appendChild(titleWrap);
    const actions = node("div", "nvg-actions");
    if (this.multi) {
      const info = node("span", "nvg-multi-count");
      info.textContent = `\u5DF2\u9009 ${this.selected.size} \u5757`;
      actions.appendChild(info);
      actions.appendChild(simpleButton("\u5168\u9009", "nvg-ghost", () => {
        for (const item of this.visibleItems())
          this.selected.add(item.file.path);
        this.syncSelectionUI();
      }));
      const remove = simpleButton("\u5220\u9664\u6240\u9009", "nvg-primary nvg-danger", () => {
        const chosen = this.items.filter((item) => this.selected.has(item.file.path));
        this.confirmDelete(chosen, true);
      });
      if (!this.selected.size)
        remove.disabled = true;
      actions.appendChild(remove);
      actions.appendChild(simpleButton("\u9000\u51FA\u591A\u9009", "nvg-ghost", () => this.setMulti(false)));
      row1.appendChild(actions);
      head.appendChild(row1);
      return head;
    }
    const search = node("label", "nvg-search");
    const glass = node("span", "nvg-ico");
    (0, import_obsidian3.setIcon)(glass, "search");
    const input = document.createElement("input");
    input.type = "text";
    input.className = "nvg-search-input";
    input.placeholder = "\u641C\u7D22\u753B\u5E03\u6807\u9898\u2026";
    input.value = this.query;
    input.addEventListener("input", () => {
      this.query = input.value;
      this.updateResults();
    });
    const kbd = node("kbd", "nvg-kbd");
    kbd.textContent = "\u2318K";
    search.appendChild(glass);
    search.appendChild(input);
    search.appendChild(kbd);
    actions.appendChild(search);
    const createWrap = node("div", "nvg-split");
    const create = document.createElement("button");
    create.className = "nvg-primary nvg-new";
    const plus = node("span", "nvg-ico");
    (0, import_obsidian3.setIcon)(plus, "plus");
    const createLabel = document.createElement("span");
    createLabel.textContent = "\u65B0\u5EFA\u753B\u5E03";
    create.appendChild(plus);
    create.appendChild(createLabel);
    create.addEventListener("click", () => {
      void this.createBoard();
    });
    const caret = document.createElement("button");
    caret.className = "nvg-primary nvg-caret";
    caret.setAttribute("title", "\u65B0\u5EFA\u5230\u5206\u7EC4");
    caret.textContent = "\u25BE";
    caret.addEventListener("click", (event) => this.showCreateMenu(event));
    createWrap.appendChild(create);
    createWrap.appendChild(caret);
    actions.appendChild(createWrap);
    const more = node("button", "nvg-iconbtn");
    more.setAttribute("title", "\u66F4\u591A\u64CD\u4F5C");
    (0, import_obsidian3.setIcon)(more, "more-horizontal");
    more.addEventListener("click", (event) => this.showMoreMenu(event));
    actions.appendChild(more);
    row1.appendChild(actions);
    head.appendChild(row1);
    const row2 = node("div", "nvg-row2");
    const seg = node("div", "nvg-seg");
    for (const [key, label] of [["all", "\u5168\u90E8"], ["recent", "\u6700\u8FD1"], ["favorites", "\u6536\u85CF"]]) {
      const btn = document.createElement("button");
      btn.textContent = label;
      if (this.filterMode === key)
        btn.classList.add("is-on");
      btn.addEventListener("click", () => this.setFilter(key));
      seg.appendChild(btn);
    }
    row2.appendChild(seg);
    row2.appendChild(node("span", "nvg-spacer"));
    row2.appendChild(
      simpleButton(
        this.groupMode === "folder" ? "\u6309\u6587\u4EF6\u5939\u5206\u7EC4" : "\u4E0D\u5206\u7EC4",
        "nvg-ghost" + (this.groupMode === "folder" ? " is-on" : ""),
        () => this.setGroupMode(this.groupMode === "folder" ? "flat" : "folder")
      )
    );
    const sortLabel = this.sortMode === "created" ? "\u6309\u521B\u5EFA\u65F6\u95F4" : this.sortMode === "modified" ? "\u6309\u4FEE\u6539\u65F6\u95F4" : "\u6309\u540D\u79F0";
    row2.appendChild(simpleButton(sortLabel, "nvg-ghost", (event) => this.showSortMenu(event)));
    head.appendChild(row2);
    return head;
  }
  showCreateMenu(event) {
    const menu = new import_obsidian3.Menu();
    menu.addItem((mi) => mi.setTitle("\u65B0\u5EFA\u7A7A\u767D\u753B\u5E03").setIcon("plus").onClick(() => {
      void this.createBoard();
    }));
    const groups = boardGroupBoards(this.items, this.plugin.novalFolder, boardFolderGroupKeys(this.app, this.plugin.novalFolder));
    if (groups.length) {
      menu.addSeparator();
      for (const group of groups) {
        menu.addItem((mi) => mi.setTitle("\u65B0\u5EFA\u5230 " + group.label).setIcon("folder").onClick(() => {
          void this.createBoardIn(group.key);
        }));
      }
    }
    const anchor = event.currentTarget ?? event.target;
    const rect = anchor?.getBoundingClientRect?.();
    if (rect)
      this.placeMenuAtRight(menu, rect);
    else
      menu.showAtMouseEvent(event);
  }
  showSortMenu(event) {
    const menu = new import_obsidian3.Menu();
    const options = [
      ["created", "\u6309\u521B\u5EFA\u65F6\u95F4"],
      ["modified", "\u6309\u4FEE\u6539\u65F6\u95F4"],
      ["name", "\u6309\u540D\u79F0"]
    ];
    for (const [value, label] of options) {
      menu.addItem(
        (item) => item.setTitle(label).setChecked(this.sortMode === value).onClick(() => this.setSort(value))
      );
    }
    const anchor = event.currentTarget ?? event.target;
    const rect = anchor?.getBoundingClientRect?.();
    if (rect)
      menu.showAtPosition({ x: rect.left, y: rect.bottom + 4 });
    else
      menu.showAtMouseEvent(event);
  }
  /** 顶栏 ⋯ 只放全局动作；排序与多选在第二行各有一处入口，不重复。 */
  showMoreMenu(event) {
    const menu = new import_obsidian3.Menu();
    menu.addItem((item) => item.setTitle("\u65B0\u5EFA\u5206\u7EC4\u2026").setIcon("folder-plus").onClick(() => {
      void this.createGroup();
    }));
    menu.addItem((item) => item.setTitle("\u591A\u9009").setIcon("check").onClick(() => this.setMulti(true)));
    menu.addSeparator();
    menu.addItem((item) => item.setTitle("\u5237\u65B0\u5217\u8868").setIcon("refresh-cw").onClick(() => {
      this.signature = "";
      void this.loadItems();
    }));
    this.placeMenuRight(menu, event);
  }
  /** 贴右侧按钮的菜单右对齐，保证下拉不越出画布集面板。 */
  placeMenuRight(menu, event, gap = 6) {
    const anchor = event.currentTarget ?? event.target;
    const rect = anchor?.getBoundingClientRect?.();
    if (!rect) {
      menu.showAtMouseEvent(event);
      return;
    }
    this.placeMenuAtRight(menu, rect, gap);
  }
  placeMenuAtRight(menu, rect, gap = 6) {
    const root = this.rootEl();
    const rootRect = root ? root.getBoundingClientRect() : null;
    const guess = 200;
    menu.showAtPosition({ x: Math.max(rect.right - guess, 8), y: rect.bottom + gap });
    const apply = () => {
      const dom = menu.dom;
      if (!dom) return;
      const w = dom.offsetWidth;
      const h = dom.offsetHeight;
      if (!w) return;
      let left = rect.right - w;
      let top = rect.bottom + gap;
      if (rootRect) {
        left = Math.max(rootRect.left + 8, Math.min(left, rootRect.right - w - 8));
        if (top + h > rootRect.bottom - 8)
          top = Math.max(rootRect.top + 8, rect.top - h - gap);
      }
      dom.style.left = Math.round(left) + "px";
      dom.style.top = Math.round(top) + "px";
    };
    apply();
    window.requestAnimationFrame(apply);
  }
  createGroup() {
    const root = boardRootFolder(this.plugin.novalFolder);
    new RenameModal(this.app, "", (value) => {
      void this.createGroupFolder(root, value);
    }, "\u65B0\u5EFA\u5206\u7EC4", "\u65B0\u5EFA").open();
  }
  async createGroupFolder(root, value) {
    const name = String(value || "").trim().replace(/[\\/:*?"<>|]/g, "").trim();
    if (!name) {
      new import_obsidian3.Notice("\u5206\u7EC4\u540D\u79F0\u4E0D\u80FD\u4E3A\u7A7A");
      return;
    }
    const path = root ? root + "/" + name : name;
    try {
      if (this.app.vault.getAbstractFileByPath(path)) {
        new import_obsidian3.Notice("\u540C\u540D\u5206\u7EC4\u5DF2\u5B58\u5728");
        return;
      }
      await this.app.vault.createFolder(path);
      this.groupMode = "folder";
      this.signature = "";
      await this.loadItems();
    } catch (e) {
      new import_obsidian3.Notice("\u65B0\u5EFA\u5206\u7EC4\u5931\u8D25\uFF1A" + (e && e.message ? e.message : e));
    }
  }
  toggleGroupDeleteConfirm(group, head) {
    if (!group || !group.key || !head) return;
    const next = head.nextElementSibling;
    if (next && next.classList.contains("nvg-gconfirm")) {
      next.remove();
      return;
    }
    const bar = node("div", "nvg-gconfirm");
    const text = node("span", "nvg-gconfirm-text");
    text.textContent = group.items.length
      ? `删除分组「${group.label}」？组内 ${group.items.length} 块画布将移到未分组。`
      : `删除空分组「${group.label}」？`;
    const cancel = simpleButton("取消", "nvg-ghost", () => bar.remove());
    const ok = simpleButton("删除分组", "nvg-ghost nvg-gdanger", () => {
      bar.remove();
      void this.deleteGroup(group);
    });
    bar.appendChild(text);
    bar.appendChild(cancel);
    bar.appendChild(ok);
    head.insertAdjacentElement("afterend", bar);
  }
  async deleteGroup(group) {
    if (!group || !group.key) return;
    const root = boardRootFolder(this.plugin.novalFolder);
    const path = root ? root + "/" + group.key : group.key;
    const folder = this.app.vault.getAbstractFileByPath(path);
    if (!folder) {
      new import_obsidian3.Notice("分组文件夹不存在");
      return;
    }
    const hasChildFolder = Array.isArray(folder.children) && folder.children.some(
      (child) => child && Array.isArray(child.children) && typeof child.extension === "undefined"
    );
    if (hasChildFolder) {
      new import_obsidian3.Notice("该分组下还有子分组，请先删除子分组");
      return;
    }
    const items = [...group.items || []];
    let moved = 0;
    for (const item of items) {
      try {
        if (await moveBoardToFolder(this.app, item.file, this.plugin.novalFolder, "")) moved += 1;
      } catch (e) {
      }
    }
    if (moved < items.length) {
      await this.loadItems();
      new import_obsidian3.Notice("部分画布移动失败，已取消删除分组");
      return;
    }
    let remaining = [];
    try {
      const listing = await this.app.vault.adapter.list(path);
      remaining = [...listing.files || [], ...listing.folders || []];
    } catch (e) {
    }
    if (remaining.length) {
      await this.loadItems();
      new import_obsidian3.Notice("分组文件夹里还有其它文件，已取消删除分组");
      return;
    }
    try {
      await this.app.vault.adapter.rmdir(path, true);
      this.signature = "";
      await this.loadItems();
      new import_obsidian3.Notice(moved ? `分组已删除，${moved} 块画布已移到未分组` : "分组已删除");
    } catch (e) {
      new import_obsidian3.Notice("删除分组失败：" + (e && e.message ? e.message : e));
    }
  }
  setSort(value) {
    if (this.sortMode === value)
      return;
    this.sortMode = value;
    void this.loadItems();
  }
  buildCard(item) {
    const card = node("div", "nvg-card");
    card.setAttribute("data-path", item.file.path);
    if (this.multi && this.selected.has(item.file.path))
      card.classList.add("is-selected");
    const thumb = node("div", "nvg-thumb");
    thumb.setAttribute("data-tint", boardTintFor(item.file, this.plugin && this.plugin.settings));
    thumb.appendChild(this.buildCover(item));
    if (this.multi) {
      const check = node("span", "nvg-check");
      (0, import_obsidian3.setIcon)(check, "check");
      thumb.appendChild(check);
    }
    const acts = node("div", "nvg-acts");
    if (!this.multi) {
      const favorite = isFavoriteBoard(this.plugin.settings, item.file.path);
      const star = node("button", "nvg-star" + (favorite ? " is-on" : ""));
      star.setAttribute("title", favorite ? "\u53D6\u6D88\u6536\u85CF" : "\u6536\u85CF");
      (0, import_obsidian3.setIcon)(star, "star");
      star.addEventListener("click", (event) => {
        event.stopPropagation();
        void this.toggleFavorite(item);
      });
      acts.appendChild(star);
    }
    const more = node("button", "nvg-more");
    more.setAttribute("title", "\u66F4\u591A");
    (0, import_obsidian3.setIcon)(more, "more-horizontal");
    more.addEventListener("click", (event) => {
      event.stopPropagation();
      const anchor = event.currentTarget ?? event.target;
      const rect = anchor?.getBoundingClientRect?.();
      const menu = new import_obsidian3.Menu();
      menu.addItem(
        (mi) => mi.setTitle("\u91CD\u547D\u540D\u2026").setIcon("pencil").onClick(() => this.promptRename(item))
      );
      menu.addItem(
        (mi) => mi.setTitle(isFavoriteBoard(this.plugin.settings, item.file.path) ? "\u53D6\u6D88\u6536\u85CF" : "\u6536\u85CF").setIcon("star").onClick(() => {
          void this.toggleFavorite(item);
        })
      );
      menu.addItem(
        (mi) => mi.setTitle("\u5C01\u9762\u914D\u8272").setIcon("palette").onClick(() => {
          window.setTimeout(() => this.openTintMenu(rect, item), 0);
        })
      );
      menu.addSeparator();
      menu.addItem(
        (mi) => mi.setTitle("\u5220\u9664").setIcon("trash-2").onClick(() => this.confirmDelete([item]))
      );
      this.placeMenuRight(menu, event);
    });
    acts.appendChild(more);
    thumb.appendChild(acts);
    card.appendChild(thumb);
    card.draggable = !this.multi;
    card.addEventListener("dragstart", (event) => {
      const paths = this.multi && this.selected.size ? [...this.selected] : [item.file.path];
      this.dragPaths = paths;
      card.classList.add("is-dragging");
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", paths.join("\n"));
      }
    });
    card.addEventListener("dragend", () => {
      card.classList.remove("is-dragging");
      this.dragPaths = null;
    });
    const body = node("div", "nvg-body");
    const title = node("div", "nvg-title");
    title.textContent = item.title;
    const meta = node("div", "nvg-meta");
    const time = node("span", "nvg-time");
    time.textContent = item.updated;
    meta.appendChild(time);
    const rootFolder = boardRootFolder(this.plugin.novalFolder);
    const groupKey = boardGroupOf(item.file, rootFolder);
    if (groupKey) {
      const chip = node("span", "nvg-chip");
      chip.textContent = groupKey.split("/").pop();
      meta.appendChild(chip);
    }
    body.appendChild(title);
    body.appendChild(meta);
    card.appendChild(body);
    card.addEventListener("click", () => {
      if (this.multi)
        this.toggleSelected(item.file.path);
      else
        this.openBoard(item);
    });
    return card;
  }
  /** The cover is a true miniature of the board: same layout, same colours,
   *  and the real text of its nodes, so a card can be recognised without
   *  opening it. */
  buildCover(item) {
    const cover = node("div", "nvg-cover");
    const { nodes, edges } = item.cover;
    if (!nodes.length) {
      cover.classList.add("is-blank");
      const ghost = node("span", "nvg-cover-ghost");
      ghost.appendChild(novalMark());
      cover.appendChild(ghost);
      return cover;
    }
    if (edges.length)
      cover.appendChild(edgeLayer(edges));
    for (const box of nodes) {
      const chip = node("span", "vw-chip");
      applyBox(chip, box);
      applyTone(chip, box.tone);
      chip.setAttribute("data-kind", box.kind);
      if (box.text && box.w >= 15 && box.h >= 13) {
        const text = node("span", "vw-chip-text");
        text.textContent = box.text;
        chip.appendChild(text);
      }
      cover.appendChild(chip);
    }
    return cover;
  }
  openTintMenu(rect, item) {
    const map = this.plugin && this.plugin.settings.boardTints || {};
    const current = map[item.file.path] || "";
    const menu = new import_obsidian3.Menu();
    for (const [key, label] of BOARD_TINT_LABELS) {
      menu.addItem(
        (mi) => mi.setTitle(label).setChecked(current === key).onClick(() => {
          void this.setBoardTint(item, key);
        })
      );
    }
    menu.addSeparator();
    menu.addItem(
      (mi) => mi.setTitle("\u81EA\u52A8\uFF08\u8DDF\u968F\u6587\u4EF6\u5939\uFF09").setChecked(!current).onClick(() => {
        void this.setBoardTint(item, "");
      })
    );
    if (rect)
      this.placeMenuAtRight(menu, rect);
  }
  async setBoardTint(item, key) {
    const settings = this.plugin && this.plugin.settings;
    if (!settings) return;
    const map = { ...(settings.boardTints || {}) };
    if (key) map[item.file.path] = key;
    else delete map[item.file.path];
    settings.boardTints = map;
    await this.plugin.saveSettings();
    this.renderWall();
  }
  openBoard(item) {
    void this.plugin.openBoardFile(item.file.path);
  }
  setMulti(on) {
    this.multi = on;
    if (!on)
      this.selected.clear();
    this.renderWall();
  }
  toggleSelected(path) {
    if (this.selected.has(path))
      this.selected.delete(path);
    else
      this.selected.add(path);
    this.syncSelectionUI();
  }
  /** Selecting a card touches only the affected attributes. Rebuilding the
   *  whole wall here made the card flash and swallowed the next click. */
  syncSelectionUI() {
    var _a;
    const root = this.rootEl();
    if (!root)
      return;
    for (const card of Array.from(root.querySelectorAll("[data-path]"))) {
      const path = (_a = card.getAttribute("data-path")) != null ? _a : "";
      card.classList.toggle("is-selected", this.selected.has(path));
    }
    const count2 = root.querySelector(".nvg-multi-count");
    if (count2)
      count2.textContent = `\u5DF2\u9009 ${this.selected.size} \u5757`;
    const remove = root.querySelector(".nvg-danger");
    if (remove)
      remove.disabled = this.selected.size === 0;
  }
  confirmDelete(items, exitMulti = false) {
    if (!items.length)
      return;
    new DeleteBoardsModal(this.app, items.map((item) => item.title), () => {
      void this.deleteBoards(items.map((item) => item.file), exitMulti);
    }).open();
  }
  promptRename(item) {
    new RenameModal(this.app, item.file.basename, (value) => {
      void this.renameBoardFile(item.file, value);
    }, "\u91CD\u547D\u540D\u767D\u677F").open();
  }
  async renameBoardFile(file, value) {
    if (!value || value === file.basename)
      return;
    const folder = file.parent ? file.parent.path : "";
    const nextPath = (folder && folder !== "/" ? folder + "/" : "") + value + "." + (file.extension || BOARD_EXTENSION);
    try {
      await this.app.fileManager.renameFile(file, nextPath);
      await this.loadItems();
    } catch (e) {
      new import_obsidian3.Notice("\u91CD\u547D\u540D\u5931\u8D25\uFF1A" + (e && e.message ? e.message : e));
    }
  }
  async deleteBoards(files, exitMulti = false) {
    let removed = 0;
    for (const file of files) {
      try {
        await this.app.fileManager.trashFile(file);
        removed += 1;
      } catch (e) {
        try {
          await this.app.vault.delete(file);
          removed += 1;
        } catch (error) {
          new import_obsidian3.Notice(error instanceof Error ? error.message : "\u5220\u9664\u753B\u5E03\u5931\u8D25");
        }
      }
    }
    for (const file of files)
      this.selected.delete(file.path);
    if (exitMulti && removed > 0) {
      this.multi = false;
      this.selected.clear();
      this.signature = "";
    }
    await this.loadItems();
  }
  async createBoard() {
    try {
      await this.plugin.createGalleryBoard();
      await this.loadItems();
    } catch (error) {
      new import_obsidian3.Notice(error instanceof Error ? error.message : "\u65B0\u5EFA\u753B\u5E03\u5931\u8D25");
    }
  }
};
function novalMark() {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.8");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  const frame = document.createElementNS(SVG_NS, "rect");
  frame.setAttribute("x", "2.5");
  frame.setAttribute("y", "3.5");
  frame.setAttribute("width", "19");
  frame.setAttribute("height", "17");
  frame.setAttribute("rx", "5");
  frame.setAttribute("stroke-dasharray", "3 2.6");
  const stroke = document.createElementNS(SVG_NS, "path");
  stroke.setAttribute("d", "M6 15.5C8.2 10.5 11 10.2 11.8 12.4C12.6 14.6 15.4 14.8 17.6 10.2");
  const dot = document.createElementNS(SVG_NS, "circle");
  dot.setAttribute("cx", "18.6");
  dot.setAttribute("cy", "6.6");
  dot.setAttribute("r", "1.5");
  dot.setAttribute("fill", "currentColor");
  dot.setAttribute("stroke", "none");
  svg.appendChild(frame);
  svg.appendChild(stroke);
  svg.appendChild(dot);
  return svg;
}
function prop(icon, label) {
  const row = node("span", "vw-prop");
  const glyph = node("span", "vw-ico");
  (0, import_obsidian3.setIcon)(glyph, icon);
  const text = document.createElement("span");
  text.textContent = label;
  row.appendChild(glyph);
  row.appendChild(text);
  return row;
}
function edgeLayer(edges) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "vw-cover-lines");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("preserveAspectRatio", "none");
  for (const edge of edges) {
    const line = document.createElementNS(SVG_NS, "line");
    line.setAttribute("x1", String(edge.x1));
    line.setAttribute("y1", String(edge.y1));
    line.setAttribute("x2", String(edge.x2));
    line.setAttribute("y2", String(edge.y2));
    svg.appendChild(line);
  }
  return svg;
}
function applyBox(el, box) {
  el.style.left = `${box.x}%`;
  el.style.top = `${box.y}%`;
  el.style.width = `${box.w}%`;
  el.style.height = `${box.h}%`;
}
function applyTone(el, tone) {
  if (!tone)
    return;
  if (tone.startsWith("#"))
    el.style.setProperty("--tn", tone);
  else
    el.setAttribute("data-tone", tone);
}
/* 画布封面配色：自动按文件夹取色，单张画布可手动覆盖。
 * 只影响画布集卡片封面，不写入画布文件，也不影响编辑器背景。 */
var BOARD_TINTS = ["olive", "teal", "sand", "violet", "clay", "mist"];
var BOARD_TINT_LABELS = [
  ["olive", "\u6A44\u6984\u7EFF"],
  ["teal", "\u9752\u7EFF"],
  ["sand", "\u6C99\u7C73"],
  ["violet", "\u7D2B\u7070"],
  ["clay", "\u9676\u571F"],
  ["mist", "\u96FE\u84DD"]
];
function boardFolderKey(file) {
  return file && file.parent ? String(file.parent.path || "") : "";
}
function autoBoardTint(folder) {
  const text = String(folder || "\u753B\u5E03");
  let hash = 0;
  for (let i = 0; i < text.length; i += 1)
    hash = (hash * 31 + text.charCodeAt(i)) % 100003;
  return BOARD_TINTS[hash % BOARD_TINTS.length];
}
function boardTintFor(file, settings) {
  const map = settings && settings.boardTints || {};
  const picked = map[file ? file.path : ""];
  if (BOARD_TINTS.indexOf(picked) >= 0)
    return picked;
  return autoBoardTint(boardFolderKey(file));
}
function boardRootFolder(folder) {
  return String(folder || "").replace(/^\/+|\/+$/g, "");
}
function boardGroupOf(file, rootFolder) {
  const root = boardRootFolder(rootFolder);
  const parent = boardFolderKey(file);
  if (!root) return parent;
  if (parent === root) return "";
  if (parent.startsWith(root + "/")) return parent.slice(root.length + 1);
  return parent;
}
function boardGroupBoards(items, rootFolder, extraKeys) {
  const map = /* @__PURE__ */ new Map();
  for (const item of items) {
    const key = boardGroupOf(item.file, rootFolder);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(item);
  }
  for (const key of extraKeys || []) {
    if (key && !map.has(key)) map.set(key, []);
  }
  return [...map.entries()].sort((a, b) => {
    if (!a[0]) return 1;
    if (!b[0]) return -1;
    return a[0].localeCompare(b[0], "zh");
  }).map(([key, list]) => ({
    key,
    label: key || "\u672A\u5206\u7EC4",
    items: list
  }));
}
/** 画布根目录下已有的子文件夹（含嵌套），用于把「新建但还没有画布」的分组也显示出来。 */
function boardFolderGroupKeys(app, rootFolder) {
  const root = boardRootFolder(rootFolder);
  const base = root ? app.vault.getAbstractFileByPath(root) : app.vault.getRoot();
  const out = [];
  if (!base || !Array.isArray(base.children)) return [];
  const walk = (folder, prefix) => {
    for (const child of folder.children) {
      if (!child || !Array.isArray(child.children) || typeof child.extension !== "undefined") continue;
      const key = prefix ? prefix + "/" + child.name : child.name;
      out.push(key);
      walk(child, key);
    }
  };
  walk(base, "");
  return out;
}
function isFavoriteBoard(settings, path) {
  const stars = settings && settings.boardStars || {};
  return stars[path] === true;
}
/** 把画布移到分组文件夹；重名自动加后缀。返回是否真的移动了。 */
async function moveBoardToFolder(app, file, rootFolder, groupKey) {
  const root = boardRootFolder(rootFolder);
  const target = groupKey ? root ? root + "/" + groupKey : groupKey : root;
  if (boardFolderKey(file) === target) return false;
  if (target) {
    try {
      await app.vault.createFolder(target);
    } catch (e) {
    }
  }
  const ext = file.extension;
  const base = file.basename;
  let name = base + "." + ext;
  let path = target ? target + "/" + name : name;
  let index = 1;
  while (app.vault.getAbstractFileByPath(path)) {
    name = base + "-" + index + "." + ext;
    path = target ? target + "/" + name : name;
    index += 1;
  }
  await app.fileManager.renameFile(file, path);
  return true;
}
function node(tag, className) {
  const el = document.createElement(tag);
  el.className = className;
  return el;
}
function simpleButton(label, className, onClick) {
  const button = document.createElement("button");
  button.className = className;
  const text = document.createElement("span");
  text.textContent = label;
  button.appendChild(text);
  button.addEventListener("click", onClick);
  return button;
}
var DeleteBoardsModal = class extends import_obsidian3.Modal {
  constructor(app, names, onConfirm) {
    super(app);
    this.names = names;
    this.onConfirm = onConfirm;
  }
  onOpen() {
    const el = this.contentEl;
    while (el.firstChild)
      el.removeChild(el.firstChild);
    el.classList.add("noval-delete-modal");
    const heading2 = document.createElement("h2");
    heading2.textContent = this.names.length === 1 ? "\u5220\u9664\u8FD9\u5757\u753B\u5E03\uFF1F" : `\u5220\u9664\u8FD9 ${this.names.length} \u5757\u753B\u5E03\uFF1F`;
    const detail = document.createElement("p");
    const shown = this.names.slice(0, 3).join("\u3001");
    detail.textContent = this.names.length > 3 ? `\u4F1A\u79FB\u5230\u7CFB\u7EDF\u56DE\u6536\u7AD9\uFF1A${shown} \u7B49 ${this.names.length} \u5757\u3002` : `\u4F1A\u79FB\u5230\u7CFB\u7EDF\u56DE\u6536\u7AD9\uFF1A${shown}\u3002`;
    const row = node("div", "vw-modal-actions");
    const cancel = document.createElement("button");
    cancel.className = "vw-ghost";
    cancel.textContent = "\u53D6\u6D88";
    cancel.addEventListener("click", () => this.close());
    const confirm = document.createElement("button");
    confirm.className = "vw-primary vw-danger";
    confirm.textContent = "\u5220\u9664";
    confirm.addEventListener("click", () => {
      this.close();
      this.onConfirm();
    });
    row.appendChild(cancel);
    row.appendChild(confirm);
    el.appendChild(heading2);
    el.appendChild(detail);
    el.appendChild(row);
  }
  onClose() {
    const el = this.contentEl;
    while (el.firstChild)
      el.removeChild(el.firstChild);
  }
};
var BLOCK_LINK_RE = /\[\[([^[\]|#]+?)#\^([^[\]|\n]+)(?:\|([^\]\n]+))?\]\]/g;
function extractBlockLinks(text) {
  const out = [];
  BLOCK_LINK_RE.lastIndex = 0;
  let match;
  while ((match = BLOCK_LINK_RE.exec(text)) !== null) {
    const linkpath = match[1].trim();
    const blockId = match[2].trim();
    if (!linkpath || !blockId)
      continue;
    out.push({ linkpath, blockId, alias: match[3] ? match[3].trim() : void 0 });
  }
  return out;
}
function resolveCardRef(app, sourcePath, text) {
  const links = extractBlockLinks(text);
  if (links.length === 0)
    return null;
  const first = links[0];
  const dest = app.metadataCache.getFirstLinkpathDest(first.linkpath, sourcePath);
  if (!dest)
    return null;
  return { file: dest.path, blockId: first.blockId, linkpath: first.linkpath };
}
function makeBlockLink(ref) {
  return `![[${ref.linkpath}#^${ref.blockId}]]`;
}
var import_obsidian4 = require("obsidian");
var LIST_START = /^[ \t]*(?:[-*+]|\d+[.)])[ \t]/;
var ANY_BLOCK_ID = /(?:^|[ \t])\^[A-Za-z0-9-]+[ \t]*$/;
function indentOf(line) {
  const match = line.match(/^[ \t]*/);
  if (!match)
    return 0;
  return match[0].replace(/\t/g, "  ").length;
}
function escapeRe(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function locateBlock(lines, blockId) {
  const endRe = new RegExp(`(?:^|[ \\t])\\^${escapeRe(blockId)}[ \\t]*$`);
  let idLine = -1;
  for (let i = 0; i < lines.length; i++) {
    if (endRe.test(lines[i]))
      idLine = i;
  }
  if (idLine === -1)
    return null;
  let start = idLine;
  for (let i = idLine; i > 0; i--) {
    const prev = lines[i - 1];
    if (prev.trim() === "")
      break;
    if (ANY_BLOCK_ID.test(prev))
      break;
    start = i - 1;
    if (LIST_START.test(prev) && indentOf(prev) === 0)
      break;
  }
  return { start, end: idLine };
}
function readBlockContent(lines, range, blockId) {
  var _a, _b;
  const blockLines = lines.slice(range.start, range.end + 1);
  const firstLine = (_a = blockLines[0]) != null ? _a : "";
  const prefixMatch = firstLine.match(/^[ \t]*(?:[-*+]|\d+[.)])[ \t]+/);
  const firstPrefix = prefixMatch ? prefixMatch[0] : "";
  let contIndent = "";
  if (blockLines.length > 1) {
    const indentMatch = blockLines[1].match(/^[ \t]+/);
    if (indentMatch)
      contIndent = indentMatch[0];
  }
  const raw = blockLines.slice();
  if (raw.length > 0 && firstPrefix) {
    raw[0] = raw[0].slice(firstPrefix.length);
  }
  const lastIndex = raw.length - 1;
  const idRe = new RegExp(`[ \\t]*\\^${escapeRe(blockId)}[ \\t]*$`);
  if (lastIndex >= 0) {
    raw[lastIndex] = raw[lastIndex].replace(idRe, "").replace(/[ \t]+$/, "");
  }
  for (let i = 1; i < raw.length; i++) {
    if (contIndent && raw[i].startsWith(contIndent)) {
      raw[i] = raw[i].slice(contIndent.length);
    } else {
      raw[i] = raw[i].replace(/^[ \t]{1,2}/, "");
    }
  }
  const body = raw.join("\n").replace(/[ \t]+$/gm, "").replace(/\n+$/, "");
  return {
    range,
    body,
    firstPrefix,
    contIndent: contIndent || "  ",
    idLine: (_b = blockLines[blockLines.length - 1]) != null ? _b : ""
  };
}
function buildBlockLines(body, firstPrefix, contIndent, blockId) {
  const normalized = body.replace(/\r\n/g, "\n").replace(/\n+$/, "");
  const bodyLines = normalized.split("\n");
  const out = [];
  bodyLines.forEach((line, index) => {
    if (index === 0)
      out.push(`${firstPrefix}${line}`);
    else
      out.push(`${contIndent}${line}`);
  });
  if (out.length === 0)
    out.push(firstPrefix);
  const last = out.length - 1;
  out[last] = `${out[last].replace(/[ \t]+$/, "")} ^${blockId}`;
  return out;
}
var TAG_RE = /(^|\s)#([^\s#[\]()]+)/g;
var TIME_RE = /^\s*(\d{1,2}:\d{2})\s/;
var DATE_RE = /^##\s+(\d{4}-\d{2}-\d{2})\s*$/;
function extractTags(body) {
  const out = [];
  TAG_RE.lastIndex = 0;
  let match;
  while ((match = TAG_RE.exec(body)) !== null) {
    const tag = match[2];
    if (tag && !out.includes(tag))
      out.push(tag);
  }
  return out;
}
async function readCard(app, ref) {
  const file = app.vault.getAbstractFileByPath(ref.file);
  if (!(file instanceof import_obsidian4.TFile)) {
    return { ref, body: "", timePrefix: "", editable: "", tags: [], stale: true };
  }
  const content = await app.vault.cachedRead(file);
  const lines = content.split("\n");
  const range = locateBlock(lines, ref.blockId);
  if (!range) {
    return { ref, body: "", timePrefix: "", editable: "", tags: [], stale: true };
  }
  const block = readBlockContent(lines, range, ref.blockId);
  const body = block.body;
  const tags = extractTags(body);
  let date;
  for (let i = range.start - 1; i >= 0; i--) {
    const match = lines[i].match(DATE_RE);
    if (match) {
      date = match[1];
      break;
    }
  }
  const timeMatch = body.match(TIME_RE);
  const timePrefix = timeMatch ? timeMatch[0] : "";
  const editable = timePrefix ? body.slice(timePrefix.length) : body;
  return {
    ref,
    body,
    timePrefix,
    editable,
    tags,
    date,
    time: timeMatch ? timeMatch[1] : void 0,
    stale: false
  };
}
async function writeCard(app, ref, newBody) {
  const file = app.vault.getAbstractFileByPath(ref.file);
  if (!(file instanceof import_obsidian4.TFile))
    return false;
  let written = false;
  await app.vault.process(file, (content) => {
    const lines = content.split("\n");
    const range = locateBlock(lines, ref.blockId);
    if (!range)
      return content;
    const block = readBlockContent(lines, range, ref.blockId);
    const replacement = buildBlockLines(newBody, block.firstPrefix, block.contIndent, ref.blockId);
    lines.splice(range.start, range.end - range.start + 1, ...replacement);
    written = true;
    return lines.join("\n");
  });
  return written;
}
async function listCardsInFile(app, filePath) {
  const file = app.vault.getAbstractFileByPath(filePath);
  if (!(file instanceof import_obsidian4.TFile))
    return [];
  const content = await app.vault.cachedRead(file);
  const lines = content.split("\n");
  const idRe = /(?:^|[ \t])\^([A-Za-z0-9-]+)[ \t]*$/;
  const refs = [];
  const base = file.path.replace(/\.md$/, "");
  lines.forEach((line) => {
    const match = line.match(idRe);
    if (match)
      refs.push({ file: file.path, blockId: match[1], linkpath: base });
  });
  return refs;
}
function collectNodes(nodes) {
  if (!nodes)
    return [];
  if (Array.isArray(nodes))
    return nodes.slice();
  if (nodes instanceof Map)
    return Array.from(nodes.values());
  if (nodes instanceof Set)
    return Array.from(nodes);
  return Object.values(nodes);
}
var NodeIndex = class {
  constructor(app) {
    this.app = app;
    this.entries = /* @__PURE__ */ new Map();
    this.inFlight = /* @__PURE__ */ new WeakSet();
    this.sourcePath = "";
  }
  clear() {
    this.entries.clear();
  }
  get(nodeId) {
    return this.entries.get(nodeId);
  }
  values() {
    return Array.from(this.entries.values());
  }
  get size() {
    return this.entries.size;
  }
  async scan(canvasView) {
    var _a, _b, _c;
    const canvas = canvasView == null ? void 0 : canvasView.canvas;
    if (!(canvas == null ? void 0 : canvas.nodes))
      return;
    if (this.inFlight.has(canvas))
      return;
    this.inFlight.add(canvas);
    this.sourcePath = (_b = (_a = canvasView == null ? void 0 : canvasView.file) == null ? void 0 : _a.path) != null ? _b : "";
    try {
      const seen = /* @__PURE__ */ new Set();
      const pending = [];
      for (const node2 of collectNodes(canvas.nodes)) {
        try {
          const data = typeof node2.getData === "function" ? (_c = node2.getData()) != null ? _c : null : node2;
          if (!data || data.type !== "text")
            continue;
          const id = data.id;
          const text = typeof data.text === "string" ? data.text : "";
          if (!id)
            continue;
          seen.add(id);
          const existing = this.entries.get(id);
          const fresh = existing && existing.text === text && existing.loadedAt > 0 && Date.now() - existing.loadedAt < 600;
          if (fresh)
            continue;
          const entry = existing != null ? existing : { nodeId: id, text, meta: null, loadedAt: 0 };
          entry.text = text;
          this.entries.set(id, entry);
          pending.push(this.loadMeta(entry));
        } catch (error) {
          console.error("[Noval-S] node parse failed", error);
        }
      }
      for (const key of Array.from(this.entries.keys())) {
        if (!seen.has(key))
          this.entries.delete(key);
      }
      await Promise.all(pending);
    } finally {
      this.inFlight.delete(canvas);
    }
  }
  async loadMeta(entry) {
    const ref = resolveCardRef(this.app, this.sourcePath, entry.text);
    if (!ref) {
      this.entries.delete(entry.nodeId);
      return;
    }
    try {
      entry.meta = await readCard(this.app, ref);
      entry.loadedAt = Date.now();
    } catch (error) {
      entry.meta = null;
    }
  }
};
var ActionRegistry = class {
  constructor() {
    this.actions = [];
  }
  register(action) {
    this.actions.push(action);
  }
  all() {
    return this.actions.slice();
  }
  forContext(ctx) {
    return this.actions.filter((action) => {
      try {
        return !action.available || action.available(ctx);
      } catch (error) {
        return false;
      }
    });
  }
  byGroup(group) {
    return this.actions.filter((action) => action.group === group);
  }
};
var import_obsidian5 = require("obsidian");
var SyncEngine = class {
  constructor(app, onRefreshed, canRefresh = () => true) {
    this.app = app;
    this.onRefreshed = onRefreshed;
    this.canRefresh = canRefresh;
    this.pending = /* @__PURE__ */ new Set();
    this.refreshing = false;
    this.scheduled = (0, import_obsidian5.debounce)(() => this.flush(), 400, true);
  }
  flushPending() {
    if (this.pending.size > 0)
      this.scheduled();
  }
  handleModify(file) {
    var _a;
    if (file.extension !== "md")
      return;
    const leaves = this.app.workspace.getLeavesOfType("canvas");
    for (const leaf of leaves) {
      const view = leaf.view;
      if (typeof view.getViewData !== "function")
        continue;
      let raw = "";
      try {
        raw = (_a = view.getViewData()) != null ? _a : "";
      } catch (error) {
        continue;
      }
      if (!raw)
        continue;
      if (raw.includes(file.basename) || raw.includes(file.path)) {
        this.pending.add(leafKey(leaf, view));
      }
    }
    if (this.pending.size > 0)
      this.scheduled();
  }
  flush() {
    if (this.refreshing)
      return;
    if (!this.canRefresh())
      return;
    this.refreshing = true;
    try {
      const leaves = this.app.workspace.getLeavesOfType("canvas");
      for (const leaf of leaves) {
        const view = leaf.view;
        const key = leafKey(leaf, view);
        if (!this.pending.has(key))
          continue;
        this.refreshView(view);
      }
      this.pending.clear();
    } finally {
      this.refreshing = false;
      this.onRefreshed();
    }
  }
  refreshView(view) {
    if (typeof view.getViewData !== "function" || typeof view.setViewData !== "function") {
      return;
    }
    const canvas = view.canvas;
    const viewport = captureViewport(canvas);
    try {
      const json = view.getViewData();
      if (!json)
        return;
      void view.setViewData(json, true);
      restoreViewport(view.canvas, viewport);
    } catch (error) {
      console.error("[Noval-S] refresh failed", error);
    }
  }
};
function leafKey(leaf, view) {
  var _a, _b;
  return (_b = (_a = leaf.id) != null ? _a : view.id) != null ? _b : "";
}
function captureViewport(canvas) {
  const out = {};
  if (!canvas)
    return out;
  const values = canvas;
  for (const key of ["tx", "ty", "tz", "zoom", "scale"]) {
    const value = values[key];
    if (typeof value === "number")
      out[key] = value;
  }
  return out;
}
function restoreViewport(canvas, viewport) {
  if (!canvas)
    return;
  const values = canvas;
  for (const key of Object.keys(viewport)) {
    try {
      values[key] = viewport[key];
    } catch (error) {
    }
  }
}
var BADGE_CLASS = "noval-badge";
function applyBadges(canvasView, index, settings) {
  var _a, _b, _c, _d;
  const canvas = canvasView.canvas;
  if (!(canvas == null ? void 0 : canvas.nodes))
    return;
  const container = canvasView.containerEl;
  for (const node2 of collectNodes(canvas.nodes)) {
    const nodeId = (_c = node2.id) != null ? _c : (_b = (_a = node2.getData) == null ? void 0 : _a.call(node2)) == null ? void 0 : _b.id;
    if (!nodeId)
      continue;
    const el = (_d = node2.nodeEl) != null ? _d : container.querySelector(`.canvas-node[data-id="${nodeId}"]`);
    if (!el)
      continue;
    let badge = el.querySelector(`.${BADGE_CLASS}`);
    const entry = index.get(nodeId);
    if (!settings.showBadge || !entry) {
      if (badge)
        badge.remove();
      continue;
    }
    if (!badge) {
      badge = document.createElement("div");
      badge.className = BADGE_CLASS;
      el.appendChild(badge);
    }
    const meta = entry.meta;
    if (!meta) {
      paint(badge, "\u2026", false);
      continue;
    }
    if (meta.stale) {
      paint(badge, "\u5361\u7247\u5DF2\u5220\u9664", true);
      continue;
    }
    paint(badge, formatBadge(meta, settings.badgeFormat), false);
    badge.setAttribute("title", tooltip(meta));
  }
}
function clearBadges(canvasView) {
  var _a;
  const canvas = canvasView.canvas;
  if (!(canvas == null ? void 0 : canvas.nodes))
    return;
  for (const node2 of collectNodes(canvas.nodes)) {
    const badge = (_a = node2.nodeEl) == null ? void 0 : _a.querySelector(`.${BADGE_CLASS}`);
    if (badge)
      badge.remove();
  }
}
function formatBadge(meta, format) {
  var _a;
  if (format === "full") {
    const parts = [];
    if (meta.tags.length > 0)
      parts.push(`#${meta.tags[0]}`);
    if (meta.date)
      parts.push(meta.date.slice(5));
    if (meta.time)
      parts.push(meta.time);
    return parts.join(" ");
  }
  if (meta.date)
    return meta.date.slice(5);
  return (_a = meta.time) != null ? _a : "";
}
function tooltip(meta) {
  const parts = [];
  if (meta.tags.length > 0)
    parts.push(meta.tags.map((t) => `#${t}`).join(" "));
  if (meta.date)
    parts.push(meta.date);
  if (meta.time)
    parts.push(meta.time);
  parts.push(meta.ref.file.replace(/\.md$/, ""));
  return parts.join(" \xB7 ");
}
function paint(badge, text, stale) {
  if (badge.textContent !== text)
    badge.setText(text);
  const currentlyStale = badge.hasClass("is-stale");
  if (stale !== currentlyStale) {
    if (stale)
      badge.addClass("is-stale");
    else
      badge.removeClass("is-stale");
  }
}
var import_obsidian16 = require("obsidian");
var InlineEditor = class {
  constructor(nodeEl, initial, onCommit, onCancel, clickY, onClosed) {
    this.onCommit = onCommit;
    this.onCancel = onCancel;
    this.clickY = clickY;
    this.onClosed = onClosed;
    this.closed = false;
    this.focusGuardUntil = 0;
    this.caretPlaced = false;
    this.handleBlur = () => {
      if (this.closed)
        return;
      if (Date.now() > this.focusGuardUntil)
        return;
      window.setTimeout(() => {
        if (this.closed)
          return;
        if (document.activeElement === this.input)
          return;
        this.input.focus();
      }, 20);
    };
    this.handleOutside = (evt) => {
      const target = evt.target;
      if (!target)
        return;
      if (this.root.contains(target))
        return;
      void this.commit();
    };
    this.root = document.createElement("div");
    this.root.className = "noval-inline";
    this.hostEl = nodeEl;
    this.input = document.createElement("textarea");
    this.input.className = "noval-inline-input";
    this.input.value = initial;
    this.input.spellcheck = false;
    this.root.appendChild(this.input);
    nodeEl.appendChild(this.root);
    nodeEl.classList.add("noval-editing");
    nodeEl.classList.add("is-selected");
    this.root.addEventListener("pointerdown", (evt) => evt.stopPropagation());
    this.input.addEventListener("mousedown", (evt) => evt.stopPropagation());
    this.input.addEventListener("dblclick", (evt) => evt.stopPropagation());
    this.input.addEventListener("keydown", (evt) => {
      if (evt.key === "Escape") {
        evt.preventDefault();
        this.cancel();
        return;
      }
      if ((evt.ctrlKey || evt.metaKey) && evt.key === "Enter") {
        evt.preventDefault();
        void this.commit();
      }
    });
    document.addEventListener("mousedown", this.handleOutside, true);
    this.input.addEventListener("blur", this.handleBlur);
    window.setTimeout(() => this.tryFocus(), 20);
    window.setTimeout(() => this.tryFocus(), 120);
  }
  /**
   * The canvas steals focus back right after the click that opened us, so
   * claim focus more than once and re-claim it if it bounces within the first
   * few frames.
   */
  tryFocus() {
    if (this.closed)
      return;
    this.focusGuardUntil = Date.now() + 400;
    this.input.focus();
    if (!this.caretPlaced) {
      this.placeCaret();
      this.caretPlaced = true;
    }
  }
  placeCaret() {
    const value = this.input.value;
    if (typeof this.clickY !== "number") {
      this.input.setSelectionRange(value.length, value.length);
      return;
    }
    try {
      const style = window.getComputedStyle(this.input);
      const lineHeight = parseFloat(style.lineHeight) || 20;
      const rect = this.input.getBoundingClientRect();
      const offset = this.clickY - rect.top + this.input.scrollTop;
      const lines = value.split("\n");
      const line = Math.max(0, Math.min(Math.floor(offset / lineHeight), lines.length - 1));
      let index = 0;
      for (let i = 0; i < line; i++)
        index += lines[i].length + 1;
      this.input.setSelectionRange(index, index);
    } catch (error) {
      this.input.setSelectionRange(value.length, value.length);
    }
  }
  async commit() {
    if (this.closed)
      return;
    const value = this.input.value;
    this.closed = true;
    this.destroy();
    await this.onCommit(value);
  }
  cancel() {
    if (this.closed)
      return;
    this.closed = true;
    this.destroy();
    this.onCancel();
  }
  destroy() {
    document.removeEventListener("mousedown", this.handleOutside, true);
    this.hostEl.classList.remove("noval-editing");
    this.root.remove();
    if (this.onClosed)
      this.onClosed();
  }
  get isOpen() {
    return !this.closed;
  }
};
var import_obsidian6 = require("obsidian");
var MarkdownNodeEditor = class {
  constructor(app, nodeEl, file, initialBody, onCommit, onCancel, onClosed) {
    this.app = app;
    this.nodeEl = nodeEl;
    this.file = file;
    this.onCommit = onCommit;
    this.onCancel = onCancel;
    this.onClosed = onClosed;
    this.closed = false;
    this.handleOutside = (evt) => {
      const target = evt.target;
      if (!target)
        return;
      if (this.root.contains(target))
        return;
      void this.commit();
    };
    this.root = document.createElement("div");
    this.root.className = "noval-inline noval-md-editor";
    this.titleInput = document.createElement("input");
    this.titleInput.className = "noval-md-title inline-title";
    this.titleInput.type = "text";
    this.titleInput.value = file.basename;
    this.titleInput.spellcheck = false;
    this.bodyInput = document.createElement("textarea");
    this.bodyInput.className = "noval-inline-input noval-md-body";
    this.bodyInput.value = initialBody;
    this.bodyInput.spellcheck = false;
    this.root.appendChild(this.titleInput);
    this.root.appendChild(this.bodyInput);
    nodeEl.appendChild(this.root);
    nodeEl.classList.add("noval-editing");
    nodeEl.classList.add("is-selected");
    this.root.addEventListener("pointerdown", (evt) => evt.stopPropagation());
    this.root.addEventListener("dblclick", (evt) => evt.stopPropagation());
    this.root.addEventListener("keydown", (evt) => {
      if (evt.key === "Escape") {
        evt.preventDefault();
        this.cancel();
        return;
      }
      if ((evt.ctrlKey || evt.metaKey) && evt.key === "Enter") {
        evt.preventDefault();
        void this.commit();
      }
    });
    document.addEventListener("mousedown", this.handleOutside, true);
    window.setTimeout(() => {
      if (this.closed)
        return;
      this.bodyInput.focus();
      const end = this.bodyInput.value.length;
      this.bodyInput.setSelectionRange(end, end);
    }, 40);
  }
  async commit() {
    var _a, _b;
    if (this.closed)
      return;
    this.closed = true;
    const nextTitle = this.titleInput.value.trim();
    const nextBody = this.bodyInput.value;
    this.destroy();
    let target = this.file;
    if (nextTitle && nextTitle !== this.file.basename) {
      const folder = (_b = (_a = this.file.parent) == null ? void 0 : _a.path) != null ? _b : "";
      const nextPath = `${folder && folder !== "/" ? `${folder}/` : ""}${nextTitle}.md`;
      try {
        await this.app.fileManager.renameFile(this.file, nextPath);
        const renamed = this.app.vault.getAbstractFileByPath(nextPath);
        if (renamed instanceof import_obsidian6.TFile)
          target = renamed;
      } catch (error) {
      }
    }
    await this.onCommit(target, nextBody);
  }
  cancel() {
    if (this.closed)
      return;
    this.closed = true;
    this.destroy();
    this.onCancel();
  }
  destroy() {
    document.removeEventListener("mousedown", this.handleOutside, true);
    this.nodeEl.classList.remove("noval-editing");
    this.root.remove();
    if (this.onClosed)
      this.onClosed();
  }
};
var import_obsidian7 = require("obsidian");
var IMAGE_EXT = ["png", "jpg", "jpeg", "gif", "webp", "svg", "bmp", "avif"];
var VIDEO_EXT = ["mp4", "webm", "mov", "mkv"];
var AUDIO_EXT = ["mp3", "wav", "m4a", "ogg"];
var MediaModal = class extends import_obsidian7.Modal {
  constructor(app, file) {
    super(app);
    this.file = file;
  }
  onOpen() {
    this.modalEl.addClass("noval-media-modal");
    this.titleEl.setText(this.file.basename);
    const src = this.app.vault.getResourcePath(this.file);
    const ext = this.file.extension.toLowerCase();
    if (IMAGE_EXT.includes(ext)) {
      const img = this.contentEl.createEl("img", { cls: "noval-media-image" });
      img.src = src;
      return;
    }
    if (VIDEO_EXT.includes(ext)) {
      const video = this.contentEl.createEl("video", { cls: "noval-media-video" });
      video.src = src;
      video.controls = true;
      video.autoplay = true;
      return;
    }
    if (AUDIO_EXT.includes(ext)) {
      const audio = this.contentEl.createEl("audio", { cls: "noval-media-audio" });
      audio.src = src;
      audio.controls = true;
      audio.autoplay = true;
      return;
    }
    if (ext === "pdf") {
      const embed = this.contentEl.createEl("embed", { cls: "noval-media-pdf" });
      embed.setAttribute("src", src);
      embed.setAttribute("type", "application/pdf");
      return;
    }
    this.contentEl.createEl("p", { text: `\u65E0\u6CD5\u9884\u89C8 .${ext} \u6587\u4EF6` });
  }
  onClose() {
    this.contentEl.empty();
  }
};
var import_obsidian8 = require("obsidian");
var RenameModal = class extends import_obsidian8.Modal {
  constructor(app, initial, onSubmit, heading, confirmText) {
    super(app);
    this.initial = initial;
    this.onSubmit = onSubmit;
    this.heading = heading || "\u91CD\u547D\u540D\u767D\u677F";
    this.confirmText = confirmText || "\u91CD\u547D\u540D";
  }      onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.createEl("h3", { text: this.heading });
    const input = contentEl.createEl("input", { type: "text" });
    input.value = this.initial;
    input.addClass("noval-rename-input");
    input.focus();
    input.select();
    const submit = () => {
      const value = input.value.trim();
      if (!value)
        return;
      this.close();
      this.onSubmit(value);
    };
    input.addEventListener("keydown", (evt) => {
      if (evt.key === "Enter") {
        evt.preventDefault();
        submit();
      }
      if (evt.key === "Escape") {
        evt.preventDefault();
        this.close();
      }
    });
    new import_obsidian8.Setting(contentEl).addButton(
      (button) => button.setButtonText(this.confirmText).setCta().onClick(submit)
    );
  }
  onClose() {
    this.contentEl.empty();
  }
};
var import_obsidian9 = require("obsidian");
var ConfirmModal = class extends import_obsidian9.Modal {
  constructor(app, heading2, message, confirmText, onConfirm) {
    super(app);
    this.heading = heading2;
    this.message = message;
    this.confirmText = confirmText;
    this.onConfirm = onConfirm;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.createEl("h3", { text: this.heading });
    contentEl.createEl("p", { text: this.message, cls: "noval-confirm-text" });
    new import_obsidian9.Setting(contentEl).addButton((button) => button.setButtonText("\u53D6\u6D88").onClick(() => this.close())).addButton(
      (button) => button.setButtonText(this.confirmText).setWarning().onClick(() => {
        this.close();
        this.onConfirm();
      })
    );
  }
  onClose() {
    this.contentEl.empty();
  }
};
var import_obsidian10 = require("obsidian");
var DATE_HEADING = /^##[ \t]+(\d{4}-\d{2}-\d{2})[ \t]*$/;
var CARD_BODY_LINE = /^(\d{1,2}:\d{2})[ \t]+/;
async function resolveCardFolder(app, fallback) {
  const adapter = app.vault.adapter;
  const configPath = ".obsidian/plugins/noval/data.json";
  try {
    if (await adapter.exists(configPath)) {
      const raw = JSON.parse(await adapter.read(configPath));
      if (typeof raw.folderPath === "string" && raw.folderPath.trim()) {
        return raw.folderPath.trim().replace(/^\/+|\/+$/g, "");
      }
    }
  } catch (error) {
  }
  return (fallback || "00-Inbox/\u901F\u8BB0").replace(/^\/+|\/+$/g, "");
}
function pad(value) {
  return String(value).padStart(2, "0");
}
function uniqueBlockId(lines) {
  const used = /* @__PURE__ */ new Set();
  const re = /\^([A-Za-z0-9-]+)/g;
  const text = lines.join("\n");
  let match;
  while ((match = re.exec(text)) !== null)
    used.add(match[1]);
  for (let i = 0; i < 60; i++) {
    const id = Math.random().toString(36).slice(2, 8);
    if (id.length >= 6 && !used.has(id))
      return id;
  }
  return Date.now().toString(36);
}
function buildCardLines(content, time, blockId) {
  const bodyLines = content.replace(/\r\n/g, "\n").replace(/\n+$/, "").split("\n");
  const out = bodyLines.map(
    (line, index) => index === 0 ? `- ${time} ${line}`.replace(/[ \t]+$/, "") : `  ${line}`.replace(/[ \t]+$/, "")
  );
  const last = out.length - 1;
  out[last] = `${out[last]} ^${blockId}`;
  return out;
}
function insertIntoDateSection(lines, date, cardLines) {
  const out = lines.slice();
  let start = -1;
  let end = -1;
  for (let i = 0; i < out.length; i++) {
    const match = out[i].match(DATE_HEADING);
    if (match && match[1] === date) {
      start = i;
      for (let j = i + 1; j < out.length; j++) {
        if (DATE_HEADING.test(out[j])) {
          end = j;
          break;
        }
      }
      if (end === -1)
        end = out.length;
      break;
    }
  }
  if (start !== -1) {
    let insertAt2 = end;
    while (insertAt2 > start + 1 && out[insertAt2 - 1].trim() === "")
      insertAt2 -= 1;
    out.splice(insertAt2, 0, ...cardLines);
    const after = insertAt2 + cardLines.length;
    if (after < out.length && out[after].trim() !== "") {
      out.splice(after, 0, "");
    }
    return out;
  }
  let insertAt = out.length;
  for (let i = 0; i < out.length; i++) {
    const match = out[i].match(DATE_HEADING);
    if (match && match[1] > date) {
      insertAt = i;
      break;
    }
  }
  const block = [];
  if (insertAt > 0 && out[insertAt - 1].trim() !== "")
    block.push("");
  block.push(`## ${date}`, "", ...cardLines);
  if (insertAt < out.length)
    block.push("");
  out.splice(insertAt, 0, ...block);
  return out;
}
async function appendCard(app, folder, content) {
  var _a;
  const text = content.replace(/\r\n/g, "\n").trim();
  if (!text)
    return null;
  const now = /* @__PURE__ */ new Date();
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const monthPath = `${folder}/${now.getFullYear()}-${pad(now.getMonth() + 1)}.md`;
  try {
    if (folder && !await app.vault.adapter.exists(folder)) {
      await app.vault.createFolder(folder).catch(() => void 0);
    }
    let file = app.vault.getAbstractFileByPath(monthPath);
    if (!file) {
      const blockId2 = uniqueBlockId([]);
      const cardLines2 = buildCardLines(text, time, blockId2);
      const heading2 = `## ${date}

${cardLines2.join("\n")}
`;
      file = await app.vault.create(monthPath, heading2);
      const meta2 = await readCard(app, { file: monthPath, blockId: blockId2, linkpath: "" });
      if (meta2.stale)
        return null;
      return { file: monthPath, blockId: blockId2 };
    }
    const original = await app.vault.read(file);
    const lines = original.split("\n");
    const blockId = uniqueBlockId(lines);
    const cardLines = buildCardLines(text, time, blockId);
    const next = insertIntoDateSection(lines, date, cardLines).join("\n");
    await app.vault.modify(file, next);
    const meta = await readCard(app, { file: monthPath, blockId, linkpath: "" });
    if (meta.stale)
      return null;
    const firstLine = (_a = meta.body.split("\n")[0]) != null ? _a : "";
    if (!CARD_BODY_LINE.test(firstLine))
      return null;
    return { file: monthPath, blockId };
  } catch (error) {
    console.error("[Noval-S] append card failed", error);
    return null;
  }
}
async function createNoteFromText(app, folder, content, title = "\u672A\u547D\u540D") {
  const dir = folder.replace(/^\/+|\/+$/g, "");
  const base = title.trim() || "\u672A\u547D\u540D";
  try {
    if (dir && !await app.vault.adapter.exists(dir)) {
      await app.vault.createFolder(dir).catch(() => void 0);
    }
    const firstPath = dir ? `${dir}/${base}.md` : `${base}.md`;
    const existing = app.vault.getAbstractFileByPath(firstPath);
    if (existing instanceof import_obsidian10.TFile) {
      const head = (await app.vault.read(existing)).slice(0, 32);
      if (head.startsWith("\u6765\u6E90\uFF1A")) {
        await app.vault.modify(existing, content);
        return existing;
      }
    }
    let index = existing ? 1 : 0;
    let path = "";
    do {
      const name = index === 0 ? `${base}.md` : `${base} ${index}.md`;
      path = dir ? `${dir}/${name}` : name;
      index += 1;
    } while (await app.vault.adapter.exists(path));
    return await app.vault.create(path, content);
  } catch (error) {
    console.error("[Noval-S] create note failed", error);
    return null;
  }
}
var import_obsidian11 = require("obsidian");
var DEFAULT_MAX_TOKENS = 8192;
var THINKING_ATE_BUDGET = "\u6A21\u578B\u7684\u601D\u8003\u8FC7\u7A0B\u7528\u5B8C\u4E86\u8FD9\u6B21\u8F93\u51FA\u989D\u5EA6\uFF0C\u6CA1\u7559\u4E0B\u6B63\u6587\u3002\u53EF\u4EE5\u5728\u8BBE\u7F6E\u91CC\u628A\u8FD9\u4E2A\u6A21\u578B\u7684\u300C\u5355\u6B21\u8F93\u51FA\u4E0A\u9650\u300D\u8C03\u5927\uFF0C\u6216\u628A\u300C\u601D\u8003\u6A21\u5F0F\u300D\u8BBE\u4E3A\u5173\u95ED\u540E\u91CD\u8BD5\u3002";
function isThinkingBudgetError(error) {
  return error instanceof Error && error.message.startsWith("\u6A21\u578B\u7684\u601D\u8003\u8FC7\u7A0B\u7528\u5B8C\u4E86");
}
var NotConfiguredProvider = class {
  constructor() {
    this.id = "none";
    this.configured = false;
  }
  async complete() {
    throw new Error("AI \u5C1A\u672A\u914D\u7F6E\uFF0C\u8BF7\u5148\u5728\u8BBE\u7F6E\u91CC\u586B\u5199\u63A5\u53E3\u5730\u5740\u548C\u6A21\u578B");
  }
};
function extractReply(data) {
  var _a, _b, _c;
  const choice = (_a = data == null ? void 0 : data.choices) == null ? void 0 : _a[0];
  if (!choice)
    return "";
  const content = (_b = choice.message) == null ? void 0 : _b.content;
  if (typeof content === "string" && content.trim())
    return content.trim();
  if (Array.isArray(content)) {
    const joined = content.map((part) => {
      var _a2;
      return typeof part === "string" ? part : (_a2 = part == null ? void 0 : part.text) != null ? _a2 : "";
    }).join("").trim();
    if (joined)
      return joined;
  }
  const reasoning = (_c = choice.message) == null ? void 0 : _c.reasoning_content;
  if (typeof reasoning === "string" && reasoning.trim())
    return reasoning.trim();
  if (typeof choice.text === "string" && choice.text.trim())
    return choice.text.trim();
  return "";
}
function describeHttpError(status, body) {
  var _a, _b, _c;
  let detail = "";
  try {
    const parsed = JSON.parse(body);
    detail = (_c = (_b = (_a = parsed == null ? void 0 : parsed.error) == null ? void 0 : _a.message) != null ? _b : parsed == null ? void 0 : parsed.message) != null ? _c : "";
  } catch (e) {
    detail = body.slice(0, 160);
  }
  if (status === 401 || status === 403)
    return "API Key \u65E0\u6548\u6216\u6CA1\u6709\u6743\u9650";
  if (status === 404)
    return "\u63A5\u53E3\u5730\u5740\u6216\u6A21\u578B\u540D\u4E0D\u6B63\u786E";
  if (status === 413)
    return "\u5185\u5BB9\u592A\u957F\uFF0C\u8D85\u51FA\u6A21\u578B\u80FD\u63A5\u53D7\u7684\u8BF7\u6C42\u5927\u5C0F";
  if (status === 429)
    return "\u8BF7\u6C42\u8FC7\u4E8E\u9891\u7E41\u6216\u989D\u5EA6\u4E0D\u8DB3";
  return detail || `\u8BF7\u6C42\u5931\u8D25\uFF08HTTP ${status}\uFF09`;
}
function isTruncatedStop(reason) {
  return reason === "length" || reason === "max_tokens" || reason === "max_output_tokens";
}
function tokenLadder(preferred) {
  const steps = [];
  for (const value of [preferred, 32768, 16384, 8192, 4096, 2048]) {
    const rounded = Math.round(value);
    if (rounded <= 0)
      continue;
    if (steps.length === 0 || rounded < steps[steps.length - 1])
      steps.push(rounded);
  }
  return steps;
}
function classifyRetry(status, body) {
  if (status !== 400 && status !== 422)
    return null;
  if (/max_?tokens|max_?output|output_tokens|最大输出|输出上限/i.test(body))
    return "cap";
  if (/thinking|cache_control|reasoning|enable_thinking|unknown.*(field|parameter)|unsupported|not support|invalid.*(parameter|request body|argument)|参数|格式/i.test(
    body
  )) {
    return "param";
  }
  return null;
}
function advanceAttempt(index, reason, capStart) {
  if (reason === "cap")
    return index < capStart ? capStart : index + 1;
  return index + 1;
}
function mergeContinuation(base, chunk) {
  const head = chunk.replace(/^\s+/, "");
  if (!head)
    return base;
  if (!base)
    return head;
  const next = stripRepeatedHeading(base, head);
  const tail = base.slice(-400);
  const limit = Math.min(tail.length, next.length, 200);
  for (let size = limit; size >= 2; size -= 1) {
    if (tail.slice(-size) === next.slice(0, size)) {
      return base + next.slice(size);
    }
  }
  const glue = /[\u3400-\u9fff，。；：、）]$/.test(base) && /^[A-Za-z0-9]/.test(next) ? " " : "";
  return base + glue + next;
}
function stripRepeatedHeading(base, chunk) {
  const firstBreak = chunk.indexOf("\n");
  if (firstBreak <= 0)
    return chunk;
  const firstLine = chunk.slice(0, firstBreak).trim();
  if (!/^#{1,6}\s|^\*\*|^---/.test(firstLine))
    return chunk;
  const baseLines = base.split("\n");
  for (let i = baseLines.length - 1; i >= 0 && i >= baseLines.length - 6; i -= 1) {
    if (baseLines[i].trim() !== firstLine)
      continue;
    const rest = chunk.slice(firstBreak + 1).replace(/^\n+/, "").trimEnd();
    return rest ? `

${rest}` : "";
  }
  return chunk;
}
function balanceTail(text) {
  const pairs = [
    ["\u300C", "\u300D"],
    ["\u201C", "\u201D"],
    ["\uFF08", "\uFF09"],
    ["\u3010", "\u3011"],
    ["(", ")"],
    ["[", "]"]
  ];
  let result = text;
  for (const [open, close] of pairs) {
    if (count(result, open) > count(result, close))
      result += close;
  }
  if (count(result, "**") % 2 === 1) {
    const last = result.lastIndexOf("**");
    if (last >= 0)
      result = result.slice(0, last) + result.slice(last + 2);
  }
  return result;
}
function count(text, needle) {
  return text.split(needle).length - 1;
}
function buildAttempts(options, fallbackCap) {
  var _a;
  const preferred = Math.round((_a = options.maxTokens) != null ? _a : fallbackCap);
  const useCache = options.cache !== false;
  const thinking = options.thinking && options.thinking !== "auto" ? options.thinking : void 0;
  const attempts = [];
  attempts.push({ maxTokens: preferred, cache: useCache, thinking });
  if (useCache)
    attempts.push({ maxTokens: preferred, cache: false, thinking });
  if (thinking)
    attempts.push({ maxTokens: preferred, cache: false, thinking: void 0 });
  const capStart = attempts.length;
  for (const maxTokens of tokenLadder(preferred)) {
    if (maxTokens >= preferred)
      continue;
    attempts.push({ maxTokens, cache: false, thinking: void 0 });
  }
  return { attempts, capStart };
}
function systemBlocks(options) {
  if (!options.system)
    return [];
  if (typeof options.system === "string")
    return [{ text: options.system }];
  return options.system.filter((block) => Boolean(block == null ? void 0 : block.text));
}
function anthropicSystem(options, cache) {
  const blocks = systemBlocks(options);
  if (blocks.length === 0)
    return [];
  const cacheable = cache && blocks.some((block) => block.cache);
  return blocks.map((block) => {
    const body = { type: "text", text: block.text };
    if (cacheable && block.cache)
      body.cache_control = { type: "ephemeral" };
    return body;
  });
}
function openAISystem(options) {
  return systemBlocks(options).map((block) => block.text).join("\n\n");
}
var OpenAICompatibleProvider = class {
  constructor(settings) {
    this.settings = settings;
    this.id = "openai";
    this.configured = true;
  }
  async complete(history, options = {}) {
    var _a, _b, _c;
    const url = `${sanitizeBaseUrl(this.settings.baseUrl)}/chat/completions`;
    const fallbackCap = (_b = (_a = this.settings.capability) == null ? void 0 : _a.maxOutput) != null ? _b : DEFAULT_MAX_TOKENS;
    const plan = buildAttempts(options, fallbackCap);
    const system = openAISystem(options);
    const build = (attempt) => {
      const messages = [];
      if (system)
        messages.push({ role: "system", content: system });
      messages.push(...history);
      const body = {
        model: this.settings.model,
        messages,
        max_tokens: attempt.maxTokens,
        temperature: 0.6
      };
      if (attempt.thinking === "off")
        body.enable_thinking = false;
      if (attempt.thinking === "on")
        body.enable_thinking = true;
      return JSON.stringify(body);
    };
    let lastStatus = 0;
    let lastBody = "";
    let index = 0;
    let calls = 0;
    while (index < plan.attempts.length) {
      const attempt = plan.attempts[index];
      calls += 1;
      let response;
      try {
        response = await (0, import_obsidian11.requestUrl)({
          url,
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${this.settings.apiKey}`
          },
          body: build(attempt),
          throw: false
        });
      } catch (error) {
        throw new Error(describeNetworkError(error, url));
      }
      if (response.status < 400)
        return parseOpenAI(response.text, response.json, calls);
      lastStatus = response.status;
      lastBody = (_c = response.text) != null ? _c : "";
      const reason = classifyRetry(response.status, lastBody);
      if (!reason)
        break;
      index = advanceAttempt(index, reason, plan.capStart);
    }
    if (lastStatus === 0)
      throw new Error("\u8BF7\u6C42\u6CA1\u6709\u8FD4\u56DE\u7ED3\u679C");
    throw new Error(describeHttpError(lastStatus, lastBody));
  }
};
function parseOpenAI(text, json, attempts) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i;
  let data = json != null ? json : null;
  if (!data) {
    try {
      data = JSON.parse(text);
    } catch (e) {
      data = null;
    }
  }
  if ((_a = data == null ? void 0 : data.error) == null ? void 0 : _a.message)
    throw new Error(data.error.message);
  const reason = (_c = (_b = data == null ? void 0 : data.choices) == null ? void 0 : _b[0]) == null ? void 0 : _c.finish_reason;
  const reply = extractReply(data);
  const usage = {
    inputTokens: (_d = data == null ? void 0 : data.usage) == null ? void 0 : _d.prompt_tokens,
    outputTokens: (_e = data == null ? void 0 : data.usage) == null ? void 0 : _e.completion_tokens,
    cachedTokens: (_g = (_f = data == null ? void 0 : data.usage) == null ? void 0 : _f.prompt_tokens_details) == null ? void 0 : _g.cached_tokens,
    reasoningTokens: (_i = (_h = data == null ? void 0 : data.usage) == null ? void 0 : _h.completion_tokens_details) == null ? void 0 : _i.reasoning_tokens
  };
  if (reply) {
    return { text: reply, truncated: isTruncatedStop(reason), stopReason: reason, usage, attempts };
  }
  if (isTruncatedStop(reason))
    throw new Error(THINKING_ATE_BUDGET);
  const summary = (text != null ? text : "").replace(/\s+/g, " ").slice(0, 300);
  throw new Error(
    `\u6A21\u578B\u6CA1\u6709\u8FD4\u56DE\u5185\u5BB9${reason ? `\uFF08finish_reason: ${reason}\uFF09` : ""}\u3002
\u54CD\u5E94\uFF1A${summary || "\uFF08\u7A7A\uFF09"}`
  );
}
var AnthropicProvider = class {
  constructor(settings) {
    this.settings = settings;
    this.id = "anthropic";
    this.configured = true;
  }
  async complete(history, options = {}) {
    var _a, _b, _c;
    const base = sanitizeBaseUrl(this.settings.baseUrl);
    const url = base.endsWith("/v1") ? `${base}/messages` : `${base}/v1/messages`;
    const fallbackCap = (_b = (_a = this.settings.capability) == null ? void 0 : _a.maxOutput) != null ? _b : DEFAULT_MAX_TOKENS;
    const plan = buildAttempts(options, fallbackCap);
    const build = (attempt) => {
      const body = {
        model: this.settings.model,
        max_tokens: attempt.maxTokens,
        messages: history
      };
      const system = anthropicSystem(options, attempt.cache);
      if (system.length > 0)
        body.system = system;
      if (attempt.thinking === "off") {
        body.thinking = { type: "disabled" };
      } else if (attempt.thinking === "on") {
        body.thinking = {
          type: "enabled",
          budget_tokens: Math.max(1024, Math.min(8192, Math.floor(attempt.maxTokens / 2)))
        };
      }
      return JSON.stringify(body);
    };
    let lastStatus = 0;
    let lastBody = "";
    let index = 0;
    let calls = 0;
    while (index < plan.attempts.length) {
      const attempt = plan.attempts[index];
      calls += 1;
      let response;
      try {
        response = await (0, import_obsidian11.requestUrl)({
          url,
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": this.settings.apiKey,
            "anthropic-version": "2023-06-01"
          },
          body: build(attempt),
          throw: false
        });
      } catch (error) {
        throw new Error(describeNetworkError(error, url));
      }
      if (response.status < 400)
        return parseAnthropic(response.json, calls);
      lastStatus = response.status;
      lastBody = (_c = response.text) != null ? _c : "";
      const reason = classifyRetry(response.status, lastBody);
      if (!reason)
        break;
      index = advanceAttempt(index, reason, plan.capStart);
    }
    if (lastStatus === 0)
      throw new Error("\u8BF7\u6C42\u6CA1\u6709\u8FD4\u56DE\u7ED3\u679C");
    throw new Error(describeHttpError(lastStatus, lastBody));
  }
};
function parseAnthropic(json, attempts) {
  var _a, _b, _c, _d, _e;
  const data = json;
  const parts = (_a = data == null ? void 0 : data.content) != null ? _a : [];
  const text = parts.filter((part) => part.type === "text").map((part) => {
    var _a2;
    return (_a2 = part.text) != null ? _a2 : "";
  }).join("").trim();
  const usage = {
    inputTokens: (_b = data == null ? void 0 : data.usage) == null ? void 0 : _b.input_tokens,
    outputTokens: (_c = data == null ? void 0 : data.usage) == null ? void 0 : _c.output_tokens,
    cachedTokens: (_d = data == null ? void 0 : data.usage) == null ? void 0 : _d.cache_read_input_tokens,
    cacheWriteTokens: (_e = data == null ? void 0 : data.usage) == null ? void 0 : _e.cache_creation_input_tokens
  };
  if (!text) {
    const usedThinking = parts.some((part) => part.type === "thinking");
    if (usedThinking || isTruncatedStop(data == null ? void 0 : data.stop_reason))
      throw new Error(THINKING_ATE_BUDGET);
    throw new Error("\u6A21\u578B\u6CA1\u6709\u8FD4\u56DE\u5185\u5BB9");
  }
  return {
    text,
    truncated: isTruncatedStop(data == null ? void 0 : data.stop_reason),
    stopReason: data == null ? void 0 : data.stop_reason,
    usage,
    attempts
  };
}
function createProvider(profile) {
  if (!profile || !profile.baseUrl.trim() || !profile.model.trim()) {
    return new NotConfiguredProvider();
  }
  if (profile.protocol === "anthropic")
    return new AnthropicProvider(profile);
  return new OpenAICompatibleProvider(profile);
}
function estimateTokens(text) {
  var _a;
  if (!text)
    return 0;
  const cjk = ((_a = text.match(/[\u3400-\u9fff\u3000-\u303f\uff00-\uffef]/g)) != null ? _a : []).length;
  const other = text.length - cjk;
  return Math.ceil((cjk * 0.58 + other * 0.3) * 1.05);
}
function floorFor(node2, policy) {
  var _a;
  const smallest = (_a = policy.ladder[policy.ladder.length - 1]) != null ? _a : 200;
  return node2.kind === "note" || node2.kind === "file" ? policy.noteFloorChars : smallest;
}
function capFor(node2, policy) {
  return node2.kind === "note" || node2.kind === "file" ? policy.noteCapChars : Number.MAX_SAFE_INTEGER;
}
function allocate(sizes, floors, caps, charBudget) {
  const allowed = sizes.map((size, i) => Math.min(size, Math.min(floors[i], caps[i])));
  const omitted = [];
  let used = allowed.reduce((sum, value) => sum + value, 0);
  if (used > charBudget) {
    let left2 = charBudget;
    for (let i = 0; i < allowed.length; i += 1) {
      const take = Math.min(Math.min(sizes[i], caps[i]), left2);
      allowed[i] = take;
      left2 -= take;
      if (take <= 0)
        omitted.push(i);
    }
    return { allowed, omitted };
  }
  let left = charBudget - used;
  for (let round = 0; round < 3 && left > 0; round += 1) {
    const weights = sizes.map((size, i) => Math.max(0, Math.min(size, caps[i]) - allowed[i]));
    const totalWeight = weights.reduce((sum, value) => sum + value, 0);
    if (totalWeight <= 0)
      break;
    let distributed = 0;
    for (let i = 0; i < allowed.length; i += 1) {
      if (weights[i] <= 0)
        continue;
      const share = Math.floor(left * weights[i] / totalWeight);
      const take = Math.min(share, weights[i]);
      if (take <= 0)
        continue;
      allowed[i] += take;
      distributed += take;
    }
    if (distributed <= 0)
      break;
    left -= distributed;
  }
  return { allowed, omitted };
}
function cleanBody(text, limit) {
  const flat = (text != null ? text : "").replace(/\r\n/g, "\n").trim();
  if (flat.length <= limit)
    return { text: flat, truncated: false };
  const suffix = `\u2026\uFF08\u539F\u6587 ${flat.length} \u5B57\uFF0C\u5DF2\u622A\u65AD\uFF09`;
  const keep = Math.max(0, limit - suffix.length);
  return { text: flat.slice(0, keep) + suffix, truncated: true };
}
function buildBoardContext(input, budgetTokens, policy) {
  const contentNodes = input.nodes.filter((node2) => node2.kind !== "group");
  const tagOf = /* @__PURE__ */ new Map();
  contentNodes.forEach((node2, i) => tagOf.set(node2.id, `N${i + 1}`));
  const groupLines = [];
  for (const group of input.groups) {
    const tags = group.memberIds.map((id) => tagOf.get(id)).filter((tag) => Boolean(tag));
    if (tags.length > 0) {
      groupLines.push(`\u3010\u5206\u7EC4\u3011\u300C${group.label}\u300D\u5305\u542B ${tags.join("\u3001")}`);
    } else if (group.memberIds.length > 0) {
      groupLines.push(`\u3010\u5206\u7EC4\u3011\u300C${group.label}\u300D\u91CC\u6709 ${group.memberIds.length} \u4E2A\u8282\u70B9\uFF0C\u672C\u6B21\u672A\u53D1\u9001`);
    }
  }
  const edgeLines = input.edges.filter((edge) => tagOf.has(edge.from) && tagOf.has(edge.to)).map((edge) => {
    const label = edge.label ? `\uFF08${edge.label}\uFF09` : "";
    const relation = edge.relation ? ` -[${edge.relation}]-> ` : " \u2192 ";
    return `${tagOf.get(edge.from)}${relation}${tagOf.get(edge.to)}${label}`;
  });
  const overheadChars = groupLines.join("\n").length + edgeLines.join("\n").length + 120;
  const bodies = contentNodes.map((node2) => {
    var _a;
    return node2.readable ? (_a = node2.text) != null ? _a : "" : "";
  });
  const totalChars = bodies.reduce((sum, body) => sum + body.length, 0);
  const ratio = totalChars > 200 ? estimateTokens(bodies.join("")) / totalChars : 0.58;
  const charBudget = Math.max(0, Math.floor((budgetTokens - overheadChars * ratio) / Math.max(0.2, ratio)));
  const sizes = bodies.map((body) => body.length);
  const floors = contentNodes.map((node2) => floorFor(node2, policy));
  const caps = contentNodes.map((node2) => capFor(node2, policy));
  const compose = (budgetChars2) => {
    const { allowed, omitted } = allocate(sizes, floors, caps, budgetChars2);
    const cells = [];
    const nodes = [];
    contentNodes.forEach((node2, i) => {
      var _a, _b, _c, _d, _e;
      const tag = (_a = tagOf.get(node2.id)) != null ? _a : `N${i + 1}`;
      const body = bodies[i];
      if (omitted.includes(i)) {
        nodes.push({
          id: node2.id,
          tag,
          label: node2.label,
          kind: node2.kind,
          charsSent: 0,
          charsTotal: body.length,
          truncated: false,
          readable: node2.readable,
          note: "\u9884\u7B97\u4E0D\u8DB3\uFF0C\u672A\u53D1\u9001"
        });
        return;
      }
      const { text: text2, truncated } = node2.readable ? cleanBody(body, allowed[i]) : { text: "", truncated: false };
      const bits = [kindLabel(node2.kind)];
      if ((_b = node2.meta) == null ? void 0 : _b.date) {
        bits.push(node2.meta.date + (node2.meta.time ? ` ${node2.meta.time}` : ""));
      }
      if ((_d = (_c = node2.meta) == null ? void 0 : _c.tags) == null ? void 0 : _d.length) {
        bits.push(node2.meta.tags.map((tagText) => `#${tagText}`).join(" "));
      }
      if (node2.color)
        bits.push(`\u989C\u8272:${node2.color}`);
      if (node2.path)
        bits.push(`\u6765\u6E90:${node2.path}`);
      let content = text2 || "\uFF08\u7A7A\uFF09";
      if (!node2.readable) {
        content = `\uFF08${(_e = node2.mediaKind) != null ? _e : "\u6587\u4EF6"}\uFF0C\u672C\u6B21\u53EA\u53D1\u9001\u4E86\u6587\u4EF6\u540D\uFF0C\u6B63\u6587\u672A\u89E3\u6790\uFF09`;
      } else if (node2.kind === "note" || node2.kind === "file") {
        if (!body.trim())
          content = "\uFF08\u7B14\u8BB0\u5185\u5BB9\u4E3A\u7A7A\u6216\u672A\u8BFB\u53D6\u5230\uFF09";
      }
      cells.push(`\u3010${tag}\u3011${bits.join(" \xB7 ")}
${content}`);
      nodes.push({
        id: node2.id,
        tag,
        label: node2.label,
        kind: node2.kind,
        charsSent: text2.length,
        charsTotal: body.length,
        truncated,
        readable: node2.readable,
        note: truncated ? "\u5DF2\u622A\u65AD" : void 0
      });
    });
    const sentCount = nodes.filter((node2) => node2.charsSent > 0 || !node2.readable).length;
    const droppedCount = nodes.length - sentCount;
    const truncatedAny = nodes.some((node2) => node2.truncated);
    const sections = [];
    if (groupLines.length > 0)
      sections.push(groupLines.join("\n"));
    sections.push(...cells);
    if (edgeLines.length > 0)
      sections.push(`\u3010\u5173\u7CFB\u3011
${edgeLines.join("\n")}`);
    if (droppedCount > 0) {
      sections.push(
        `\u3010\u8BF4\u660E\u3011\u672C\u6B21\u53EA\u53D1\u9001\u4E86 ${sentCount} \u4E2A\u8282\u70B9\uFF0C\u8FD8\u6709 ${droppedCount} \u4E2A\u56E0\u4E3A\u4E0A\u4E0B\u6587\u9884\u7B97\u4E0D\u8DB3\u6CA1\u6709\u53D1\u9001\u3002\u56DE\u7B54\u65F6\u5982\u9700\u5F15\u7528\u672A\u53D1\u9001\u7684\u8282\u70B9\uFF0C\u8BF7\u5148\u8BF4\u660E\u8FD9\u4E00\u70B9\u3002`
      );
    }
    const text = sections.join("\n\n");
    const notes = [];
    if (droppedCount > 0)
      notes.push(`\u9884\u7B97\u4E0D\u8DB3\uFF0C${droppedCount} \u4E2A\u8282\u70B9\u672A\u53D1\u9001`);
    if (truncatedAny) {
      const count2 = nodes.filter((node2) => node2.truncated).length;
      notes.push(`${count2} \u4E2A\u8282\u70B9\u5185\u5BB9\u88AB\u622A\u65AD`);
    }
    const unreadable = nodes.filter((node2) => !node2.readable).length;
    if (unreadable > 0)
      notes.push(`${unreadable} \u4E2A\u8282\u70B9\u53EA\u53D1\u9001\u4E86\u6587\u4EF6\u540D`);
    return {
      text,
      manifest: {
        nodes,
        omitted: nodes.filter((node2) => node2.note === "\u9884\u7B97\u4E0D\u8DB3\uFF0C\u672A\u53D1\u9001").map((node2) => ({ id: node2.id, label: node2.label, charsTotal: node2.charsTotal })),
        usedTokens: estimateTokens(text),
        budgetTokens,
        charBudget: budgetChars2,
        ratio,
        stage: droppedCount > 0 ? "partial" : truncatedAny ? "trimmed" : "full",
        notes
      }
    };
  };
  let budgetChars = charBudget;
  let result = compose(budgetChars);
  for (let i = 0; i < 2 && result.manifest.usedTokens > budgetTokens && budgetChars > 0; i += 1) {
    budgetChars = Math.max(0, Math.floor(budgetChars * budgetTokens / result.manifest.usedTokens) - 1);
    result = compose(budgetChars);
  }
  return result;
}
function kindLabel(kind) {
  if (kind === "card")
    return "\u5361\u7247";
  if (kind === "note")
    return "\u7B14\u8BB0";
  if (kind === "text")
    return "\u6587\u672C\u8282\u70B9";
  return "\u6587\u4EF6";
}
var import_obsidian12 = require("obsidian");
var MEDIA_EXT = /* @__PURE__ */ new Set([
  "png",
  "jpg",
  "jpeg",
  "gif",
  "webp",
  "svg",
  "bmp",
  "avif",
  "mp4",
  "webm",
  "mov",
  "mkv",
  "mp3",
  "wav",
  "ogg",
  "m4a",
  "flac",
  "pdf"
]);
var MAX_RESULTS = 40;
async function searchInsertItems(app, cardFolderSetting, query, filter) {
  var _a, _b;
  const q = query.trim().toLowerCase();
  if (!q && !filter) {
    return [
      { kind: "text", title: "\u65B0\u5EFA\u6587\u672C\u8282\u70B9", sub: "\u5728\u767D\u677F\u4E0A\u76F4\u63A5\u5199" },
      { kind: "note", title: "\u65B0\u5EFA\u7A7A\u767D\u7B14\u8BB0", sub: "\u751F\u6210\u4E00\u4E2A md \u6587\u4EF6" }
    ];
  }
  const out = [];
  if (filter === "media") {
    for (const file of app.vault.getFiles()) {
      if (!(file instanceof import_obsidian12.TFile))
        continue;
      if (!MEDIA_EXT.has(file.extension.toLowerCase()))
        continue;
      if (q && !file.path.toLowerCase().includes(q))
        continue;
      out.push({
        kind: "media",
        // Full vault-relative path, matching Obsidian's own file picker.
        title: file.path,
        sub: "",
        file: file.path
      });
      if (out.length >= MAX_RESULTS)
        break;
    }
    return out;
  }
  const cardFolder = await resolveCardFolder(app, cardFolderSetting);
  const markdownFiles = app.vault.getMarkdownFiles();
  const isCardFile = (path) => !cardFolder || path.startsWith(`${cardFolder}/`);
  if (filter !== "note") {
    for (const file of markdownFiles.filter((item) => isCardFile(item.path))) {
      const refs = await listCardsInFile(app, file.path);
      for (const ref of refs) {
        const meta = await readCard(app, ref);
        if (meta.stale)
          continue;
        const text = meta.editable;
        if (!text.toLowerCase().includes(q))
          continue;
        const preview = text.replace(/\s+/g, " ").slice(0, 60);
        const tags = meta.tags.length > 0 ? ` \xB7 #${meta.tags[0]}` : "";
        out.push({
          kind: "card",
          title: preview,
          sub: `\u5361\u7247 \xB7 ${(_a = meta.date) != null ? _a : ""} ${(_b = meta.time) != null ? _b : ""}${tags}`,
          file: ref.file,
          blockId: ref.blockId
        });
        if (out.length >= MAX_RESULTS)
          return out;
      }
    }
  }
  if (filter !== "card") {
    for (const file of markdownFiles) {
      if (isCardFile(file.path))
        continue;
      if (!file.basename.toLowerCase().includes(q))
        continue;
      out.push({ kind: "note", title: file.basename, sub: "\u7B14\u8BB0", file: file.path });
      if (out.length >= MAX_RESULTS)
        break;
    }
  }
  return out;
}
var LABEL_T_MIN = 0.04;
var LABEL_T_MAX = 0.96;
function curvePath(curve) {
  const { p1, c1, c2, p2 } = curve;
  return `M ${p1.x} ${p1.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p2.x} ${p2.y}`;
}
function curvePoint(curve, t) {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return {
    x: a * curve.p1.x + b * curve.c1.x + c * curve.c2.x + d * curve.p2.x,
    y: a * curve.p1.y + b * curve.c1.y + c * curve.c2.y + d * curve.p2.y
  };
}
function nearestCurveT(curve, target) {
  const steps = 64;
  let best = 0.5;
  let bestDist = Infinity;
  const consider = (t) => {
    const point = curvePoint(curve, t);
    const dist = (point.x - target.x) ** 2 + (point.y - target.y) ** 2;
    if (dist < bestDist) {
      bestDist = dist;
      best = t;
    }
  };
  for (let i = 0; i <= steps; i++)
    consider(i / steps);
  let span = 1 / steps * 2;
  for (let round = 0; round < 10; round++) {
    consider(Math.max(0, best - span));
    consider(Math.min(1, best + span));
    span /= 2;
  }
  return best;
}
function clampLabelT(t) {
  if (!Number.isFinite(t))
    return 0.5;
  return Math.min(LABEL_T_MAX, Math.max(LABEL_T_MIN, t));
}
function doctorNodeName(node2) {
  var _a, _b;
  if (node2.type === "group")
    return ((_a = node2.label) == null ? void 0 : _a.trim()) || "\u672A\u547D\u540D\u5206\u7EC4";
  if (node2.type === "text") {
    const first = (_b = node2.text.split("\n").find((line) => line.trim())) != null ? _b : "";
    return first.trim().slice(0, 20) || "\u7A7A\u767D\u6587\u672C";
  }
  return node2.file.split("/").pop() || node2.file;
}
function pairKey(a, b) {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}
function normalise(text) {
  return text.toLowerCase().replace(/\s+/g, "").replace(/[，。！？、；：,.!?;:'"“”‘’()（）[\]{}<>《》\-—_]/g, "");
}
var LEVEL_ORDER = { error: 0, warning: 1, hint: 2 };
var KIND_ORDER = [
  "stale-ref",
  "dangling-edge",
  "duplicate-ref",
  "duplicate-text",
  "unlabeled-edge",
  "isolated-node",
  "overlap",
  "far-away",
  "empty-node",
  "empty-group"
];
function scanBoard(input) {
  var _a, _b;
  const issues = [];
  const byId = new Map(input.nodes.map((node2) => [node2.id, node2]));
  const present = (id) => byId.has(id);
  const name = (id) => {
    const node2 = byId.get(id);
    return node2 ? doctorNodeName(node2) : "\u5DF2\u5220\u9664\u7684\u8282\u70B9";
  };
  for (const node2 of input.nodes) {
    if (node2.type !== "card" || !input.staleIds.has(node2.id))
      continue;
    issues.push({
      key: `stale:${node2.id}`,
      level: "error",
      kind: "stale-ref",
      title: "\u5F15\u7528\u5931\u6548",
      detail: `${doctorNodeName(node2)} \u7684\u5757\u5F15\u7528\u5728\u6E90\u7B14\u8BB0\u91CC\u627E\u4E0D\u5230\uFF0C\u5361\u7247\u6B63\u6587\u4E3A\u7A7A`,
      nodeIds: [node2.id],
      removableNodeId: node2.id
    });
  }
  const danglingNodeIds = /* @__PURE__ */ new Set();
  for (const edge of input.edges) {
    if (present(edge.from) && present(edge.to))
      continue;
    danglingNodeIds.add(edge.from);
    danglingNodeIds.add(edge.to);
    issues.push({
      key: `dangling:${edge.id}`,
      level: "error",
      kind: "dangling-edge",
      title: "\u8FDE\u7EBF\u7AEF\u70B9\u4E22\u5931",
      detail: `${name(edge.from)} \u2192 ${name(edge.to)} \u4E2D\u6709\u4E00\u7AEF\u5DF2\u4E0D\u5728\u767D\u677F\u4E0A`,
      nodeIds: [],
      edgeId: edge.id
    });
  }
  const byRef = /* @__PURE__ */ new Map();
  for (const node2 of input.nodes) {
    if (node2.type !== "card")
      continue;
    const ref = `${node2.file}#^${node2.blockId}`;
    const list = (_a = byRef.get(ref)) != null ? _a : [];
    list.push(node2);
    byRef.set(ref, list);
  }
  const duplicatePairs = /* @__PURE__ */ new Set();
  for (const [ref, list] of byRef) {
    if (list.length < 2)
      continue;
    for (let i = 1; i < list.length; i++) {
      const first = list[0];
      const duplicate = list[i];
      duplicatePairs.add(pairKey(first.id, duplicate.id));
      issues.push({
        key: `dupref:${duplicate.id}`,
        level: "warning",
        kind: "duplicate-ref",
        title: "\u91CD\u590D\u5361\u7247",
        detail: `${ref.split("/").pop()} \u5728\u767D\u677F\u4E0A\u51FA\u73B0\u4E86 ${list.length} \u6B21`,
        nodeIds: [first.id, duplicate.id],
        removableNodeId: duplicate.id
      });
    }
  }
  const texts = input.nodes.filter((node2) => node2.type !== "group" && !input.staleIds.has(node2.id)).slice(0, 300).map((node2) => ({ node: node2, text: normalise(input.textOf(node2)) })).filter((item) => item.text.length >= 24);
  for (let i = 0; i < texts.length; i++) {
    for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i];
      const b = texts[j];
      if (duplicatePairs.has(pairKey(a.node.id, b.node.id)))
        continue;
      const longer = a.text.length >= b.text.length ? a.text : b.text;
      const shorter = a.text.length >= b.text.length ? b.text : a.text;
      const similar = a.text === b.text || shorter.length >= longer.length * 0.8 && longer.includes(shorter);
      if (!similar)
        continue;
      issues.push({
        key: `duptext:${a.node.id}:${b.node.id}`,
        level: "warning",
        kind: "duplicate-text",
        title: "\u6B63\u6587\u9AD8\u5EA6\u76F8\u4F3C",
        detail: `\u300C${doctorNodeName(a.node)}\u300D\u4E0E\u300C${doctorNodeName(b.node)}\u300D\u7684\u6B63\u6587\u51E0\u4E4E\u4E00\u6837\uFF0C\u8BF7\u4EBA\u5DE5\u786E\u8BA4`,
        nodeIds: [a.node.id, b.node.id]
      });
    }
  }
  for (const edge of input.edges) {
    if (!present(edge.from) || !present(edge.to))
      continue;
    if (((_b = edge.label) == null ? void 0 : _b.trim()) || edge.relation)
      continue;
    issues.push({
      key: `unlabeled:${edge.id}`,
      level: "warning",
      kind: "unlabeled-edge",
      title: "\u8FDE\u7EBF\u6CA1\u6709\u8BED\u4E49",
      detail: `${name(edge.from)} \u2192 ${name(edge.to)} \u53EA\u6709\u65B9\u5411\uFF0C\u5EFA\u8BAE\u52A0\u6807\u7B7E\u6216\u5173\u7CFB`,
      nodeIds: [],
      edgeId: edge.id
    });
  }
  const connected = /* @__PURE__ */ new Set();
  for (const edge of input.edges) {
    if (!present(edge.from) || !present(edge.to))
      continue;
    connected.add(edge.from);
    connected.add(edge.to);
  }
  for (const node2 of input.nodes) {
    if (node2.type === "group")
      continue;
    if (connected.has(node2.id) || danglingNodeIds.has(node2.id))
      continue;
    issues.push({
      key: `isolated:${node2.id}`,
      level: "hint",
      kind: "isolated-node",
      title: "\u5B64\u7ACB\u8282\u70B9",
      detail: `\u300C${doctorNodeName(node2)}\u300D\u6CA1\u6709\u4EFB\u4F55\u8FDE\u7EBF\uFF0C\u786E\u8BA4\u662F\u4E0D\u662F\u6F0F\u753B\u4E86\u5173\u7CFB`,
      nodeIds: [node2.id]
    });
  }
  const boxes = input.nodes.filter((node2) => node2.type !== "group").slice(0, 400).map((node2) => ({
    node: node2,
    x: node2.x,
    y: node2.y,
    w: node2.width,
    h: Math.max(1, input.heightOf(node2))
  }));
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      const ix = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const iy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ix <= 0 || iy <= 0)
        continue;
      if (ix * iy < Math.min(a.w * a.h, b.w * b.h) * 0.4)
        continue;
      issues.push({
        key: `overlap:${a.node.id}:${b.node.id}`,
        level: "hint",
        kind: "overlap",
        title: "\u8282\u70B9\u91CD\u53E0",
        detail: `\u300C${doctorNodeName(a.node)}\u300D\u4E0E\u300C${doctorNodeName(b.node)}\u300D\u5927\u9762\u79EF\u91CD\u53E0`,
        nodeIds: [a.node.id, b.node.id]
      });
    }
  }
  if (input.nodes.length >= 4) {
    const others = input.nodes.filter((node2) => node2.type !== "group");
    for (const node2 of others) {
      if (others.length < 4)
        break;
      const rest = others.filter((other) => other.id !== node2.id);
      if (rest.length === 0)
        continue;
      const minX = Math.min(...rest.map((item) => item.x));
      const maxX = Math.max(...rest.map((item) => item.x + item.width));
      const minY = Math.min(...rest.map((item) => item.y));
      const maxY = Math.max(
        ...rest.map((item) => item.y + Math.max(1, input.heightOf(item)))
      );
      const gapX = Math.max(0, minX - (node2.x + node2.width), node2.x - maxX);
      const gapY = Math.max(
        0,
        minY - (node2.y + input.heightOf(node2)),
        node2.y - maxY
      );
      if (Math.hypot(gapX, gapY) < 1200)
        continue;
      issues.push({
        key: `far:${node2.id}`,
        level: "hint",
        kind: "far-away",
        title: "\u8FDC\u79BB\u5185\u5BB9\u533A",
        detail: `\u300C${doctorNodeName(node2)}\u300D\u79BB\u5176\u4ED6\u8282\u70B9\u5F88\u8FDC\uFF0C\u4ECD\u5728 AI \u4E0A\u4E0B\u6587\u91CC\u5360\u989D\u5EA6`,
        nodeIds: [node2.id]
      });
    }
  }
  for (const node2 of input.nodes) {
    if (node2.type === "text" && !node2.text.trim()) {
      issues.push({
        key: `empty:${node2.id}`,
        level: "hint",
        kind: "empty-node",
        title: "\u7A7A\u767D\u6587\u672C\u8282\u70B9",
        detail: "\u8FD9\u4E2A\u6587\u672C\u8282\u70B9\u6CA1\u6709\u5185\u5BB9\uFF0CAI \u4F1A\u8BFB\u5230\u5360\u4F4D\u7B26",
        nodeIds: [node2.id]
      });
    }
    if (node2.type === "group" && input.memberIdsOf(node2).length === 0) {
      issues.push({
        key: `emptygroup:${node2.id}`,
        level: "hint",
        kind: "empty-group",
        title: "\u7A7A\u5206\u7EC4",
        detail: `\u5206\u7EC4\u300C${doctorNodeName(node2)}\u300D\u91CC\u6CA1\u6709\u8282\u70B9`,
        nodeIds: [node2.id]
      });
    }
  }
  return issues.sort((a, b) => {
    const byLevel = LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level];
    if (byLevel !== 0)
      return byLevel;
    const byKind = KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind);
    return byKind !== 0 ? byKind : a.key.localeCompare(b.key);
  });
}
var import_obsidian13 = require("obsidian");
var GROUPS = [
  { level: "error", label: "\u9519\u8BEF", note: "\u5F15\u7528\u6216\u7ED3\u6784\u5DF2\u7ECF\u4E0D\u5BF9" },
  { level: "warning", label: "\u63D0\u9192", note: "\u6570\u636E\u6CA1\u574F\uFF0C\u4F46\u4F1A\u5F71\u54CD AI \u7406\u89E3" },
  { level: "hint", label: "\u5EFA\u8BAE", note: "\u6309\u9700\u5904\u7406\uFF0C\u901A\u5E38\u53EF\u4EE5\u5FFD\u7565" }
];
var BoardDoctorModal = class extends import_obsidian13.Modal {
  constructor(app, issues, actions) {
    super(app);
    this.issues = issues;
    this.actions = actions;
    this.dragStart = null;
    this.dragOffset = { ...actions.offset() };
  }
  onOpen() {
    this.modalEl.addClass("noval-doctor-modal");
    this.contentEl.addClass("noval-doctor-content");
    this.titleEl.setText("\u767D\u677F\u4F53\u68C0");
    this.installDrag();
    this.applyOffset();
    this.render();
  }
  applyOffset() {
    this.modalEl.style.transform = `translate(${this.dragOffset.x}px, ${this.dragOffset.y}px)`;
  }
  installDrag() {
    const title = this.titleEl;
    title.addClass("noval-doctor-drag");
    title.setAttribute("title", "\u6309\u4F4F\u8FD9\u91CC\u53EF\u4EE5\u62D6\u52A8\u7A97\u53E3\uFF0C\u8BA9\u51FA\u767D\u677F");
    title.addEventListener("pointerdown", (evt) => {
      if (evt.button !== 0)
        return;
      evt.preventDefault();
      this.dragStart = {
        x: evt.clientX,
        y: evt.clientY,
        ox: this.dragOffset.x,
        oy: this.dragOffset.y
      };
      title.setPointerCapture(evt.pointerId);
    });
    title.addEventListener("pointermove", (evt) => {
      if (!this.dragStart)
        return;
      this.dragOffset = {
        x: this.dragStart.ox + evt.clientX - this.dragStart.x,
        y: this.dragStart.oy + evt.clientY - this.dragStart.y
      };
      this.applyOffset();
    });
    const finish = (evt) => {
      if (!this.dragStart)
        return;
      this.dragStart = null;
      if (title.hasPointerCapture(evt.pointerId)) {
        title.releasePointerCapture(evt.pointerId);
      }
      this.actions.moved({ ...this.dragOffset });
    };
    title.addEventListener("pointerup", finish);
    title.addEventListener("pointercancel", finish);
  }
  render() {
    const host = this.contentEl;
    host.empty();
    host.createEl("p", {
      cls: "noval-doctor-summary",
      text: this.issues.length === 0 ? "\u672C\u6B21\u6CA1\u6709\u53D1\u73B0\u95EE\u9898\u3002\u62D6\u52A8\u6807\u9898\u680F\u53EF\u4EE5\u8BA9\u51FA\u767D\u677F\u3002" : `\u53D1\u73B0 ${this.issues.length} \u9879\u3002\u53EA\u662F\u62A5\u544A\uFF0C\u4E0D\u4F1A\u81EA\u52A8\u4FEE\u6539\u767D\u677F\uFF1B\u62D6\u52A8\u6807\u9898\u680F\u53EF\u4EE5\u8BA9\u51FA\u767D\u677F\u3002`
    });
    const scroll = host.createDiv({ cls: "noval-doctor-scroll" });
    if (this.issues.length === 0) {
      scroll.createDiv({ cls: "noval-doctor-empty", text: "\u6CA1\u6709\u95EE\u9898\uFF0C\u53EF\u4EE5\u76F4\u63A5\u5173\u95ED\u3002" });
    }
    for (const group of GROUPS) {
      const rows = this.issues.filter((issue) => issue.level === group.level);
      if (rows.length === 0)
        continue;
      const section = scroll.createDiv({ cls: "noval-doctor-group" });
      const head = section.createDiv({ cls: "noval-doctor-group-head" });
      head.createSpan({ text: group.label });
      head.createSpan({ cls: "noval-doctor-group-note", text: group.note });
      head.createSpan({ cls: "noval-doctor-count", text: `${rows.length}` });
      for (const issue of rows) {
        const row = section.createDiv({ cls: "noval-doctor-row" });
        row.createDiv({ cls: `noval-doctor-dot is-${issue.level}` });
        const body = row.createDiv({ cls: "noval-doctor-body" });
        body.createDiv({ cls: "noval-doctor-title", text: issue.title });
        body.createDiv({ cls: "noval-doctor-detail", text: issue.detail });
        const actions = row.createDiv({ cls: "noval-doctor-actions" });
        if (issue.nodeIds.length > 0 || issue.edgeId) {
          const locate = actions.createEl("button", {
            cls: "noval-doctor-btn",
            text: "\u5B9A\u4F4D"
          });
          locate.addEventListener("click", () => this.actions.locate(issue));
        }
        if (issue.removableNodeId) {
          const nodeId = issue.removableNodeId;
          const remove = actions.createEl("button", {
            cls: "noval-doctor-btn is-danger",
            text: "\u79FB\u9664\u8282\u70B9"
          });
          remove.addEventListener("click", () => this.actions.removeNode(nodeId));
        }
        if (issue.kind === "dangling-edge" && issue.edgeId) {
          const edgeId = issue.edgeId;
          const remove = actions.createEl("button", {
            cls: "noval-doctor-btn is-danger",
            text: "\u5220\u9664\u8FDE\u7EBF"
          });
          remove.addEventListener("click", () => this.actions.removeEdge(edgeId));
        }
        if (issue.kind === "unlabeled-edge" && issue.edgeId) {
          const edgeId = issue.edgeId;
          const label = actions.createEl("button", {
            cls: "noval-doctor-btn",
            text: "\u6DFB\u52A0\u6807\u7B7E"
          });
          label.addEventListener("click", () => this.actions.addLabel(edgeId));
        }
      }
    }
    const footer = host.createDiv({ cls: "noval-doctor-footer" });
    footer.createSpan({
      cls: "noval-doctor-foot",
      text: "\u6240\u6709\u4FEE\u590D\u90FD\u9700\u8981\u9010\u6761\u786E\u8BA4\uFF0C\u53EF Ctrl+Z \u64A4\u9500\u3002"
    });
    const rescan = footer.createEl("button", { cls: "noval-doctor-btn", text: "\u91CD\u65B0\u626B\u63CF" });
    rescan.addEventListener("click", () => this.actions.rescan());
  }
  onClose() {
    this.contentEl.empty();
  }
};
var import_obsidian14 = require("obsidian");
var BOARD_SHORTCUTS = [
  {
    title: "\u89C6\u56FE",
    items: [
      { label: "\u79FB\u52A8\u767D\u677F", keys: ["\u7A7A\u683C + \u62D6\u62FD", "\u4E2D\u952E\u62D6\u62FD"] },
      { label: "\u6C34\u5E73\u79FB\u52A8\u767D\u677F", keys: ["Shift + \u6EDA\u8F6E"] },
      { label: "\u7F29\u653E", keys: ["\u6EDA\u8F6E"] }
    ]
  },
  {
    title: "\u9009\u62E9",
    items: [
      { label: "\u52A0\u9009 / \u53D6\u6D88\u9009\u4E2D", keys: ["Shift + \u70B9\u51FB", "Ctrl / Cmd + \u70B9\u51FB"] },
      { label: "\u6846\u9009\u5E76\u52A0\u9009", keys: ["Shift + \u62D6\u62FD", "Ctrl / Cmd + \u62D6\u62FD"] }
    ]
  },
  {
    title: "\u7F16\u8F91",
    items: [
      { label: "\u5220\u9664\u8282\u70B9\u6216\u8FDE\u7EBF", keys: ["Delete", "Backspace"] },
      { label: "\u64A4\u9500", keys: ["Ctrl / Cmd + Z"] },
      { label: "\u91CD\u505A", keys: ["Ctrl / Cmd + Y", "Ctrl / Cmd + Shift + Z"] },
      { label: "\u590D\u5236\u9009\u4E2D\u8282\u70B9", keys: ["Ctrl / Cmd + C"] },
      { label: "\u7C98\u8D34", keys: ["Ctrl / Cmd + V"] },
      { label: "\u6682\u65F6\u5173\u95ED\u5438\u9644\u5BF9\u9F50", keys: ["\u6309\u4F4F Alt"] }
    ]
  },
  {
    title: "\u53CC\u51FB\u64CD\u4F5C",
    items: [
      { label: "\u7A7A\u767D\u5904\u65B0\u5EFA\u6587\u672C", keys: ["\u53CC\u51FB\u7A7A\u767D"] },
      { label: "\u7F16\u8F91\u5361\u7247\u6216\u6253\u5F00\u6587\u4EF6", keys: ["\u53CC\u51FB\u8282\u70B9"] },
      { label: "\u6DFB\u52A0\u8FDE\u7EBF\u6807\u7B7E", keys: ["\u53CC\u51FB\u8FDE\u7EBF"] },
      { label: "\u4FEE\u6539\u8FDE\u7EBF\u6807\u7B7E", keys: ["\u53CC\u51FB\u6807\u7B7E"] }
    ]
  }
];
var ShortcutHelpModal = class extends import_obsidian14.Modal {
  constructor(app) {
    super(app);
  }
  onOpen() {
    this.modalEl.addClass("noval-help-modal");
    this.titleEl.setText("\u767D\u677F\u5FEB\u6377\u952E");
    const host = this.contentEl;
    host.empty();
    host.addClass("noval-help-content");
    host.createEl("p", {
      cls: "noval-help-scope",
      text: "\u4EC5\u9002\u7528\u4E8E Noval-S \u767D\u677F\u5185\u7684\u64CD\u4F5C\u3002"
    });
    const scroll = host.createDiv({ cls: "noval-help-scroll" });
    for (const group of BOARD_SHORTCUTS) {
      const section = scroll.createDiv({ cls: "noval-help-group" });
      section.createDiv({ cls: "noval-help-group-title", text: group.title });
      for (const item of group.items) {
        const row = section.createDiv({ cls: "noval-help-row" });
        row.createSpan({ cls: "noval-help-label", text: item.label });
        const keys = row.createDiv({ cls: "noval-help-keys" });
        for (const key of item.keys) {
          keys.createSpan({ cls: "noval-help-key", text: key });
        }
      }
    }
    host.createDiv({
      cls: "noval-help-foot",
      text: "\u547D\u4EE4\u7C7B\u64CD\u4F5C\uFF08\u5982\u767D\u677F\u4F53\u68C0\u3001AI \u9762\u677F\uFF09\u7684\u5FEB\u6377\u952E\uFF0C\u53EF\u5728 \u8BBE\u7F6E \u2192 \u5FEB\u6377\u952E \u2192 Noval-S \u4E2D\u4FEE\u6539\u3002"
    });
  }
  onClose() {
    this.contentEl.empty();
  }
};
var DEFAULT_CARD_WIDTH = 280;
var DEFAULT_FILE_WIDTH = 360;
var EDGE_RELATIONS = [
  { id: "supports", label: "\u652F\u6301", color: "green", style: "solid", arrow: "target" },
  { id: "refutes", label: "\u53CD\u9A73", color: "red", style: "dashed", arrow: "target" },
  { id: "causes", label: "\u56E0\u679C", color: "orange", style: "solid", arrow: "target" },
  { id: "derives", label: "\u63A8\u5BFC", color: "blue", style: "solid", arrow: "target" },
  { id: "source", label: "\u6765\u6E90", color: "purple", style: "dashed", arrow: "target" },
  { id: "sequence", label: "\u987A\u5E8F", color: "teal", style: "solid", arrow: "target" }
];
var EDGE_RELATION_BY_ID = new Map(
  EDGE_RELATIONS.map((meta) => [meta.id, meta])
);
function emptyBadges() {
  return { supports: 0, refutes: 0, source: 0 };
}
function byPosition(a, b, nodeById) {
  const na = nodeById.get(a);
  const nb = nodeById.get(b);
  if (!na || !nb)
    return a.localeCompare(b);
  return na.y - nb.y || na.x - nb.x || a.localeCompare(b);
}
function orderSiblings(ids, seqOut, nodeById) {
  var _a, _b, _c, _d;
  if (ids.length <= 1)
    return ids.slice();
  const present = new Set(ids);
  const indegree = /* @__PURE__ */ new Map();
  const outgoing = /* @__PURE__ */ new Map();
  for (const id of ids)
    indegree.set(id, 0);
  for (const id of ids) {
    const targets = seqOut.get(id);
    if (!targets)
      continue;
    for (const to of targets) {
      if (!present.has(to) || to === id)
        continue;
      const bucket = (_a = outgoing.get(id)) != null ? _a : /* @__PURE__ */ new Set();
      if (bucket.has(to))
        continue;
      bucket.add(to);
      outgoing.set(id, bucket);
      indegree.set(to, ((_b = indegree.get(to)) != null ? _b : 0) + 1);
    }
  }
  const ready = ids.filter((id) => {
    var _a2;
    return ((_a2 = indegree.get(id)) != null ? _a2 : 0) === 0;
  }).sort((a, b) => byPosition(a, b, nodeById));
  const ordered = [];
  while (ready.length > 0) {
    const id = ready.shift();
    ordered.push(id);
    for (const to of (_c = outgoing.get(id)) != null ? _c : []) {
      const next = ((_d = indegree.get(to)) != null ? _d : 0) - 1;
      indegree.set(to, next);
      if (next === 0) {
        ready.push(to);
        ready.sort((a, b) => byPosition(a, b, nodeById));
      }
    }
  }
  if (ordered.length < ids.length) {
    const seen = new Set(ordered);
    const rest = ids.filter((id) => !seen.has(id));
    rest.sort((a, b) => byPosition(a, b, nodeById));
    ordered.push(...rest);
  }
  return ordered;
}
function buildOutline(nodes, edges, infoOf) {
  var _a, _b, _c, _d, _e;
  const nodeById = new Map(nodes.map((node2) => [node2.id, node2]));
  const active = /* @__PURE__ */ new Set();
  let cycle = false;
  for (const edge of edges) {
    if (!edge.relation)
      continue;
    if (edge.from === edge.to)
      continue;
    if (!nodeById.has(edge.from) || !nodeById.has(edge.to))
      continue;
    active.add(edge.from);
    active.add(edge.to);
  }
  const included = nodes.filter(
    (node2) => node2.kind !== "group" || active.has(node2.id)
  );
  const includedIds = new Set(included.map((node2) => node2.id));
  const candidates = /* @__PURE__ */ new Map();
  const badges = /* @__PURE__ */ new Map();
  const seqOut = /* @__PURE__ */ new Map();
  let hasSequence = false;
  for (const edge of edges) {
    if (!edge.relation)
      continue;
    if (!includedIds.has(edge.from) || !includedIds.has(edge.to))
      continue;
    if (edge.from === edge.to) {
      cycle = true;
      continue;
    }
    if (edge.relation === "derives" || edge.relation === "causes") {
      const parent = nodeById.get(edge.from);
      if (!parent)
        continue;
      const list = (_a = candidates.get(edge.to)) != null ? _a : [];
      list.push({
        parent: edge.from,
        relation: edge.relation,
        y: parent.y,
        x: parent.x
      });
      candidates.set(edge.to, list);
      continue;
    }
    if (edge.relation === "sequence") {
      hasSequence = true;
      const bucket = (_b = seqOut.get(edge.from)) != null ? _b : /* @__PURE__ */ new Set();
      bucket.add(edge.to);
      seqOut.set(edge.from, bucket);
      continue;
    }
    const counts = (_c = badges.get(edge.to)) != null ? _c : emptyBadges();
    counts[edge.relation] += 1;
    badges.set(edge.to, counts);
  }
  for (const list of candidates.values()) {
    list.sort((a, b) => {
      const rank = (relation) => relation === "derives" ? 0 : 1;
      return rank(a.relation) - rank(b.relation) || a.y - b.y || a.x - b.x || a.parent.localeCompare(b.parent);
    });
  }
  const parentOf = /* @__PURE__ */ new Map();
  let hasHierarchy = false;
  for (const node2 of included) {
    const list = candidates.get(node2.id);
    if (!list)
      continue;
    for (const candidate of list) {
      if (candidate.parent === node2.id) {
        cycle = true;
        continue;
      }
      let current = candidate.parent;
      let loops = false;
      let guard = 0;
      while (current && guard < 1e4) {
        guard += 1;
        if (current === node2.id) {
          loops = true;
          break;
        }
        current = (_d = parentOf.get(current)) == null ? void 0 : _d.parent;
      }
      if (loops) {
        cycle = true;
        continue;
      }
      parentOf.set(node2.id, {
        parent: candidate.parent,
        relation: candidate.relation
      });
      hasHierarchy = true;
      break;
    }
  }
  const childrenOf = /* @__PURE__ */ new Map();
  for (const node2 of included) {
    const parent = parentOf.get(node2.id);
    if (!parent)
      continue;
    const list = (_e = childrenOf.get(parent.parent)) != null ? _e : [];
    list.push(node2.id);
    childrenOf.set(parent.parent, list);
  }
  const buildItem = (id) => {
    var _a2, _b2, _c2, _d2;
    const node2 = nodeById.get(id);
    const info = node2 ? infoOf(node2) : { title: "\u672A\u547D\u540D" };
    const kids = orderSiblings((_a2 = childrenOf.get(id)) != null ? _a2 : [], seqOut, nodeById);
    return {
      id,
      kind: (_b2 = node2 == null ? void 0 : node2.kind) != null ? _b2 : "text",
      title: info.title || "\u672A\u547D\u540D",
      snippet: info.snippet,
      relation: (_c2 = parentOf.get(id)) == null ? void 0 : _c2.relation,
      badges: (_d2 = badges.get(id)) != null ? _d2 : emptyBadges(),
      children: kids.map(buildItem)
    };
  };
  const roots = included.filter((node2) => !parentOf.has(node2.id)).map((node2) => node2.id);
  return {
    roots: orderSiblings(roots, seqOut, nodeById).map(buildItem),
    nodeCount: included.length,
    hasHierarchy,
    hasSequence,
    cycle
  };
}
function emptyAnnotations() {
  return { supports: [], refutes: [], sources: [] };
}
function collectAnnotations(input) {
  var _a, _b;
  const map = /* @__PURE__ */ new Map();
  for (const edge of input.edges) {
    const relation = edge.relation;
    if (relation !== "supports" && relation !== "refutes" && relation !== "source")
      continue;
    if (edge.from === edge.to)
      continue;
    const label = (_a = edge.label) == null ? void 0 : _a.trim();
    const title = input.titleOf(edge.from);
    const text = label ? `${title}\uFF08${label}\uFF09` : title;
    const bucket = (_b = map.get(edge.to)) != null ? _b : emptyAnnotations();
    const list = relation === "supports" ? bucket.supports : relation === "refutes" ? bucket.refutes : bucket.sources;
    if (!list.includes(text))
      list.push(text);
    map.set(edge.to, bucket);
  }
  return map;
}
function annotationLines(annotations, indent) {
  if (!annotations)
    return [];
  const lines = [];
  if (annotations.supports.length > 0) {
    lines.push(`${indent}> \u652F\u6301\uFF1A${annotations.supports.join("\u3001")}`);
  }
  if (annotations.refutes.length > 0) {
    lines.push(`${indent}> \u53CD\u9A73\uFF1A${annotations.refutes.join("\u3001")}`);
  }
  if (annotations.sources.length > 0) {
    lines.push(`${indent}> \u6765\u6E90\uFF1A${annotations.sources.join("\u3001")}`);
  }
  return lines;
}
function heading(level, title) {
  return `${"#".repeat(Math.min(level, 6))} ${title}`;
}
function indentBody(body, indent) {
  return body.split(/\r?\n/).map((line) => line.trim() ? `${indent}${line}` : "");
}
function buildExportMarkdown(input, format) {
  var _a;
  const annotations = collectAnnotations(input);
  const out = [`# ${input.boardTitle}`, ""];
  const walk = (item, depth) => {
    const info = input.infoOf(item.id);
    const notes = annotations.get(item.id);
    const body = info.body.trim();
    if (format === "headings") {
      out.push("", heading(depth + 2, info.title));
      if (body)
        out.push("", body);
      const lines = annotationLines(notes, "");
      if (lines.length > 0)
        out.push("", ...lines);
    } else {
      const indent = "  ".repeat(depth);
      out.push(`${indent}- **${info.title}**`);
      if (body)
        out.push("", ...indentBody(body, `${indent}  `), "");
      const lines = annotationLines(notes, `${indent}  `);
      if (lines.length > 0)
        out.push(...lines);
    }
    for (const child of item.children)
      walk(child, depth + 1);
  };
  if (input.outline.roots.length > 0) {
    for (const root of input.outline.roots)
      walk(root, 0);
  } else {
    out.push("", "_\u767D\u677F\u4E0A\u8FD8\u6CA1\u6709\u8282\u70B9\u3002_");
  }
  const loose = input.edges.filter((edge) => !edge.relation && edge.from !== edge.to);
  if (loose.length > 0) {
    out.push("", "## \u5173\u8054", "");
    for (const edge of loose) {
      const label = (_a = edge.label) == null ? void 0 : _a.trim();
      const from = input.titleOf(edge.from);
      const to = input.titleOf(edge.to);
      out.push(`- ${from} \u2192 ${to}${label ? `\uFF1A${label}` : ""}`);
    }
  }
  return `${out.join("\n").replace(/\n{3,}/g, "\n\n").trim()}
`;
}
var import_obsidian15 = require("obsidian");
var MarkdownExportModal = class extends import_obsidian15.Modal {
  constructor(app, options) {
    super(app);
    this.options = options;
    this.format = "headings";
    this.previewEl = null;
    this.tabs = [];
    this.markdown = "";
    this.dragOffset = { x: 0, y: 0 };
    this.dragStart = null;
  }
  onOpen() {
    this.modalEl.addClass("noval-export-modal");
    this.contentEl.addClass("noval-export-content");
    this.titleEl.setText("\u5BFC\u51FA Markdown");
    this.installDrag();
    this.contentEl.createDiv({
      cls: "noval-export-sub",
      text: `\u767D\u677F\u300C${this.options.boardTitle}\u300D\xB7 ${this.options.nodeCount} \u4E2A\u8282\u70B9\u3002\u63A8\u5BFC\u4E0E\u56E0\u679C\u751F\u6210\u5C42\u7EA7\uFF0C\u652F\u6301\u3001\u53CD\u9A73\u3001\u6765\u6E90\u4FDD\u7559\u4E3A\u6CE8\u89E3\u3002`
    });
    const tabs = this.contentEl.createDiv({ cls: "noval-export-tabs" });
    const makeTab = (format, label) => {
      const button = tabs.createEl("button", { cls: "noval-export-tab", text: label });
      button.dataset.format = format;
      button.addEventListener("click", () => {
        this.format = format;
        this.refresh();
      });
      this.tabs.push(button);
    };
    makeTab("headings", "\u6807\u9898\u5C42\u7EA7");
    makeTab("list", "\u5D4C\u5957\u5217\u8868");
    this.previewEl = this.contentEl.createEl("textarea", { cls: "noval-export-preview" });
    this.previewEl.readOnly = true;
    this.previewEl.spellcheck = false;
    const footer = this.contentEl.createDiv({ cls: "noval-export-footer" });
    footer.createDiv({
      cls: "noval-export-foot",
      text: "\u4FDD\u5B58\u4F1A\u5728\u767D\u677F\u6240\u5728\u76EE\u5F55\u751F\u6210\u540C\u540D\u7B14\u8BB0\uFF0C\u91CD\u540D\u81EA\u52A8\u52A0\u5E8F\u53F7\u3002"
    });
    const actions = footer.createDiv({ cls: "noval-export-actions" });
    const copyBtn = actions.createEl("button", { cls: "noval-export-btn", text: "\u590D\u5236" });
    copyBtn.addEventListener("click", () => void this.copy());
    const saveBtn = actions.createEl("button", {
      cls: "mod-cta noval-export-btn",
      text: "\u4FDD\u5B58\u4E3A\u7B14\u8BB0"
    });
    saveBtn.addEventListener("click", () => void this.save());
    this.refresh();
  }
  applyOffset() {
    this.modalEl.style.transform = `translate(${this.dragOffset.x}px, ${this.dragOffset.y}px)`;
  }
  installDrag() {
    const title = this.titleEl;
    title.addClass("noval-export-drag");
    title.setAttribute("title", "\u6309\u4F4F\u8FD9\u91CC\u53EF\u4EE5\u62D6\u52A8\u7A97\u53E3");
    title.addEventListener("pointerdown", (evt) => {
      if (evt.button !== 0)
        return;
      evt.preventDefault();
      this.dragStart = {
        x: evt.clientX,
        y: evt.clientY,
        ox: this.dragOffset.x,
        oy: this.dragOffset.y
      };
      title.setPointerCapture(evt.pointerId);
    });
    title.addEventListener("pointermove", (evt) => {
      if (!this.dragStart)
        return;
      this.dragOffset = {
        x: this.dragStart.ox + evt.clientX - this.dragStart.x,
        y: this.dragStart.oy + evt.clientY - this.dragStart.y
      };
      this.applyOffset();
    });
    const finish = (evt) => {
      if (!this.dragStart)
        return;
      this.dragStart = null;
      if (title.hasPointerCapture(evt.pointerId)) {
        title.releasePointerCapture(evt.pointerId);
      }
    };
    title.addEventListener("pointerup", finish);
    title.addEventListener("pointercancel", finish);
  }
  refresh() {
    for (const tab of this.tabs) {
      tab.toggleClass("is-active", tab.dataset.format === this.format);
    }
    this.markdown = this.options.build(this.format);
    if (this.previewEl)
      this.previewEl.value = this.markdown;
  }
  async copy() {
    try {
      await navigator.clipboard.writeText(this.markdown);
      new import_obsidian15.Notice("\u5DF2\u590D\u5236 Markdown");
    } catch (error) {
      new import_obsidian15.Notice("\u590D\u5236\u5931\u8D25\uFF0C\u8BF7\u5728\u9884\u89C8\u6846\u4E2D\u624B\u52A8\u9009\u4E2D\u590D\u5236");
    }
  }
  async save() {
    try {
      const path = await this.options.save(this.markdown);
      new import_obsidian15.Notice(`\u5DF2\u4FDD\u5B58\u4E3A\u7B14\u8BB0\uFF1A${path}`);
      this.close();
    } catch (error) {
      console.error("[Noval-S] export note failed", error);
      new import_obsidian15.Notice("\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u767D\u677F\u6240\u5728\u76EE\u5F55\u7684\u5199\u5165\u6743\u9650");
    }
  }
  onClose() {
    this.contentEl.empty();
    this.previewEl = null;
    this.tabs = [];
  }
};
var VIEW_TYPE_NOVAL_BOARD = "noval-board";
var GRID = 24;
var MIN_GRID = 10;
var EDGE_LABEL_MAX = 40;
var EDGE_LABEL_FONT_SIZE = 17;
var EDGE_LABEL_PAD_X = 12;
var EDGE_LABEL_HEIGHT = 32;
var EDGE_LABEL_RADIUS = 10;
var MIN_SCALE = 0.05;
var MAX_SCALE = 3;
var IMAGE_EXT2 = ["png", "jpg", "jpeg", "gif", "webp", "svg", "bmp", "avif"];
var VIDEO_EXT2 = ["mp4", "webm", "mov", "mkv"];
var CONTINUE_PROMPT = "\u4F60\u4E0A\u4E00\u6761\u56DE\u7B54\u56E0\u4E3A\u957F\u5EA6\u4E0A\u9650\u88AB\u622A\u65AD\u4E86\u3002\u8BF7\u4ECE\u65AD\u6389\u7684\u5730\u65B9\u76F4\u63A5\u5F80\u4E0B\u63A5\u7740\u5199\uFF0C\u4E0D\u8981\u91CD\u590D\u5DF2\u7ECF\u5199\u8FC7\u7684\u5185\u5BB9\uFF0C\u4E0D\u8981\u5F00\u573A\u767D\uFF0C\u4E0D\u8981\u89E3\u91CA\uFF0C\u53EA\u8F93\u51FA\u7EED\u5199\u7684\u90E8\u5206\u3002";
var AI_ROLE_PROMPT = "\u4F60\u662F\u767D\u677F\u6574\u7406\u52A9\u624B\u3002\u7528\u6237\u7ED9\u4F60\u767D\u677F\u4E0A\u7684\u8282\u70B9\u5185\u5BB9\u548C\u5B83\u4EEC\u4E4B\u95F4\u7684\u5173\u7CFB\uFF0C\u8BF7\u7528\u7B80\u6D01\u7684\u4E2D\u6587\u56DE\u7B54\uFF0C\u4E0D\u8981\u590D\u8FF0\u539F\u6587\uFF0C\u76F4\u63A5\u7ED9\u5224\u65AD\u548C\u5EFA\u8BAE\u3002\u5FC5\u8981\u65F6\u7528\u5217\u8868\u3002\u5982\u679C\u4E0A\u4E0B\u6587\u91CC\u8BF4\u660E\u67D0\u4E9B\u8282\u70B9\u6CA1\u6709\u53D1\u9001\u6216\u88AB\u622A\u65AD\uFF0C\u4E0D\u8981\u5047\u88C5\u8BFB\u8FC7\u5B83\u4EEC\u3002";
function mediaLabel(ext) {
  if (IMAGE_EXT2.includes(ext))
    return "\u56FE\u7247";
  if (VIDEO_EXT2.includes(ext))
    return "\u89C6\u9891";
  if (ext === "pdf")
    return "PDF";
  if (["mp3", "wav", "m4a", "ogg", "flac", "aac"].includes(ext))
    return "\u97F3\u9891";
  return "\u6587\u4EF6";
}
var NODE_COLORS = [
  { name: "red", label: "\u7EA2", line: "#d9534f", bg: "#f8dedd" },
  { name: "orange", label: "\u6A59", line: "#e08a2e", bg: "#faecd9" },
  { name: "yellow", label: "\u9EC4", line: "#c9a227", bg: "#f8f2d8" },
  { name: "green", label: "\u7EFF", line: "#639922", bg: "#e8f1d9" },
  { name: "teal", label: "\u9752", line: "#1d9e75", bg: "#d9f0e7" },
  { name: "blue", label: "\u84DD", line: "#378add", bg: "#dfeafa" },
  { name: "purple", label: "\u7D2B", line: "#7f77dd", bg: "#e7e5f9" }
];
var _BoardView = class _BoardView2 extends import_obsidian16.TextFileView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.nodes = [];
    this.edges = [];
    this.nodeMap = /* @__PURE__ */ new Map();
    this.nodeEls = /* @__PURE__ */ new Map();
    this.selection = /* @__PURE__ */ new Set();
    this.tx = 0;
    this.ty = 0;
    this.scale = 1;
    this.drag = null;
    this.boxEl = null;
    this.boxStart = null;
    this.lastDownNodeId = null;
    this.pendingNodeClick = null;
    this.spaceDown = false;
    this.saveTimer = null;
    this.frameEl = null;
    this.edgesEl = null;
    this.minimapEl = null;
    this.minimapSvg = null;
    this.minimapDragging = false;
    this.selectedEdgeId = null;
    this.nodeText = /* @__PURE__ */ new Map();
    this.nodeMeta = /* @__PURE__ */ new Map();
    this.noteTextCache = /* @__PURE__ */ new Map();
    this.aiPanel = null;
    this.outlinePanel = null;
    this.outlineBodyEl = null;
    this.outlineMetaEl = null;
    this.outlineCollapsed = /* @__PURE__ */ new Set();
    this.outlineTimer = null;
    this.outlineSignatureCache = "";
    this.outlinePos = { left: 16, top: 58 };
    this.aiOutside = null;
    this.aiProvider = null;
    this.aiTargets = [];
    this.aiHistory = [];
    this.aiSystem = [];
    this.aiSystemKey = "";
    this.aiManifest = null;
    this.aiSnapshots = [];
    this.aiNumberMap = /* @__PURE__ */ new Map();
    this.aiBadges = /* @__PURE__ */ new Map();
    this.aiNotesLoading = false;
    this.aiAnswers = [];
    this.aiPicked = /* @__PURE__ */ new Set();
    this.aiExpanded = false;
    this.aiBusy = false;
    this.aiCancelled = false;
    this.aiPending = null;
    this.aiConversationId = null;
    this.aiRestore = null;
    this.historyPop = null;
    this.historyOutside = null;
    this.searchPanel = null;
    this.searchOutside = null;
    this.clipboard = [];
    this.clipboardEdges = [];
    this.lastPointerWorld = null;
    this.insertPanel = null;
    this.edgeBar = null;
    this.edgeLabelBtn = null;
    this.edgeRelationBtn = null;
    this.doctorModal = null;
    this.helpModal = null;
    this.doctorOffset = { x: 0, y: 0 };
    this.edgeLabelEditor = null;
    this.labelMetrics = null;
    this.labelFontCache = "";
    this.alignPop = null;
    this.alignOutside = null;
    this.colorPop = null;
    this.colorOutside = null;
    this.panelOutside = null;
    this.linkDrag = null;
    this.loaded = false;
    this.history = [];
    this.historyIndex = -1;
    this.dragMoved = false;
    this.toolbarKey = "";
    this.rawFallback = null;
    this.resizeObserver = null;
    this.lastSize = { w: 0, h: 0 };
    this.moreBtn = null;
    this.undoBtn = null;
    this.redoBtn = null;
    this.staleIds = /* @__PURE__ */ new Set();
    this.onHeaderTitleClick = (evt) => {
      const target = evt.target;
      if (!target || !target.closest(".view-header-title"))
        return;
      const file = this.file;
      if (!file)
        return;
      evt.preventDefault();
      evt.stopPropagation();
      new RenameModal(this.app, file.basename, (value) => {
        void this.renameBoard(file, value);
      }).open();
    };
    this.onMinimapDown = (evt) => {
      evt.preventDefault();
      evt.stopPropagation();
      this.minimapDragging = true;
      this.jumpToMinimapPoint(evt.clientX, evt.clientY);
      const move = (event) => {
        if (!this.minimapDragging)
          return;
        this.jumpToMinimapPoint(event.clientX, event.clientY);
      };
      const up = () => {
        this.minimapDragging = false;
        document.removeEventListener("pointermove", move);
        document.removeEventListener("pointerup", up);
      };
      document.addEventListener("pointermove", move);
      document.addEventListener("pointerup", up);
    };
    this.onKeyDown = (evt) => {
      var _a;
      const active = document.activeElement;
      const inInput = !!active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.isContentEditable);
      if (evt.code === "Space" && !inInput) {
        this.spaceDown = true;
        this.root.addClass("is-space");
      }
      if (inInput)
        return;
      if (((_a = this.app.workspace.activeLeaf) == null ? void 0 : _a.view) !== this)
        return;
      const mod = evt.ctrlKey || evt.metaKey;
      const key = evt.key.toLowerCase();
      if (mod && key === "z") {
        evt.preventDefault();
        if (evt.shiftKey)
          void this.redo();
        else
          void this.undo();
        return;
      }
      if (mod && key === "y") {
        evt.preventDefault();
        void this.redo();
        return;
      }
      if (mod && key === "c") {
        evt.preventDefault();
        this.copySelection();
        return;
      }
      if (mod && key === "v") {
        evt.preventDefault();
        void this.pasteClipboard();
        return;
      }
      if (evt.key === "Delete" || evt.key === "Backspace") {
        if (this.selectedEdgeId) {
          evt.preventDefault();
          this.deleteSelectedEdge();
          return;
        }
        if (this.selection.size > 0) {
          evt.preventDefault();
          this.deleteSelection();
        }
      }
    };
    this.onKeyUp = (evt) => {
      if (evt.code !== "Space")
        return;
      this.spaceDown = false;
      this.root.removeClass("is-space");
    };
    this.onWheel = (evt) => {
      var _a;
      const target = evt.target;
      if (target == null ? void 0 : target.closest(".noval-inline"))
        return;
      if (target == null ? void 0 : target.closest(".noval-insert-panel"))
        return;
      if (target == null ? void 0 : target.closest(".noval-ai-panel"))
        return;
      if (target == null ? void 0 : target.closest(".noval-outline-panel"))
        return;
      const hoveredBody = target == null ? void 0 : target.closest(".noval-bnode-body");
      if (hoveredBody) {
        const nodeEl = hoveredBody.closest(".noval-bnode");
        const nodeId = (_a = nodeEl == null ? void 0 : nodeEl.dataset) == null ? void 0 : _a.nodeId;
        if (nodeId && this.selection.has(nodeId))
          return;
      }
      evt.preventDefault();
      if (evt.shiftKey) {
        this.tx -= evt.deltaY + evt.deltaX;
        this.applyTransform();
        this.scheduleSave();
        return;
      }
      const rect = this.root.getBoundingClientRect();
      const mx = evt.clientX - rect.left;
      const my = evt.clientY - rect.top;
      const factor = Math.exp(-evt.deltaY * 15e-4);
      const next = Math.max(MIN_SCALE, Math.min(MAX_SCALE, this.scale * factor));
      if (next === this.scale)
        return;
      const ratio = next / this.scale;
      this.tx = mx - (mx - this.tx) * ratio;
      this.ty = my - (my - this.ty) * ratio;
      this.scale = next;
      this.applyTransform();
      this.scheduleSave();
    };
    this.onPointerDown = (evt) => {
      var _a, _b, _c, _d;
      const target = evt.target;
      if (!target)
        return;
      if (target.closest(".noval-board-toolbar"))
        return;
      if (target.closest(".noval-outline-panel"))
        return;
      const nodeEl = target.closest(".noval-bnode");
      const nodeId = (_b = (_a = nodeEl == null ? void 0 : nodeEl.dataset) == null ? void 0 : _a.nodeId) != null ? _b : null;
      this.lastDownNodeId = nodeId;
      const portEl = target.closest(".noval-port");
      if (portEl && nodeId) {
        this.startLinkDrag(evt, nodeId, (_c = portEl.dataset.port) != null ? _c : "right");
        return;
      }
      const handleEl = target.closest(".noval-resize-handle");
      if (handleEl && nodeId) {
        this.startResize(evt, nodeId, (_d = handleEl.dataset.dir) != null ? _d : "se");
        return;
      }
      if (target.closest(".noval-bnode.is-playing"))
        return;
      const bodyEl = target.closest(".noval-bnode-body");
      if (bodyEl && this.isOnScrollbar(bodyEl, evt.clientX))
        return;
      if (evt.button === 1 || evt.button === 0 && this.spaceDown) {
        evt.preventDefault();
        this.startPan(evt);
        return;
      }
      if (evt.button !== 0)
        return;
      if (nodeEl && nodeId) {
        this.pendingNodeClick = {
          id: nodeId,
          wasSelected: this.selection.has(nodeId),
          x: evt.clientX,
          y: evt.clientY
        };
        this.startNodeDrag(evt, nodeId);
        return;
      }
      const worldPoint = this.toWorld(evt.clientX, evt.clientY);
      if (this.selection.size > 0 && this.isInsideFrame(worldPoint)) {
        this.beginNodeMove(evt);
        return;
      }
      this.startBoxSelect(evt);
    };
    this.onPointerMove = (evt) => {
      this.lastPointerWorld = this.toWorld(evt.clientX, evt.clientY);
      if (this.linkDrag && this.linkDrag.pointerId === evt.pointerId) {
        this.updateLinkDrag(evt);
        return;
      }
      const drag = this.drag;
      if (!drag || drag.pointerId !== evt.pointerId)
        return;
      if (drag.type === "pan") {
        this.tx = drag.startView.tx + (evt.clientX - drag.startClient.x);
        this.ty = drag.startView.ty + (evt.clientY - drag.startClient.y);
        this.applyTransform();
        return;
      }
      if (drag.type === "box") {
        this.updateBox(evt);
        return;
      }
      if (drag.type === "resize") {
        const node2 = this.nodeMap.get(drag.nodeId);
        const el = this.nodeEls.get(drag.nodeId);
        if (!node2 || !el)
          return;
        const dx2 = (evt.clientX - drag.startX) / this.scale;
        const dy2 = (evt.clientY - drag.startY) / this.scale;
        if (Math.abs(dx2) > 1 || Math.abs(dy2) > 1)
          this.dragMoved = true;
        const dir = drag.dir;
        const MIN_W = 160;
        const MIN_H = 80;
        let x = drag.start.x;
        let y = drag.start.y;
        let width = drag.start.width;
        let height = drag.start.height;
        if (dir.includes("e"))
          width = drag.start.width + dx2;
        if (dir.includes("s"))
          height = drag.start.height + dy2;
        if (dir.includes("w")) {
          width = drag.start.width - dx2;
          x = drag.start.x + dx2;
        }
        if (dir.includes("n")) {
          height = drag.start.height - dy2;
          y = drag.start.y + dy2;
        }
        if (width < MIN_W) {
          if (dir.includes("w"))
            x -= MIN_W - width;
          width = MIN_W;
        }
        if (height < MIN_H) {
          if (dir.includes("n"))
            y -= MIN_H - height;
          height = MIN_H;
        }
        node2.x = Math.round(x);
        node2.y = Math.round(y);
        node2.width = Math.round(width);
        node2.height = Math.round(height);
        el.style.width = `${node2.width}px`;
        el.style.height = `${node2.height}px`;
        el.style.transform = `translate3d(${node2.x}px, ${node2.y}px, 0)`;
        this.renderEdges();
        this.updateFrame();
        return;
      }
      const point = this.toWorld(evt.clientX, evt.clientY);
      let dx = point.x - drag.startWorld.x;
      let dy = point.y - drag.startWorld.y;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2)
        this.dragMoved = true;
      let guides = [];
      if (!evt.altKey) {
        const snap = this.computeSnap(drag.initial, dx, dy);
        dx += snap.dx;
        dy += snap.dy;
        guides = snap.lines;
      }
      for (const [id, initial] of drag.initial) {
        const node2 = this.nodeMap.get(id);
        const el = this.nodeEls.get(id);
        if (!node2 || !el)
          continue;
        node2.x = Math.round(initial.x + dx);
        node2.y = Math.round(initial.y + dy);
        el.style.transform = `translate3d(${node2.x}px, ${node2.y}px, 0)`;
      }
      this.renderEdges();
      this.drawGuides(guides);
      this.updateFrame();
    };
    this.onPointerUp = (evt) => {
      if (this.linkDrag && this.linkDrag.pointerId === evt.pointerId) {
        this.finishLinkDrag(evt);
        this.clearBox();
        return;
      }
      if (!this.drag || this.drag.pointerId !== evt.pointerId) {
        this.clearBox();
        return;
      }
      const pendingClick = this.pendingNodeClick;
      this.pendingNodeClick = null;
      const wasBox = this.drag.type === "box";
      const wasResize = this.drag.type === "resize";
      this.drag = null;
      this.root.removeClass("is-panning");
      this.root.removeClass("is-dragging-node");
      this.root.removeClass("is-resizing");
      if (wasBox)
        this.clearBox();
      try {
        this.root.releasePointerCapture(evt.pointerId);
      } catch (error) {
      }
      const didMove = this.dragMoved;
      this.dragMoved = false;
      if (wasBox)
        return;
      if (wasResize || didMove)
        this.pushHistory();
      if (didMove)
        this.renderEdges();
      this.scheduleSave();
      if (!pendingClick || !pendingClick.wasSelected)
        return;
      const distance = Math.hypot(evt.clientX - pendingClick.x, evt.clientY - pendingClick.y);
      if (distance > 6)
        return;
      const node2 = this.nodeMap.get(pendingClick.id);
      if (node2)
        this.activateNode(node2);
    };
    this.onDoubleClick = (evt) => {
      var _a, _b, _c, _d;
      const target = evt.target;
      if (!target)
        return;
      if (target.closest(".noval-board-toolbar"))
        return;
      const group = target.closest(".noval-edge-group");
      const edgeId = (_a = group == null ? void 0 : group.getAttribute("data-edge-id")) != null ? _a : null;
      if (edgeId) {
        const onChip = target.closest(".noval-edge-label-bg, .noval-edge-label") !== null;
        this.openEdgeLabelEditor(
          edgeId,
          onChip ? void 0 : this.toWorld(evt.clientX, evt.clientY)
        );
        return;
      }
      const nodeId = (_d = (_c = this.lastDownNodeId) != null ? _c : (_b = target.closest(".noval-bnode")) == null ? void 0 : _b.getAttribute("data-node-id")) != null ? _d : null;
      if (nodeId) {
        const node2 = this.nodeMap.get(nodeId);
        if (!node2)
          return;
        if (node2.type === "file") {
          const file = this.app.vault.getAbstractFileByPath(node2.file);
          if (file instanceof import_obsidian16.TFile && file.extension.toLowerCase() === "md") {
            void this.openEditor(node2);
            return;
          }
          this.openMedia(node2.file);
          return;
        }
        void this.openEditor(node2);
        return;
      }
      void this.createTextNode(this.toWorld(evt.clientX, evt.clientY));
    };
    this.onDragOver = (evt) => {
      evt.preventDefault();
      if (evt.dataTransfer)
        evt.dataTransfer.dropEffect = "copy";
      this.root.addClass("is-drop-target");
    };
    this.onDragLeave = (evt) => {
      const related = evt.relatedTarget;
      if (related && this.root.contains(related))
        return;
      this.root.removeClass("is-drop-target");
    };
    this.onDrop = async (evt) => {
      var _a, _b, _c, _d, _e;
      evt.preventDefault();
      this.root.removeClass("is-drop-target");
      const point = this.toWorld(evt.clientX, evt.clientY);
      const dt = evt.dataTransfer;
      if (!dt)
        return;
      const plain = (_a = dt.getData("text/plain")) != null ? _a : "";
      const uri = (_c = ((_b = dt.getData("text/uri-list")) != null ? _b : "").split(/\r?\n/)[0]) != null ? _c : "";
      const block = plain.match(/!?\[\[([^[\]|#]+)#\^([^\]|\n]+)(?:\|[^\]\n]+)?\]\]/);
      if (block) {
        const dest = this.app.metadataCache.getFirstLinkpathDest(block[1].trim(), "");
        if (dest) {
          await this.addCardNode(dest.path, block[2].trim(), point);
          return;
        }
      }
      if (uri) {
        const resolved = this.resolveUri(uri);
        if (resolved) {
          await this.addFileNode(resolved, point);
          return;
        }
      }
      const candidate = plain.trim();
      if (candidate) {
        const direct = this.app.vault.getAbstractFileByPath(candidate);
        if (direct instanceof import_obsidian16.TFile) {
          await this.addFileNode(direct.path, point);
          return;
        }
      }
      const dropped = Array.from((_d = dt.files) != null ? _d : []);
      if (dropped.length > 0) {
        const basePath = String((_e = this.app.vault.adapter.basePath) != null ? _e : "").replace(/\\/g, "/");
        let handled = false;
        for (const item of dropped) {
          const raw = item.path;
          if (raw) {
            const full = raw.replace(/\\/g, "/");
            const rel = basePath && full.startsWith(basePath) ? full.slice(basePath.length).replace(/^\//, "") : "";
            if (rel) {
              const inside = this.app.vault.getAbstractFileByPath(rel);
              if (inside instanceof import_obsidian16.TFile) {
                await this.addFileNode(inside.path, point);
                handled = true;
                continue;
              }
            }
          }
          const imported = await this.importExternalFile(item);
          if (imported) {
            await this.addFileNode(imported, point);
            handled = true;
          }
        }
        if (handled)
          return;
      }
    };
  }
  getViewType() {
    return VIEW_TYPE_NOVAL_BOARD;
  }
  getDisplayText() {
    var _a, _b;
    return (_b = (_a = this.file) == null ? void 0 : _a.basename) != null ? _b : "\u767D\u677F";
  }
  getViewData() {
    if (this.rawFallback !== null)
      return this.rawFallback;
    return JSON.stringify(this.serialize(), null, 2);
  }
  setViewData(data, _clear) {
    this.loadWhenLaidOut(data, 0);
  }
  loadWhenLaidOut(data, attempt) {
    if (!this.world) {
      if (attempt < 25) {
        window.setTimeout(() => this.loadWhenLaidOut(data, attempt + 1), 30);
      }
      return;
    }
    const rect = this.root.getBoundingClientRect();
    if (rect.width === 0 && attempt < 25) {
      window.setTimeout(() => this.loadWhenLaidOut(data, attempt + 1), 30);
      return;
    }
    void this.loadFromJson(data);
  }
  clear() {
  }
  getIcon() {
    return "layout-dashboard";
  }
  async onOpen() {
    this.buildUI();
    this.registerDomEvent(document, "keydown", this.onKeyDown);
    this.registerDomEvent(document, "keyup", this.onKeyUp);
    this.registerDomEvent(this.containerEl, "click", this.onHeaderTitleClick, {
      capture: true
    });
    this.registerEvent(
      this.app.vault.on("modify", (file) => {
        if (file instanceof import_obsidian16.TFile)
          void this.refreshNodesForFile(file.path, 80);
      })
    );
    this.registerEvent(
      this.app.vault.on("rename", (file, oldPath) => {
        if (file instanceof import_obsidian16.TFile)
          this.handleFileRename(file.path, oldPath);
      })
    );
    this.registerEvent(this.app.workspace.on("css-change", () => this.repaintColors()));
    this.loaded = true;
  }
  /**
   * Every node pointing at this file mirrors the latest content, so the same
   * note can appear several times on one board (or across boards) and all of
   * them stay in sync.
   */
  async refreshNodesForFile(path, delay = 0) {
    if (delay > 0) {
      await new Promise((resolve) => window.setTimeout(resolve, delay));
    }
    const targets = this.nodes.filter(
      (node2) => (node2.type === "file" || node2.type === "card") && node2.file === path
    );
    for (const node2 of targets) {
      const el = this.nodeEls.get(node2.id);
      if (el && el.hasClass("noval-editing"))
        continue;
      await this.renderNode(node2);
    }
    this.scheduleOutlineRefresh();
  }
  handleFileRename(newPath, oldPath) {
    let touched = false;
    for (const node2 of this.nodes) {
      if (node2.type === "file" && node2.file === oldPath) {
        node2.file = newPath;
        touched = true;
        void this.renderNode(node2);
      }
    }
    if (touched)
      this.scheduleSave();
  }
  async onClose() {
    var _a, _b;
    if (this.saveTimer !== null) {
      window.clearTimeout(this.saveTimer);
      this.saveTimer = null;
    }
    if (this.outlineTimer !== null) {
      window.clearTimeout(this.outlineTimer);
      this.outlineTimer = null;
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    this.closeEdgeLabelEditor(false);
    (_a = this.doctorModal) == null ? void 0 : _a.close();
    this.doctorModal = null;
    (_b = this.helpModal) == null ? void 0 : _b.close();
    this.helpModal = null;
  }
  handleResize() {
    const rect = this.root.getBoundingClientRect();
    const w = Math.round(rect.width);
    const h = Math.round(rect.height);
    if (w === 0 || h === 0)
      return;
    if (this.lastSize.w === 0) {
      this.lastSize = { w, h };
      return;
    }
    const dw = w - this.lastSize.w;
    const dh = h - this.lastSize.h;
    this.lastSize = { w, h };
    if (dw === 0 && dh === 0)
      return;
    this.tx += dw / 2;
    this.ty += dh / 2;
    this.applyTransform();
  }
  buildUI() {
    this.containerEl.addClass("noval-board-leaf");
    const container = this.contentEl;
    container.empty();
    container.addClass("noval-board-host");
    this.root = container.createDiv({ cls: "noval-board" });
    this.world = this.root.createDiv({ cls: "noval-world" });
    const toolbar = this.root.createDiv({ cls: "noval-board-toolbar" });
    toolbar.addEventListener("pointerdown", (evt) => evt.stopPropagation());
    toolbar.addEventListener("dblclick", (evt) => evt.stopPropagation());
    const addButton = (icon, label, handler) => {
      const button = toolbar.createEl("button", {
        cls: "noval-board-btn",
        attr: { "aria-label": label }
      });
      (0, import_obsidian16.setIcon)(button, icon);
      button.addEventListener("click", (evt) => {
        evt.preventDefault();
        evt.stopPropagation();
        handler(evt);
      });
      return button;
    };
    this.moreBtn = addButton("more-vertical", "\u66F4\u591A", (evt) => this.showBoardMenu(evt));
    toolbar.createDiv({ cls: "noval-board-sep" });
    addButton("sticky-note", "\u65B0\u5EFA\u4FBF\u7B7E", () => {
      void this.createStickyAtCenter();
    });
    addButton("type", "\u65B0\u5EFA\u6587\u672C", () => {
      void this.createTextAtCenter();
    });
    toolbar.createDiv({ cls: "noval-board-sep" });
    addButton("file-text", "\u6DFB\u52A0 md \u7B14\u8BB0", () => this.openInsertPanelAtCenter("note"));
    addButton("list", "\u6DFB\u52A0\u5361\u7247\u7B14\u8BB0", () => this.openInsertPanelAtCenter("card"));
    addButton("image", "\u6DFB\u52A0\u5A92\u4F53\u6587\u4EF6", () => this.openInsertPanelAtCenter("media"));
    toolbar.createDiv({ cls: "noval-board-sep" });
    addButton("plus", "\u653E\u5927", () => this.zoomBy(1.2));
    addButton("maximize", "\u603B\u89C8", () => {
      this.fitToContent();
      this.scheduleSave();
    });
    addButton("minus", "\u7F29\u5C0F", () => this.zoomBy(1 / 1.2));
    toolbar.createDiv({ cls: "noval-board-sep" });
    this.undoBtn = addButton("undo-2", "\u64A4\u9500", () => void this.undo());
    this.redoBtn = addButton("redo-2", "\u91CD\u505A", () => void this.redo());
    addButton("list-tree", "\u5927\u7EB2", () => this.toggleOutlinePanel());
    addButton("download", "\u5BFC\u51FA Markdown", () => this.openExportModal());
    toolbar.createDiv({ cls: "noval-board-sep" });
    addButton("help-circle", "\u5E2E\u52A9", () => this.openBoardHelp());
    this.updateHistoryButtons();
    this.toolbarEl = this.root.createDiv({ cls: "noval-node-toolbar is-hidden" });
    this.toolbarEl.addEventListener("pointerdown", (evt) => evt.stopPropagation());
    this.toolbarEl.addEventListener("dblclick", (evt) => evt.stopPropagation());
    this.minimapEl = this.root.createDiv({ cls: "noval-minimap is-hidden" });
    const miniSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    miniSvg.classList.add("noval-minimap-svg");
    this.minimapEl.appendChild(miniSvg);
    this.minimapSvg = miniSvg;
    this.minimapEl.addEventListener("pointerdown", this.onMinimapDown);
    this.minimapEl.addEventListener("dblclick", (evt) => evt.stopPropagation());
    this.edgeBar = this.root.createDiv({ cls: "noval-edge-toolbar is-hidden" });
    this.edgeBar.addEventListener("pointerdown", (evt) => evt.stopPropagation());
    this.edgeBar.addEventListener("dblclick", (evt) => evt.stopPropagation());
    this.zoomEl = this.root.createDiv({ cls: "noval-board-zoom", text: "100%" });
    this.hintEl = this.root.createDiv({ cls: "noval-board-hint is-hidden" });
    this.hintEl.createDiv({ cls: "noval-hint-title", text: "\u7A7A\u767D\u753B\u5E03" });
    this.hintEl.createDiv({
      cls: "noval-hint-sub",
      text: "\u62D6\u5165\u5361\u7247\u6216\u6587\u4EF6 \xB7 \u53CC\u51FB\u7A7A\u767D\u5904\u65B0\u5EFA\u5361\u7247 \xB7 \u6EDA\u8F6E\u7F29\u653E \xB7 \u7A7A\u683C\u62D6\u52A8\u5E73\u79FB"
    });
    this.root.addEventListener("wheel", this.onWheel, { passive: false });
    this.root.addEventListener("pointerdown", this.onPointerDown);
    this.root.addEventListener("pointermove", this.onPointerMove);
    this.root.addEventListener("pointerup", this.onPointerUp);
    this.root.addEventListener("pointercancel", this.onPointerUp);
    this.root.addEventListener("dblclick", this.onDoubleClick);
    this.root.addEventListener("dragover", this.onDragOver);
    this.root.addEventListener("dragleave", this.onDragLeave);
    this.root.addEventListener("drop", (evt) => {
      void this.onDrop(evt);
    });
    this.world.addEventListener("pointerdown", (evt) => {
      var _a;
      const target = evt.target;
      if (!(target instanceof SVGElement))
        return;
      const group = target.closest(".noval-edge-group");
      const edgeId = (_a = group == null ? void 0 : group.dataset.edgeId) != null ? _a : null;
      if (!edgeId)
        return;
      evt.stopPropagation();
      this.lastDownNodeId = null;
      this.selectEdge(edgeId);
    });
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.root);
    this.register(() => {
      var _a;
      return (_a = this.resizeObserver) == null ? void 0 : _a.disconnect();
    });
  }
  async loadFromJson(raw) {
    var _a, _b;
    let data = null;
    try {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.nodes))
        data = parsed;
    } catch (error) {
      data = null;
    }
    if (!data && raw.trim()) {
      this.rawFallback = raw;
      this.nodes = [];
      this.nodeMap.clear();
      this.nodeEls.clear();
      this.selection.clear();
      this.staleIds.clear();
      if (this.world)
        this.world.empty();
      this.updateHint();
      this.updateToolbar();
      new import_obsidian16.Notice("\u767D\u677F\u6587\u4EF6\u65E0\u6CD5\u89E3\u6790\uFF0C\u5DF2\u4FDD\u62A4\u539F\u6587\u4EF6\u4E0D\u88AB\u8986\u76D6");
      return;
    }
    this.rawFallback = null;
    const rect = this.root.getBoundingClientRect();
    if (data == null ? void 0 : data.viewport) {
      this.tx = data.viewport.tx;
      this.ty = data.viewport.ty;
      this.scale = data.viewport.scale;
    } else {
      this.tx = rect.width / 2;
      this.ty = rect.height / 2;
      this.scale = 1;
    }
    this.world.addClass("is-loading");
    this.hintEl.addClass("is-hidden");
    this.closeEdgeLabelEditor(false);
    try {
      this.world.empty();
      this.edgesEl = null;
      this.frameEl = null;
      this.ensureLayers();
      this.nodeEls.clear();
      this.selection.clear();
      this.nodes = (_a = data == null ? void 0 : data.nodes) != null ? _a : [];
      this.edges = (_b = data == null ? void 0 : data.edges) != null ? _b : [];
      this.nodeMap = new Map(this.nodes.map((node2) => [node2.id, node2]));
      this.applyTransform();
      try {
        await Promise.all(this.nodes.map((node2) => this.renderNode(node2)));
      } catch (error) {
        console.error("[Noval-S] node render failed", error);
      }
      this.renderEdges();
    } finally {
      this.world.removeClass("is-loading");
    }
    this.updateHint();
    this.resetHistory();
    this.outlineSignatureCache = "";
    if (this.outlinePanel)
      this.renderOutlinePanel();
  }
  selectedNodes() {
    const out = [];
    for (const id of this.selection) {
      const node2 = this.nodeMap.get(id);
      if (node2)
        out.push(node2);
    }
    return out;
  }
  isOpenable(node2) {
    return node2.type === "card" || node2.type === "file";
  }
  openNode(node2, mode) {
    if (node2.type === "text")
      return;
    if (node2.type === "card") {
      void this.openCardView(node2, mode);
      return;
    }
    if (node2.type === "group")
      return;
    const file = this.app.vault.getAbstractFileByPath(node2.file);
    if (!(file instanceof import_obsidian16.TFile))
      return;
    const leaf = this.app.workspace.getLeaf(mode === "window" ? "window" : "tab");
    void leaf.openFile(file);
  }
  /**
   * A card lives inside a shared month note, so opening the note would show
   * dozens of unrelated cards. Instead we keep a one-line note per card that
   * embeds just that block — opening it shows exactly that card, and it stays
   * in sync because it is an embed, not a copy.
   */
  async openCardView(node2, mode) {
    const source = this.app.vault.getAbstractFileByPath(node2.file);
    if (!(source instanceof import_obsidian16.TFile)) {
      new import_obsidian16.Notice("\u6E90\u7B14\u8BB0\u4E0D\u5B58\u5728");
      return;
    }
    const baseName2 = source.basename;
    const path = `${baseName2}-${node2.blockId}.md`;
    const embed = `![[${node2.file.replace(/\.md$/, "")}#^${node2.blockId}]]
`;
    try {
      let file = this.app.vault.getAbstractFileByPath(path);
      if (!file) {
        file = await this.app.vault.create(path, embed);
      } else {
        const current = await this.app.vault.read(file);
        if (current.trim() !== embed.trim()) {
          await this.app.vault.modify(file, embed);
        }
      }
      const leaf = this.app.workspace.getLeaf(mode === "window" ? "window" : "tab");
      await leaf.openFile(file, { state: { mode: "preview" } });
    } catch (error) {
      console.error("[Noval-S] open card view failed", error);
      new import_obsidian16.Notice("\u6253\u5F00\u5361\u7247\u5931\u8D25");
    }
  }
  /**
   * Named colours ride on `data-color`; a custom pick is a hex value applied as
   * a CSS variable, so the tinted background is derived by CSS itself and the
   * theme stays in charge of how light it gets.
   */
  /**
   * Colour is applied inline, not through CSS classes: node styling is spread
   * across several rules with different specificity, and inline values are the
   * only thing that cannot be overridden by any of them.
   */
  paintColor(el, color) {
    el.style.removeProperty("background");
    el.style.removeProperty("border-color");
    el.style.removeProperty("color");
    if (!color)
      return;
    const dark = document.body.classList.contains("theme-dark");
    const isGroup = el.classList.contains("is-group");
    const ink = dark ? "#eceff1" : "#1f2225";
    const applyFill = (line, lightFill, groupFill) => {
      el.style.borderColor = line;
      el.style.background = dark ? this.tintOf(line, isGroup ? 0.45 : 0.66) : lightFill;
      el.style.color = ink;
      if (isGroup)
        el.style.setProperty("--group-tint", line);
      else
        el.style.removeProperty("--group-tint");
    };
    if (color.startsWith("#")) {
      applyFill(color, this.tintOf(color), `${color}14`);
      return;
    }
    const preset = NODE_COLORS.find((item) => item.name === color);
    if (!preset)
      return;
    applyFill(preset.line, preset.bg, `${preset.line}14`);
  }
  /** Blends a colour towards white (light theme) or the board surface (dark). */
  tintOf(hex, amount = 0.84) {
    const raw = hex.replace("#", "");
    if (raw.length !== 6)
      return hex;
    const num = parseInt(raw, 16);
    const r = num >> 16 & 255;
    const g = num >> 8 & 255;
    const b = num & 255;
    const dark = document.body.classList.contains("theme-dark");
    const base = dark ? 38 : 255;
    const blend = (channel) => Math.round(channel + (base - channel) * amount);
    return `#${[blend(r), blend(g), blend(b)].map((value) => value.toString(16).padStart(2, "0")).join("")}`;
  }
  closeColorPop() {
    var _a;
    (_a = this.colorPop) == null ? void 0 : _a.remove();
    this.colorPop = null;
    if (this.colorOutside) {
      document.removeEventListener("mousedown", this.colorOutside, true);
      this.colorOutside = null;
    }
  }
  showColorPop(nodes, evt) {
    var _a;
    this.closeColorPop();
    if (nodes.length === 0)
      return;
    const pop = this.root.createDiv({ cls: "noval-color-pop" });
    this.colorPop = pop;
    pop.addEventListener("pointerdown", (event) => event.stopPropagation());
    for (const color of NODE_COLORS) {
      const swatch = pop.createEl("button", {
        cls: "noval-swatch",
        attr: { "aria-label": color.label }
      });
      swatch.dataset.color = color.name;
      swatch.addEventListener("click", () => {
        this.applyNodeColor(nodes, color.name);
        this.closeColorPop();
      });
    }
    const custom = pop.createEl("label", {
      cls: "noval-swatch is-custom",
      attr: { "aria-label": "\u81EA\u5B9A\u4E49\u989C\u8272" }
    });
    const picker = custom.createEl("input", { attr: { type: "color" } });
    picker.value = (_a = this.currentColorOf(nodes)) != null ? _a : "#7f77dd";
    picker.addEventListener("input", () => this.applyNodeColor(nodes, picker.value));
    picker.addEventListener("change", () => {
      this.applyNodeColor(nodes, picker.value);
      this.closeColorPop();
    });
    const clear = pop.createEl("button", {
      cls: "noval-swatch is-clear",
      attr: { "aria-label": "\u65E0\u989C\u8272" }
    });
    (0, import_obsidian16.setIcon)(clear, "ban");
    clear.addEventListener("click", () => {
      this.applyNodeColor(nodes, "");
      this.closeColorPop();
    });
    const rect = this.root.getBoundingClientRect();
    const popWidth = 260;
    pop.style.left = `${Math.round(
      Math.max(8, Math.min(evt.clientX - rect.left - 20, rect.width - popWidth - 8))
    )}px`;
    pop.style.top = `${Math.round(Math.max(8, evt.clientY - rect.top + 12))}px`;
    this.colorOutside = (event) => {
      const target = event.target;
      if (target && pop.contains(target))
        return;
      this.closeColorPop();
    };
    document.addEventListener("mousedown", this.colorOutside, true);
  }
  closeAlignPop() {
    var _a;
    if (this.alignOutside) {
      document.removeEventListener("mousedown", this.alignOutside, true);
      this.alignOutside = null;
    }
    (_a = this.alignPop) == null ? void 0 : _a.remove();
    this.alignPop = null;
  }
  showAlignPop(nodes, evt) {
    this.closeAlignPop();
    if (nodes.length < 2)
      return;
    const pop = this.root.createDiv({ cls: "noval-align-pop" });
    this.alignPop = pop;
    pop.addEventListener("pointerdown", (event) => event.stopPropagation());
    const actions = [
      { icon: "align-start-vertical", label: "\u5DE6\u5BF9\u9F50", run: () => this.alignNodes(nodes, "left") },
      { icon: "align-center-vertical", label: "\u6C34\u5E73\u5C45\u4E2D", run: () => this.alignNodes(nodes, "hcenter") },
      { icon: "align-end-vertical", label: "\u53F3\u5BF9\u9F50", run: () => this.alignNodes(nodes, "right") },
      { icon: "align-horizontal-distribute-center", label: "\u6C34\u5E73\u7B49\u8DDD", run: () => this.distributeNodes(nodes, "h") },
      { icon: "align-start-horizontal", label: "\u4E0A\u5BF9\u9F50", run: () => this.alignNodes(nodes, "top") },
      { icon: "align-center-horizontal", label: "\u5782\u76F4\u5C45\u4E2D", run: () => this.alignNodes(nodes, "vcenter") },
      { icon: "align-end-horizontal", label: "\u4E0B\u5BF9\u9F50", run: () => this.alignNodes(nodes, "bottom") },
      { icon: "align-vertical-distribute-center", label: "\u5782\u76F4\u7B49\u8DDD", run: () => this.distributeNodes(nodes, "v") }
    ];
    for (const action of actions) {
      const button = pop.createEl("button", {
        cls: "noval-tool-btn",
        attr: { "aria-label": action.label }
      });
      (0, import_obsidian16.setIcon)(button, action.icon);
      button.addEventListener("click", () => action.run());
    }
    const rect = this.root.getBoundingClientRect();
    const width = 168;
    pop.style.left = `${Math.round(
      Math.max(8, Math.min(evt.clientX - rect.left - 40, rect.width - width - 8))
    )}px`;
    pop.style.top = `${Math.round(Math.max(8, evt.clientY - rect.top + 12))}px`;
    this.alignOutside = (event) => {
      const target = event.target;
      if (target && pop.contains(target))
        return;
      this.closeAlignPop();
    };
    document.addEventListener("mousedown", this.alignOutside, true);
  }
  applyNodeGeometry(node2) {
    const el = this.nodeEls.get(node2.id);
    if (!el)
      return;
    el.style.transform = `translate3d(${node2.x}px, ${node2.y}px, 0)`;
    el.style.width = `${node2.width}px`;
    if (node2.height)
      el.style.height = `${node2.height}px`;
  }
  afterLayout() {
    this.renderEdges();
    this.updateFrame();
    this.pushHistory();
    this.scheduleSave();
  }
  alignNodes(nodes, mode) {
    const items = nodes.map((node2) => ({ node: node2, height: this.nodeHeight(node2) }));
    if (items.length < 2)
      return;
    const minX = Math.min(...items.map((item) => item.node.x));
    const maxX = Math.max(...items.map((item) => item.node.x + item.node.width));
    const minY = Math.min(...items.map((item) => item.node.y));
    const maxY = Math.max(...items.map((item) => item.node.y + item.height));
    for (const { node: node2, height } of items) {
      switch (mode) {
        case "left":
          node2.x = Math.round(minX);
          break;
        case "right":
          node2.x = Math.round(maxX - node2.width);
          break;
        case "hcenter":
          node2.x = Math.round((minX + maxX) / 2 - node2.width / 2);
          break;
        case "top":
          node2.y = Math.round(minY);
          break;
        case "bottom":
          node2.y = Math.round(maxY - height);
          break;
        case "vcenter":
          node2.y = Math.round((minY + maxY) / 2 - height / 2);
          break;
        default:
          break;
      }
      this.applyNodeGeometry(node2);
    }
    this.afterLayout();
  }
  distributeNodes(nodes, axis) {
    if (nodes.length < 3)
      return;
    const items = nodes.map((node2) => ({ node: node2, height: this.nodeHeight(node2) }));
    if (axis === "h") {
      items.sort((a, b) => a.node.x - b.node.x);
      const first = items[0];
      const last = items[items.length - 1];
      const start = first.node.x + first.node.width;
      const end = last.node.x;
      const middle = items.slice(1, -1);
      const used = middle.reduce((sum, item) => sum + item.node.width, 0);
      const gap = (end - start - used) / (items.length - 1);
      let cursor = start;
      for (const item of middle) {
        cursor += gap;
        item.node.x = Math.round(cursor);
        this.applyNodeGeometry(item.node);
        cursor += item.node.width;
      }
    } else {
      items.sort((a, b) => a.node.y - b.node.y);
      const first = items[0];
      const last = items[items.length - 1];
      const start = first.node.y + first.height;
      const end = last.node.y;
      const middle = items.slice(1, -1);
      const used = middle.reduce((sum, item) => sum + item.height, 0);
      const gap = (end - start - used) / (items.length - 1);
      let cursor = start;
      for (const item of middle) {
        cursor += gap;
        item.node.y = Math.round(cursor);
        this.applyNodeGeometry(item.node);
        cursor += item.height;
      }
    }
    this.afterLayout();
  }
  currentColorOf(nodes) {
    var _a, _b;
    return (_b = (_a = nodes[0]) == null ? void 0 : _a.color) != null ? _b : null;
  }
  applyNodeColor(nodes, color) {
    const ids = new Set(nodes.map((node2) => node2.id));
    for (const node2 of this.nodes) {
      if (!ids.has(node2.id))
        continue;
      if (color)
        node2.color = color;
      else
        delete node2.color;
      const el = this.nodeEls.get(node2.id);
      if (!el)
        continue;
      this.paintColor(el, color || void 0);
    }
    this.pushHistory();
    this.scheduleSave();
  }
  showMoreMenu(node2, evt) {
    const menu = new import_obsidian16.Menu();
    if (node2.type === "text") {
      menu.addItem(
        (item) => item.setTitle("\u8F6C\u4E3A\u5361\u7247\u7B14\u8BB0").setIcon("list").onClick(() => {
          void this.convertToCard(node2);
        })
      );
    }
    if (node2.type === "text" || node2.type === "card") {
      menu.addItem(
        (item) => item.setTitle("\u8F6C\u4E3A\u72EC\u7ACB\u7B14\u8BB0").setIcon("file-text").onClick(() => {
          if (node2.type === "text")
            void this.convertToNote(node2);
          else
            void this.convertCardToNote(node2);
        })
      );
    }
    menu.showAtMouseEvent(evt);
  }
  deriveTitle(text) {
    var _a;
    const first = (_a = text.split("\n")[0]) != null ? _a : "";
    const cleaned = first.replace(/#[\p{L}\p{N}_/-]+/gu, " ").replace(/[\\/:*?"<>|]/g, " ").replace(/\s+/g, " ").trim();
    return cleaned.slice(0, 15).trim() || "\u672A\u547D\u540D";
  }
  async convertCardToNote(node2) {
    var _a, _b;
    if (node2.type !== "card")
      return;
    const current = this.nodeMap.get(node2.id);
    if (!current || current.type !== "card")
      return;
    const meta = await readCard(this.app, {
      file: current.file,
      blockId: current.blockId,
      linkpath: ""
    });
    if (meta.stale) {
      new import_obsidian16.Notice("\u5361\u7247\u5DF2\u4E0D\u5B58\u5728");
      return;
    }
    const text = meta.editable.trim();
    if (!text) {
      new import_obsidian16.Notice("\u5361\u7247\u5185\u5BB9\u4E3A\u7A7A");
      return;
    }
    const title = this.deriveTitle(text);
    const link = `[[${current.file.replace(/\.md$/, "")}#^${current.blockId}]]`;
    const content = `---
source: "${link}"
---

${text}
`;
    const folder = (_a = this.plugin.settings.boardFolder) != null ? _a : "";
    const file = await createNoteFromText(this.app, folder, content, title);
    if (!file) {
      new import_obsidian16.Notice("\u8F6C\u6362\u5931\u8D25\uFF1A\u65E0\u6CD5\u521B\u5EFA\u7B14\u8BB0");
      return;
    }
    const next = {
      id: current.id,
      type: "file",
      file: file.path,
      x: current.x,
      y: current.y,
      width: current.width,
      height: (_b = current.height) != null ? _b : 320
    };
    const index = this.nodes.findIndex((item) => item.id === current.id);
    if (index === -1)
      return;
    this.nodes[index] = next;
    this.nodeMap.set(next.id, next);
    this.detachNodeElement(next.id);
    await this.renderNode(next);
    this.pushHistory();
    this.scheduleSave();
    this.updateToolbar();
    new import_obsidian16.Notice("\u5DF2\u8F6C\u4E3A\u72EC\u7ACB\u7B14\u8BB0\uFF0C\u6E90\u5361\u7247\u4FDD\u7559");
  }
  async convertToCard(node2) {
    const current = this.nodeMap.get(node2.id);
    if (!current || current.type !== "text")
      return;
    const text = current.text.trim();
    if (!text) {
      new import_obsidian16.Notice("\u5185\u5BB9\u4E3A\u7A7A\uFF0C\u65E0\u6CD5\u8F6C\u6362");
      return;
    }
    const folder = await resolveCardFolder(this.app, this.plugin.settings.cardFolder);
    const result = await appendCard(this.app, folder, text);
    if (!result) {
      new import_obsidian16.Notice("\u8F6C\u6362\u5931\u8D25\uFF1A\u5199\u5165\u5361\u7247\u6587\u4EF6\u540E\u6821\u9A8C\u672A\u901A\u8FC7");
      return;
    }
    const { x, y, width, height } = current;
    this.nodes = this.nodes.filter((item) => item.id !== current.id);
    this.nodeMap.delete(current.id);
    this.selection.delete(current.id);
    this.detachNodeElement(current.id);
    const added = await this.addCardNodeAt(result.file, result.blockId, x, y, width, height);
    if (!added) {
      new import_obsidian16.Notice("\u5361\u7247\u5DF2\u5199\u5165\u7B14\u8BB0\uFF0C\u4F46\u672A\u80FD\u6DFB\u52A0\u5230\u767D\u677F");
      this.scheduleSave();
      return;
    }
    this.selection.clear();
    this.selection.add(added.id);
    this.paintSelection();
    this.updateHint();
    this.pushHistory();
    this.updateToolbar();
    new import_obsidian16.Notice("\u5DF2\u8F6C\u4E3A\u5361\u7247\u7B14\u8BB0");
  }
  async addCardNodeAt(file, blockId, x, y, width, height) {
    const node2 = {
      id: createId(),
      type: "card",
      file,
      blockId,
      x,
      y,
      width,
      height
    };
    this.nodes.push(node2);
    this.nodeMap.set(node2.id, node2);
    await this.renderNode(node2);
    this.scheduleSave();
    return node2;
  }
  async convertToNote(node2) {
    var _a, _b;
    const current = this.nodeMap.get(node2.id);
    if (!current || current.type !== "text")
      return;
    const text = current.text.trim();
    if (!text) {
      new import_obsidian16.Notice("\u5185\u5BB9\u4E3A\u7A7A\uFF0C\u65E0\u6CD5\u8F6C\u6362");
      return;
    }
    const file = await createNoteFromText(this.app, (_a = this.plugin.settings.boardFolder) != null ? _a : "", text);
    if (!file) {
      new import_obsidian16.Notice("\u8F6C\u6362\u5931\u8D25\uFF1A\u65E0\u6CD5\u521B\u5EFA\u7B14\u8BB0\u6587\u4EF6");
      return;
    }
    const next = {
      id: current.id,
      type: "file",
      file: file.path,
      x: current.x,
      y: current.y,
      width: current.width,
      height: (_b = current.height) != null ? _b : Math.max(120, current.width * 0.75)
    };
    const index = this.nodes.findIndex((item) => item.id === current.id);
    if (index === -1)
      return;
    this.nodes[index] = next;
    this.nodeMap.set(next.id, next);
    this.detachNodeElement(next.id);
    await this.renderNode(next);
    this.pushHistory();
    this.scheduleSave();
    this.updateToolbar();
    new import_obsidian16.Notice("\u5DF2\u8F6C\u4E3A\u72EC\u7ACB\u7B14\u8BB0");
  }
  buildToolbarActions() {
    const single = (nodes) => nodes.length === 1;
    const canOpen = (nodes) => nodes.length === 1 && this.isOpenable(nodes[0]);
    return [
      {
        id: "open-tab",
        icon: "external-link",
        label: "\u5728\u65B0\u6807\u7B7E\u9875\u6253\u5F00",
        visible: single,
        enabled: canOpen,
        run: (nodes) => this.openNode(nodes[0], "tab")
      },
      {
        id: "open-window",
        icon: "app-window",
        label: "\u5728\u65B0\u7A97\u53E3\u6253\u5F00",
        visible: single,
        enabled: canOpen,
        run: (nodes) => this.openNode(nodes[0], "window")
      },
      {
        id: "group",
        icon: "group",
        label: "\u521B\u5EFA\u5206\u7EC4",
        visible: (nodes) => nodes.length > 1,
        run: () => void this.createGroupFromSelection()
      },
      {
        id: "align",
        icon: "align-start-vertical",
        label: "\u5BF9\u9F50",
        visible: (nodes) => nodes.length >= 2,
        run: (nodes, evt) => this.showAlignPop(nodes, evt)
      },
      {
        id: "color",
        icon: "palette",
        label: "\u989C\u8272",
        run: (nodes, evt) => this.showColorPop(nodes, evt)
      },
      {
        id: "ai",
        icon: "sparkles",
        label: "AI \u5206\u6790",
        run: () => this.openAIPanel()
      },
      {
        id: "more",
        icon: "more-horizontal",
        label: "\u66F4\u591A",
        visible: (nodes) => nodes.length === 1 && (nodes[0].type === "text" || nodes[0].type === "card"),
        run: (nodes, evt) => this.showMoreMenu(nodes[0], evt)
      },
      {
        id: "ungroup",
        icon: "ungroup",
        label: "\u53D6\u6D88\u5206\u7EC4",
        visible: (nodes) => nodes.length === 1 && nodes[0].type === "group",
        run: () => this.deleteSelection()
      },
      {
        id: "delete",
        icon: "trash-2",
        label: "\u5220\u9664",
        danger: true,
        run: () => this.deleteSelection()
      }
    ];
  }
  async renameBoard(file, value) {
    var _a, _b;
    const name = value.replace(/\.(volis|noval)$/i, "").trim();
    if (!name || name === file.basename)
      return;
    const folder = (_b = (_a = file.parent) == null ? void 0 : _a.path) != null ? _b : "";
    const prefix = folder && folder !== "/" ? `${folder}/` : "";
    try {
      await this.app.fileManager.renameFile(file, `${prefix}${name}.${BOARD_EXTENSION}`);
    } catch (error) {
      new import_obsidian16.Notice("\u91CD\u547D\u540D\u5931\u8D25\uFF1A\u540D\u79F0\u53EF\u80FD\u91CD\u590D\u6216\u5305\u542B\u975E\u6CD5\u5B57\u7B26");
    }
  }
  repaintColors() {
    for (const node2 of this.nodes) {
      const el = this.nodeEls.get(node2.id);
      if (el)
        this.paintColor(el, node2.color);
    }
  }
  hasEditingNode() {
    for (const el of this.nodeEls.values()) {
      if (el.hasClass("noval-editing"))
        return true;
    }
    return false;
  }
  minimapWorld() {
    if (this.nodes.length === 0)
      return null;
    const rect = this.root.getBoundingClientRect();
    const viewLeft = -this.tx / this.scale;
    const viewTop = -this.ty / this.scale;
    const viewRight = viewLeft + rect.width / this.scale;
    const viewBottom = viewTop + rect.height / this.scale;
    let minX = viewLeft;
    let minY = viewTop;
    let maxX = viewRight;
    let maxY = viewBottom;
    for (const node2 of this.nodes) {
      const height = this.nodeHeight(node2);
      minX = Math.min(minX, node2.x);
      minY = Math.min(minY, node2.y);
      maxX = Math.max(maxX, node2.x + node2.width);
      maxY = Math.max(maxY, node2.y + height);
    }
    const pad2 = 60;
    let x = minX - pad2;
    let y = minY - pad2;
    let w = Math.max(1, maxX - minX + pad2 * 2);
    let h = Math.max(1, maxY - minY + pad2 * 2);
    const aspect = 180 / 120;
    if (w / h < aspect) {
      const nextW = h * aspect;
      x -= (nextW - w) / 2;
      w = nextW;
    } else {
      const nextH = w / aspect;
      y -= (nextH - h) / 2;
      h = nextH;
    }
    return { x, y, w, h };
  }
  updateMinimap() {
    const el = this.minimapEl;
    const svg = this.minimapSvg;
    if (!el || !svg)
      return;
    if (this.nodes.length === 0) {
      el.addClass("is-hidden");
      return;
    }
    const world = this.minimapWorld();
    if (!world) {
      el.addClass("is-hidden");
      return;
    }
    el.removeClass("is-hidden");
    while (svg.firstChild)
      svg.removeChild(svg.firstChild);
    svg.setAttribute("viewBox", `${world.x} ${world.y} ${world.w} ${world.h}`);
    for (const node2 of this.nodes) {
      const rect = this.svgNode("rect");
      rect.setAttribute("x", String(node2.x));
      rect.setAttribute("y", String(node2.y));
      rect.setAttribute("width", String(node2.width));
      rect.setAttribute("height", String(this.nodeHeight(node2)));
      rect.setAttribute("rx", node2.type === "group" ? "8" : "4");
      rect.setAttribute("class", `noval-mini-node is-${node2.type}`);
      svg.appendChild(rect);
    }
    const view = this.svgNode("rect");
    const rootRect = this.root.getBoundingClientRect();
    const viewLeft = -this.tx / this.scale;
    const viewTop = -this.ty / this.scale;
    view.setAttribute("x", String(viewLeft));
    view.setAttribute("y", String(viewTop));
    view.setAttribute("width", String(rootRect.width / this.scale));
    view.setAttribute("height", String(rootRect.height / this.scale));
    view.setAttribute("rx", "6");
    view.setAttribute("class", "noval-mini-view");
    svg.appendChild(view);
  }
  jumpToMinimapPoint(clientX, clientY) {
    const svg = this.minimapSvg;
    const el = this.minimapEl;
    if (!svg || !el)
      return;
    const box = svg.viewBox.baseVal;
    if (box.width === 0 || box.height === 0)
      return;
    const rect = el.getBoundingClientRect();
    const padding = 4;
    const relX = (clientX - rect.left - padding) / Math.max(1, rect.width - padding * 2);
    const relY = (clientY - rect.top - padding) / Math.max(1, rect.height - padding * 2);
    const worldX = box.x + Math.min(1, Math.max(0, relX)) * box.width;
    const worldY = box.y + Math.min(1, Math.max(0, relY)) * box.height;
    const rootRect = this.root.getBoundingClientRect();
    this.tx = rootRect.width / 2 - worldX * this.scale;
    this.ty = rootRect.height / 2 - worldY * this.scale;
    this.applyTransform();
    this.scheduleSave();
  }
  updateToolbar() {
    if (!this.toolbarEl)
      return;
    const nodes = this.selectedNodes();
    if (nodes.length === 0 || this.hasEditingNode()) {
      this.toolbarEl.addClass("is-hidden");
      return;
    }
    const actions = this.buildToolbarActions().filter(
      (action) => !action.visible || action.visible(nodes)
    );
    if (actions.length === 0) {
      this.toolbarEl.addClass("is-hidden");
      return;
    }
    const key = actions.map((action) => `${action.id}:${action.enabled ? action.enabled(nodes) : true}`).join(",");
    if (key !== this.toolbarKey) {
      this.toolbarKey = key;
      this.toolbarEl.empty();
      for (const action of actions) {
        const button = this.toolbarEl.createEl("button", {
          cls: `noval-tool-btn${action.danger ? " is-danger" : ""}`,
          attr: { "aria-label": action.label }
        });
        button.disabled = action.enabled ? !action.enabled(nodes) : false;
        (0, import_obsidian16.setIcon)(button, action.icon);
        button.addEventListener("click", (evt) => {
          evt.preventDefault();
          evt.stopPropagation();
          action.run(this.selectedNodes(), evt);
        });
      }
    }
    const rect = this.root.getBoundingClientRect();
    const box = this.selectionBox(nodes);
    if (!box) {
      this.toolbarEl.addClass("is-hidden");
      return;
    }
    const left = box.minX * this.scale + this.tx;
    const right = box.maxX * this.scale + this.tx;
    const top = box.minY * this.scale + this.ty;
    const bottom = box.maxY * this.scale + this.ty;
    if (right < 0 || left > rect.width || bottom < 0 || top > rect.height) {
      this.toolbarEl.addClass("is-hidden");
      return;
    }
    this.toolbarEl.removeClass("is-hidden");
    const barWidth = this.toolbarEl.offsetWidth || 110;
    const barHeight = this.toolbarEl.offsetHeight || 36;
    let x = (left + right) / 2 - barWidth / 2;
    let y = top - barHeight - 10;
    if (y < 6)
      y = bottom + 10;
    x = Math.max(6, Math.min(x, rect.width - barWidth - 6));
    y = Math.max(6, Math.min(y, rect.height - barHeight - 6));
    this.toolbarEl.style.left = `${Math.round(x)}px`;
    this.toolbarEl.style.top = `${Math.round(y)}px`;
  }
  selectionBox(nodes) {
    var _a;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const node2 of nodes) {
      const el = this.nodeEls.get(node2.id);
      const height = (_a = el == null ? void 0 : el.offsetHeight) != null ? _a : 100;
      minX = Math.min(minX, node2.x);
      minY = Math.min(minY, node2.y);
      maxX = Math.max(maxX, node2.x + node2.width);
      maxY = Math.max(maxY, node2.y + height);
    }
    if (!Number.isFinite(minX))
      return null;
    return { minX, minY, maxX, maxY };
  }
  snapshotNodes() {
    return JSON.stringify({ nodes: this.nodes, edges: this.edges });
  }
  resetHistory() {
    this.history = [this.snapshotNodes()];
    this.historyIndex = 0;
    this.updateHistoryButtons();
  }
  pushHistory() {
    const snap = this.snapshotNodes();
    if (this.historyIndex >= 0 && this.history[this.historyIndex] === snap)
      return;
    this.history = this.history.slice(0, this.historyIndex + 1);
    this.history.push(snap);
    if (this.history.length > _BoardView2.HISTORY_LIMIT)
      this.history.shift();
    this.historyIndex = this.history.length - 1;
    this.updateHistoryButtons();
  }
  copySelection() {
    if (this.selection.size === 0)
      return;
    const ids = new Set(this.selection);
    this.clipboard = this.nodes.filter((node2) => ids.has(node2.id)).map((node2) => ({ ...node2 }));
    this.clipboardEdges = this.edges.filter((edge) => ids.has(edge.from) && ids.has(edge.to)).map((edge) => ({ ...edge }));
  }
  async pasteClipboard() {
    if (this.clipboard.length === 0)
      return;
    const boxOf = (nodes) => {
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (const node2 of nodes) {
        const height = this.nodeHeight(node2);
        minX = Math.min(minX, node2.x);
        minY = Math.min(minY, node2.y);
        maxX = Math.max(maxX, node2.x + node2.width);
        maxY = Math.max(maxY, node2.y + height);
      }
      return { minX, minY, maxX, maxY };
    };
    const box = boxOf(this.clipboard);
    let dx = 24;
    let dy = 24;
    if (this.lastPointerWorld && Number.isFinite(box.minX)) {
      dx = this.lastPointerWorld.x - (box.minX + box.maxX) / 2;
      dy = this.lastPointerWorld.y - (box.minY + box.maxY) / 2;
    }
    const idMap = /* @__PURE__ */ new Map();
    const copies = this.clipboard.map((node2) => {
      const id = createId();
      idMap.set(node2.id, id);
      return {
        ...node2,
        id,
        x: Math.round(node2.x + dx),
        y: Math.round(node2.y + dy)
      };
    });
    const edges = this.clipboardEdges.map((edge) => {
      var _a, _b;
      return {
        ...edge,
        id: createId(),
        from: (_a = idMap.get(edge.from)) != null ? _a : "",
        to: (_b = idMap.get(edge.to)) != null ? _b : ""
      };
    }).filter((edge) => edge.from && edge.to);
    this.nodes.push(...copies);
    for (const node2 of copies)
      this.nodeMap.set(node2.id, node2);
    this.edges.push(...edges);
    try {
      await Promise.all(copies.map((node2) => this.renderNode(node2)));
    } catch (error) {
      console.error("[Noval-S] paste render failed", error);
    }
    this.renderEdges();
    this.selection.clear();
    for (const node2 of copies)
      this.selection.add(node2.id);
    this.paintSelection();
    this.updateHint();
    this.pushHistory();
    this.scheduleSave();
  }
  async undo() {
    if (this.hasEditingNode()) {
      new import_obsidian16.Notice("\u8BF7\u5148\u7ED3\u675F\u7F16\u8F91\u518D\u64A4\u9500");
      return;
    }
    if (this.historyIndex <= 0)
      return;
    this.historyIndex -= 1;
    await this.restoreSnapshot(this.history[this.historyIndex]);
    this.updateHistoryButtons();
  }
  async redo() {
    if (this.hasEditingNode()) {
      new import_obsidian16.Notice("\u8BF7\u5148\u7ED3\u675F\u7F16\u8F91\u518D\u91CD\u505A");
      return;
    }
    if (this.historyIndex >= this.history.length - 1)
      return;
    this.historyIndex += 1;
    await this.restoreSnapshot(this.history[this.historyIndex]);
    this.updateHistoryButtons();
  }
  async restoreSnapshot(snapshot) {
    var _a, _b;
    let next = [];
    let nextEdges = [];
    try {
      const parsed = JSON.parse(snapshot);
      if (Array.isArray(parsed)) {
        next = parsed;
      } else {
        const value = parsed;
        next = (_a = value.nodes) != null ? _a : [];
        nextEdges = (_b = value.edges) != null ? _b : [];
      }
    } catch (error) {
      return;
    }
    this.ensureLayers();
    this.selection.clear();
    this.staleIds.clear();
    const nextIds = new Set(next.map((node2) => node2.id));
    for (const [id, el] of Array.from(this.nodeEls.entries())) {
      if (nextIds.has(id))
        continue;
      el.remove();
      this.nodeEls.delete(id);
    }
    const previousMap = this.nodeMap;
    this.closeEdgeLabelEditor(false);
    this.nodes = next;
    this.edges = nextEdges;
    this.nodeMap = new Map(next.map((node2) => [node2.id, node2]));
    const rebuilds = [];
    for (const node2 of next) {
      const el = this.nodeEls.get(node2.id);
      const previous = previousMap.get(node2.id);
      if (!el || !previous || this.nodeContentChanged(previous, node2)) {
        rebuilds.push(this.renderNode(node2));
        continue;
      }
      el.style.transform = `translate3d(${node2.x}px, ${node2.y}px, 0)`;
      el.style.width = `${node2.width}px`;
      if (node2.height)
        el.style.height = `${node2.height}px`;
      else
        el.style.removeProperty("height");
    }
    try {
      await Promise.all(rebuilds);
    } catch (error) {
      console.error("[Noval-S] node rebuild failed", error);
    }
    this.renderEdges();
    this.updateHint();
    this.updateFrame();
    this.scheduleSave();
  }
  nodeContentChanged(a, b) {
    if (a.type !== b.type)
      return true;
    if (a.type === "text" && b.type === "text")
      return a.text !== b.text;
    if (a.type === "card" && b.type === "card") {
      return a.file !== b.file || a.blockId !== b.blockId;
    }
    if (a.type === "file" && b.type === "file")
      return a.file !== b.file;
    return false;
  }
  deleteSelection() {
    if (this.selection.size === 0)
      return;
    const ids = /* @__PURE__ */ new Set();
    for (const id of this.selection) {
      const el = this.nodeEls.get(id);
      if (el && el.hasClass("noval-editing"))
        continue;
      ids.add(id);
    }
    if (ids.size === 0)
      return;
    this.nodes = this.nodes.filter((node2) => !ids.has(node2.id));
    for (const id of ids) {
      const el = this.nodeEls.get(id);
      if (el)
        el.remove();
      this.nodeEls.delete(id);
      this.nodeMap.delete(id);
      this.staleIds.delete(id);
    }
    this.pruneEdges();
    this.renderEdges();
    this.selection.clear();
    this.updateFrame();
    this.updateHint();
    this.pushHistory();
    this.scheduleSave();
  }
  updateHint() {
    this.hintEl.toggleClass("is-hidden", this.nodes.length > 0);
  }
  /**
   * Drop a node's DOM element and index entry so the next render must build it
   * from scratch, even if an editor happens to still be attached.
   */
  detachNodeElement(nodeId) {
    const el = this.nodeEls.get(nodeId);
    if (!el)
      return;
    el.classList.remove("noval-editing");
    el.remove();
    this.nodeEls.delete(nodeId);
  }
  ensureLayers() {
    if (!this.edgesEl || !this.world.contains(this.edgesEl)) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.classList.add("noval-edges");
      this.world.prepend(svg);
      this.edgesEl = svg;
    }
    if (!this.frameEl || !this.world.contains(this.frameEl)) {
      this.frameEl = this.world.createDiv({ cls: "noval-selection-frame is-hidden" });
    }
  }
  svgNode(tag) {
    return document.createElementNS("http://www.w3.org/2000/svg", tag);
  }
  nodeHeight(node2) {
    var _a, _b, _c;
    return (_c = (_b = (_a = this.nodeEls.get(node2.id)) == null ? void 0 : _a.offsetHeight) != null ? _b : node2.height) != null ? _c : 100;
  }
  /** Where the line leaves a node's box, heading towards `towards`. */
  borderPoint(node2, towards) {
    return this.borderPointAt(
      node2,
      towards.x + towards.width / 2,
      towards.y + this.nodeHeight(towards) / 2
    );
  }
  borderPointAt(node2, tx, ty) {
    const cx = node2.x + node2.width / 2;
    const cy = node2.y + this.nodeHeight(node2) / 2;
    const dx = tx - cx;
    const dy = ty - cy;
    const halfW = node2.width / 2;
    const halfH = this.nodeHeight(node2) / 2;
    const scaleX = Math.abs(dx) < 1e-3 ? Number.POSITIVE_INFINITY : halfW / Math.abs(dx);
    const scaleY = Math.abs(dy) < 1e-3 ? Number.POSITIVE_INFINITY : halfH / Math.abs(dy);
    const scale = Math.min(scaleX, scaleY);
    if (!Number.isFinite(scale))
      return { x: cx, y: cy };
    return { x: cx + dx * scale, y: cy + dy * scale };
  }
  portPoint(node2, side, ratio = 0.5) {
    const height = this.nodeHeight(node2);
    const clamped = Math.min(0.9, Math.max(0.1, ratio));
    switch (side) {
      case "top":
        return { x: node2.x + node2.width * clamped, y: node2.y };
      case "bottom":
        return { x: node2.x + node2.width * clamped, y: node2.y + height };
      case "left":
        return { x: node2.x, y: node2.y + height * clamped };
      default:
        return { x: node2.x + node2.width, y: node2.y + height * clamped };
    }
  }
  sideNormal(side) {
    switch (side) {
      case "top":
        return { x: 0, y: -1 };
      case "bottom":
        return { x: 0, y: 1 };
      case "left":
        return { x: -1, y: 0 };
      default:
        return { x: 1, y: 0 };
    }
  }
  /**
   * Curve that leaves along the side's normal, like the native canvas does.
   * Returns the control points as well as the path: the label, its editor and
   * the style bar all need a point along the same curve, so they resolve it
   * from here instead of each keeping their own idea of "the middle".
   */
  orientedPath(p1, side1, p2, side2) {
    const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const offset = Math.max(28, Math.min(150, dist * 0.35));
    const n1 = this.sideNormal(side1);
    const n2 = this.sideNormal(side2);
    const c1 = { x: p1.x + n1.x * offset, y: p1.y + n1.y * offset };
    const c2 = { x: p2.x + n2.x * offset, y: p2.y + n2.y * offset };
    const curve = { p1, c1, c2, p2 };
    return { ...curve, d: curvePath(curve) };
  }
  /** One edge's geometry, shared by the renderer and the label editor. */
  edgeGeometry(edge) {
    var _a, _b;
    const from = this.nodeMap.get(edge.from);
    const to = this.nodeMap.get(edge.to);
    if (!from || !to)
      return null;
    const fromSide = (_a = edge.fromSide) != null ? _a : this.nearestSide(from, to.x + to.width / 2, to.y);
    const toSide = (_b = edge.toSide) != null ? _b : this.nearestSide(to, from.x + from.width / 2, from.y);
    const start = this.portPoint(from, fromSide);
    const end = this.portPoint(to, toSide);
    return this.orientedPath(start, fromSide, end, toSide);
  }
  /** Stored label, trimmed and capped. Hand-edited files must not throw. */
  edgeLabelOf(edge) {
    const raw = typeof edge.label === "string" ? edge.label.trim() : "";
    return raw.slice(0, EDGE_LABEL_MAX);
  }
  /** What the chip shows: the user's label if present, otherwise the relation
   *  name, so a semantic edge stays readable without opening the editor. */
  edgeDisplayLabel(edge) {
    var _a, _b;
    const label = this.edgeLabelOf(edge);
    if (label)
      return label;
    return edge.relation ? (_b = (_a = EDGE_RELATION_BY_ID.get(edge.relation)) == null ? void 0 : _a.label) != null ? _b : "" : "";
  }
  /** Where the label sits on the line. Missing or out-of-range values in a
   *  hand-edited file fall back to the middle rather than throwing. */
  edgeLabelT(edge) {
    return typeof edge.labelAt === "number" ? clampLabelT(edge.labelAt) : 0.5;
  }
  nearestSide(node2, x, y) {
    const height = this.nodeHeight(node2);
    const cx = node2.x + node2.width / 2;
    const cy = node2.y + height / 2;
    const dx = x - cx;
    const dy = y - cy;
    const nx = Math.abs(dx) / Math.max(1, node2.width / 2);
    const ny = Math.abs(dy) / Math.max(1, height / 2);
    if (nx >= ny)
      return dx >= 0 ? "right" : "left";
    return dy >= 0 ? "bottom" : "top";
  }
  edgePath(p1, p2) {
    const horizontal = Math.abs(p2.x - p1.x) >= Math.abs(p2.y - p1.y);
    if (horizontal) {
      const mx = (p1.x + p2.x) / 2;
      return `M ${p1.x} ${p1.y} C ${mx} ${p1.y}, ${mx} ${p2.y}, ${p2.x} ${p2.y}`;
    }
    const my = (p1.y + p2.y) / 2;
    return `M ${p1.x} ${p1.y} C ${p1.x} ${my}, ${p2.x} ${my}, ${p2.x} ${p2.y}`;
  }
  lineColorOf(color) {
    var _a;
    if (!color)
      return void 0;
    if (color.startsWith("#"))
      return color;
    return (_a = NODE_COLORS.find((item) => item.name === color)) == null ? void 0 : _a.line;
  }
  renderEdges() {
    var _a, _b, _c, _d;
    if (!this.edgesEl || !this.world.contains(this.edgesEl))
      this.ensureLayers();
    const svg = this.edgesEl;
    if (!svg)
      return;
    while (svg.firstChild)
      svg.removeChild(svg.firstChild);
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const node2 of this.nodes) {
      const height = this.nodeHeight(node2);
      minX = Math.min(minX, node2.x);
      minY = Math.min(minY, node2.y);
      maxX = Math.max(maxX, node2.x + node2.width);
      maxY = Math.max(maxY, node2.y + height);
    }
    if (!Number.isFinite(minX)) {
      minX = 0;
      minY = 0;
      maxX = 1;
      maxY = 1;
    }
    const pad2 = 400;
    const vx = minX - pad2;
    const vy = minY - pad2;
    const vw = Math.max(1, maxX - minX + pad2 * 2);
    const vh = Math.max(1, maxY - minY + pad2 * 2);
    svg.setAttribute("viewBox", `${vx} ${vy} ${vw} ${vh}`);
    svg.style.left = `${vx}px`;
    svg.style.top = `${vy}px`;
    svg.style.width = `${vw}px`;
    svg.style.height = `${vh}px`;
    const defs = this.svgNode("defs");
    defs.innerHTML = '<marker id="noval-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="context-stroke"/></marker>';
    svg.appendChild(defs);
    for (const edge of this.edges) {
      const from = this.nodeMap.get(edge.from);
      const to = this.nodeMap.get(edge.to);
      if (!from || !to)
        continue;
      const geometry = this.edgeGeometry(edge);
      if (!geometry)
        continue;
      const d = geometry.d;
      const group = this.svgNode("g");
      group.setAttribute("class", "noval-edge-group");
      group.dataset.edgeId = edge.id;
      if (edge.id === this.selectedEdgeId)
        group.classList.add("is-selected");
      const hit = this.svgNode("path");
      hit.setAttribute("d", d);
      hit.setAttribute("class", "noval-edge-hit");
      const path = this.svgNode("path");
      path.setAttribute("d", d);
      path.setAttribute("class", "noval-edge");
      const relation = edge.relation ? EDGE_RELATION_BY_ID.get(edge.relation) : void 0;
      const style = (_a = edge.style) != null ? _a : relation == null ? void 0 : relation.style;
      path.setAttribute("marker-end", "url(#noval-arrow)");
      if (style === "dashed")
        path.setAttribute("stroke-dasharray", "6 4");
      const stroke = (_b = this.lineColorOf(edge.color)) != null ? _b : this.lineColorOf(relation == null ? void 0 : relation.color);
      if (stroke)
        path.style.stroke = stroke;
      const arrow = (_d = (_c = edge.arrow) != null ? _c : relation == null ? void 0 : relation.arrow) != null ? _d : "target";
      if (arrow === "none") {
        path.removeAttribute("marker-end");
      } else {
        path.setAttribute("marker-end", "url(#noval-arrow)");
      }
      if (arrow === "both") {
        path.setAttribute("marker-start", "url(#noval-arrow)");
      }
      group.appendChild(hit);
      group.appendChild(path);
      this.attachEdgeLabel(group, edge, geometry);
      svg.appendChild(group);
    }
  }
  /**
   * Label chip drawn above the stroke at the label's own point on the line: a
   * rounded plate in the card colour plus a hairline border, so the stroke
   * reads as interrupted behind the text instead of cutting through it. Both
   * shapes live in the edge group, so they scale, pan and get selected along
   * with the line and need no repositioning of their own.
   */
  attachEdgeLabel(group, edge, curve) {
    const stored = this.edgeLabelOf(edge);
    const label = stored || this.edgeDisplayLabel(edge);
    if (!label)
      return;
    const anchor = curvePoint(curve, this.edgeLabelT(edge));
    const text = this.svgNode("text");
    text.setAttribute("class", stored ? "noval-edge-label" : "noval-edge-label is-relation");
    text.setAttribute("x", String(anchor.x));
    text.setAttribute("y", String(anchor.y));
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("dominant-baseline", "central");
    text.style.font = this.labelFont();
    text.textContent = label;
    const width = this.edgeLabelWidth(label) + EDGE_LABEL_PAD_X * 2;
    const chip = this.svgNode("rect");
    chip.setAttribute("class", "noval-edge-label-bg");
    chip.setAttribute("x", String(anchor.x - width / 2));
    chip.setAttribute("y", String(anchor.y - EDGE_LABEL_HEIGHT / 2));
    chip.setAttribute("width", String(width));
    chip.setAttribute("height", String(EDGE_LABEL_HEIGHT));
    chip.setAttribute("rx", String(EDGE_LABEL_RADIUS));
    group.appendChild(chip);
    group.appendChild(text);
  }
  /**
   * Font spec for a label. The interface font comes from the theme, the rest
   * from the constants above, and the result is applied inline — reading it
   * back off the `<text>` element is not an option, because these labels are
   * measured while the group is still detached (and the board is hidden), where
   * `getComputedStyle` returns empty values and any measurement built on it
   * silently falls back to the canvas default.
   */
  labelFont() {
    if (this.labelFontCache)
      return this.labelFontCache;
    const family = window.getComputedStyle(this.root).getPropertyValue("--font-interface").trim() || "sans-serif";
    this.labelFontCache = `500 ${EDGE_LABEL_FONT_SIZE}px ${family}`;
    return this.labelFontCache;
  }
  /**
   * Rendered width of the label, in board units, from canvas metrics.
   * `getBBox()`/`getComputedTextLength()` would be exact but report zero
   * whenever the board is not laid out, so a chip sized from them would
   * collapse to a dot on load and in a background tab.
   */
  edgeLabelWidth(value) {
    if (!this.labelMetrics) {
      this.labelMetrics = document.createElement("canvas").getContext("2d");
      if (this.labelMetrics)
        this.labelMetrics.font = this.labelFont();
    }
    if (!this.labelMetrics)
      return value.length * EDGE_LABEL_FONT_SIZE;
    return this.labelMetrics.measureText(value).width;
  }
  /** Small icon sitting on the top border, so the node type stays readable
   *  even when the content is scaled down to an illegible blur. */
  attachTypeBadge(el, node2) {
    var _a;
    const ext = node2.type === "file" ? ((_a = node2.file.split(".").pop()) != null ? _a : "").toLowerCase() : "";
    let kind = "file";
    let icon = "file";
    if (node2.type === "card") {
      kind = "card";
      icon = "quote";
    } else if (node2.type === "text") {
      kind = node2.sticky ? "sticky" : "text";
      icon = node2.sticky ? "sticky-note" : "type";
    } else if (ext === "md") {
      kind = "note";
      icon = "file-text";
    } else if (IMAGE_EXT2.includes(ext)) {
      kind = "image";
      icon = "image";
    } else if (VIDEO_EXT2.includes(ext)) {
      kind = "video";
      icon = "video";
    }
    const badge = el.createDiv({ cls: "noval-type-badge" });
    badge.dataset.kind = kind;
    (0, import_obsidian16.setIcon)(badge, icon);
  }
  renderGroupBody(el, node2) {
    var _a, _b;
    el.addClass("is-group");
    this.nodeText.set(node2.id, (_a = node2.label) != null ? _a : "");
    const input = document.createElement("input");
    input.className = "noval-group-label";
    input.type = "text";
    input.spellcheck = false;
    input.value = (_b = node2.label) != null ? _b : "\u5206\u7EC4";
    input.addEventListener("pointerdown", (evt) => evt.stopPropagation());
    input.addEventListener("dblclick", (evt) => evt.stopPropagation());
    input.addEventListener("focus", () => input.select());
    let committing = false;
    const commit = () => {
      if (committing)
        return;
      committing = true;
      node2.label = input.value.trim() || "\u5206\u7EC4";
      input.value = node2.label;
      this.pushHistory();
      this.scheduleSave();
      committing = false;
    };
    input.addEventListener("blur", commit);
    input.addEventListener("keydown", (evt) => {
      var _a2;
      evt.stopPropagation();
      if (evt.isComposing)
        return;
      if (evt.key === "Enter") {
        evt.preventDefault();
        input.blur();
      }
      if (evt.key === "Escape") {
        evt.preventDefault();
        input.value = (_a2 = node2.label) != null ? _a2 : "\u5206\u7EC4";
        input.blur();
      }
    });
    el.appendChild(input);
  }
  /** Nodes whose centre falls inside a group's box. Position is the only
   *  membership record, so dragging in and out just works. */
  groupMembers(group) {
    var _a;
    const left = group.x;
    const top = group.y;
    const right = group.x + group.width;
    const bottom = group.y + ((_a = group.height) != null ? _a : 0);
    return this.nodes.filter((node2) => {
      if (node2.id === group.id || node2.type === "group")
        return false;
      const height = this.nodeHeight(node2);
      const cx = node2.x + node2.width / 2;
      const cy = node2.y + height / 2;
      return cx >= left && cx <= right && cy >= top && cy <= bottom;
    });
  }
  /**
   * A group only stores a rectangle, so a selected group must be paired with
   * the nodes it holds. Without this the AI would be handed a bare frame and
   * answer "this group is empty" while four cards sit inside it.
   */
  expandGroups(nodes) {
    const out = [];
    const seen = /* @__PURE__ */ new Set();
    const push = (node2) => {
      if (seen.has(node2.id))
        return;
      seen.add(node2.id);
      out.push(node2);
    };
    for (const node2 of nodes) {
      push(node2);
      if (node2.type !== "group")
        continue;
      for (const member of this.groupMembers(node2))
        push(member);
    }
    return out;
  }
  async createGroupFromSelection() {
    const nodes = this.selectedNodes().filter((node2) => node2.type !== "group");
    if (nodes.length === 0)
      return;
    const box = this.selectionBox(nodes);
    if (!box)
      return;
    const pad2 = 40;
    const group = {
      id: createId(),
      type: "group",
      x: Math.round(box.minX - pad2),
      y: Math.round(box.minY - pad2 - 14),
      width: Math.round(box.maxX - box.minX + pad2 * 2),
      height: Math.round(box.maxY - box.minY + pad2 * 2 + 14),
      label: "\u5206\u7EC4"
    };
    this.nodes.unshift(group);
    this.nodeMap.set(group.id, group);
    await this.renderNode(group);
    this.selection.clear();
    this.selection.add(group.id);
    this.paintSelection();
    this.updateHint();
    this.pushHistory();
    this.scheduleSave();
  }
  async renderNode(node2) {
    const existing = this.nodeEls.get(node2.id);
    if (existing && existing.hasClass("noval-editing"))
      return existing;
    this.staleIds.delete(node2.id);
    const el = this.world.createDiv({ cls: "noval-bnode" });
    el.dataset.nodeId = node2.id;
    el.style.width = `${node2.width}px`;
    if (node2.height)
      el.style.height = `${node2.height}px`;
    el.style.transform = `translate3d(${node2.x}px, ${node2.y}px, 0)`;
    el.toggleClass("is-sticky", node2.type === "text" && Boolean(node2.sticky));
    this.paintColor(el, node2.color);
    for (const dir of ["n", "s", "e", "w", "ne", "nw", "se", "sw"]) {
      const handle = el.createDiv({ cls: "noval-resize-handle" });
      handle.dataset.dir = dir;
    }
    if (node2.type !== "group") {
      for (const side of ["top", "right", "bottom", "left"]) {
        const port = el.createDiv({ cls: `noval-port is-${side}` });
        port.dataset.port = side;
      }
      this.attachTypeBadge(el, node2);
    }
    if (node2.type === "group") {
      this.renderGroupBody(el, node2);
    } else if (node2.type === "text") {
      await this.renderTextBody(el, node2);
    } else if (node2.type === "card") {
      await this.renderCardBody(el, node2);
    } else {
      await this.renderFileBody(el, node2);
    }
    const previous = this.nodeEls.get(node2.id);
    if (node2.type === "group" && this.frameEl) {
      this.world.insertBefore(el, this.frameEl);
    }
    this.nodeEls.set(node2.id, el);
    if (previous && previous !== el)
      previous.remove();
    if (this.aiPanel && this.aiNumberMap.size >= 2 && this.aiNumberMap.has(node2.id)) {
      const badge = el.createDiv({
        cls: "noval-ai-node-number",
        text: this.aiNumberMap.get(node2.id)
      });
      badge.setAttribute("aria-hidden", "true");
      this.aiBadges.set(node2.id, badge);
    }
    this.updateToolbar();
    return el;
  }
  async renderTextBody(el, node2) {
    const body = el.createDiv({ cls: "noval-bnode-body" });
    this.nodeText.set(node2.id, node2.text);
    if (!node2.text.trim())
      return;
    await import_obsidian16.MarkdownRenderer.render(this.app, node2.text, body, "", this);
    this.decorateNumericTags(body);
  }
  async renderCardBody(el, node2) {
    el.addClass("is-card");
    const meta = await readCard(this.app, {
      file: node2.file,
      blockId: node2.blockId,
      linkpath: ""
    });
    const body = el.createDiv({ cls: "noval-bnode-body" });
    if (meta.stale) {
      this.staleIds.add(node2.id);
      body.createDiv({ cls: "noval-bnode-placeholder", text: "\u5361\u7247\u5DF2\u5220\u9664" });
      return;
    }
    this.nodeText.set(node2.id, meta.editable);
    this.nodeMeta.set(node2.id, { date: meta.date, time: meta.time, tags: meta.tags });
    await import_obsidian16.MarkdownRenderer.render(this.app, normalizeTags(meta.body), body, node2.file, this);
    this.decorateNumericTags(body);
    const parts = [];
    if (meta.date)
      parts.push(meta.date.slice(5));
    if (parts.length > 0) {
      el.createDiv({ cls: "noval-bnode-meta", text: parts.join("  ") });
    }
  }
  /**
   * Reads a note for the AI context. Capped so a 300-page note cannot blow up
   * memory; the budget builder trims it further. Frontmatter is dropped since
   * it is metadata, not content.
   */
  async readNoteText(file) {
    const cached = this.noteTextCache.get(file.path);
    if (cached && cached.mtime === file.stat.mtime)
      return cached.text;
    let body = "";
    try {
      body = await this.app.vault.cachedRead(file);
    } catch (error) {
      return file.basename;
    }
    const stripped = body.replace(/^---\n[\s\S]*?\n---\n/, "").trim();
    const text = stripped.length > 1e5 ? `${stripped.slice(0, 1e5)}
\u2026\uFF08\u8D85\u957F\uFF0C\u5DF2\u622A\u65AD\uFF09` : stripped;
    this.noteTextCache.set(file.path, { mtime: file.stat.mtime, text });
    return text;
  }
  async renderFileBody(el, node2) {
    el.addClass("is-file");
    const file = this.app.vault.getAbstractFileByPath(node2.file);
    if (file instanceof import_obsidian16.TFile) {
      const isNote = file.extension.toLowerCase() === "md";
      this.nodeText.set(node2.id, isNote ? await this.readNoteText(file) : file.basename);
    }
    if (!(file instanceof import_obsidian16.TFile)) {
      this.staleIds.add(node2.id);
      el.createDiv({ cls: "noval-bnode-placeholder", text: "\u6587\u4EF6\u7F3A\u5931" });
      return;
    }
    const src = this.app.vault.getResourcePath(file);
    const ext = file.extension.toLowerCase();
    if (ext === "md") {
      el.addClass("is-doc-text");
      el.createDiv({ cls: "noval-bnode-doc-head", text: file.basename });
      const body = el.createDiv({ cls: "noval-bnode-body noval-bnode-doc-body" });
      let content = "";
      try {
        content = await this.app.vault.cachedRead(file);
      } catch (error) {
        content = "";
      }
      if (content.trim()) {
        await import_obsidian16.MarkdownRenderer.render(this.app, content, body, file.path, this);
        this.decorateNumericTags(body);
      } else {
        body.createDiv({ cls: "noval-bnode-placeholder", text: "\u7A7A\u7B14\u8BB0" });
      }
      return;
    }
    if (IMAGE_EXT2.includes(ext)) {
      const img = el.createEl("img", { cls: "noval-bnode-media is-loading" });
      img.draggable = false;
      const reveal = () => img.removeClass("is-loading");
      img.addEventListener("load", reveal);
      img.addEventListener("error", reveal);
      img.src = src;
      if (img.complete)
        reveal();
      return;
    }
    if (ext === "pdf") {
      const embed = el.createEl("embed", { cls: "noval-bnode-media" });
      embed.setAttribute("src", src);
      embed.setAttribute("type", "application/pdf");
      return;
    }
    if (VIDEO_EXT2.includes(ext)) {
      const video = el.createEl("video", { cls: "noval-bnode-media is-loading" });
      const revealVideo = () => video.removeClass("is-loading");
      video.addEventListener("loadeddata", revealVideo);
      video.addEventListener("error", revealVideo);
      video.src = src;
      video.muted = true;
      video.preload = "metadata";
      const play = el.createDiv({ cls: "noval-bnode-play" });
      play.addEventListener("pointerdown", (evt) => evt.stopPropagation());
      play.addEventListener("click", (evt) => {
        evt.stopPropagation();
        play.addClass("is-hidden");
        el.addClass("is-playing");
        video.controls = true;
        video.muted = false;
        void video.play();
      });
      return;
    }
    const audio = el.createEl("audio", { cls: "noval-bnode-media" });
    audio.src = src;
    audio.controls = false;
    const audioPlay = el.createDiv({ cls: "noval-bnode-play" });
    audioPlay.addEventListener("pointerdown", (evt) => evt.stopPropagation());
    audioPlay.addEventListener("click", (evt) => {
      evt.stopPropagation();
      this.openMedia(node2.file);
    });
  }
  /**
   * Obsidian only treats a tag as such when it contains a non-digit character,
   * so `#09` renders as plain text. Numbered tags are common in this workflow,
   * so wrap them in the tag element after rendering. Code, links and existing
   * tags are left alone.
   */
  decorateNumericTags(container) {
    var _a, _b;
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
      acceptNode: (node2) => {
        var _a2;
        const parent = node2.parentElement;
        if (!parent)
          return NodeFilter.FILTER_REJECT;
        if (parent.closest("code, pre, a, .tag"))
          return NodeFilter.FILTER_REJECT;
        return /(^|\s)#\d+\b/.test((_a2 = node2.nodeValue) != null ? _a2 : "") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    const targets = [];
    let current = walker.nextNode();
    while (current) {
      targets.push(current);
      current = walker.nextNode();
    }
    for (const textNode of targets) {
      const text = (_a = textNode.nodeValue) != null ? _a : "";
      const fragment = document.createDocumentFragment();
      const pattern = /(^|\s)(#\d+)\b/g;
      let last = 0;
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const start = match.index + match[1].length;
        if (start > last) {
          fragment.appendChild(document.createTextNode(text.slice(last, start)));
        }
        const tag = document.createElement("a");
        tag.className = "tag";
        tag.textContent = match[2];
        tag.setAttribute("href", match[2]);
        tag.addEventListener("click", (evt) => evt.preventDefault());
        fragment.appendChild(tag);
        last = start + match[2].length;
      }
      if (last === 0)
        continue;
      if (last < text.length) {
        fragment.appendChild(document.createTextNode(text.slice(last)));
      }
      (_b = textNode.parentNode) == null ? void 0 : _b.replaceChild(fragment, textNode);
    }
  }
  applyTransform() {
    this.world.style.transform = `translate(${this.tx}px, ${this.ty}px) scale(${this.scale})`;
    const gridSize = Math.max(MIN_GRID, GRID * this.scale);
    this.root.style.backgroundSize = `${gridSize}px ${gridSize}px`;
    this.root.style.backgroundPosition = `${this.tx}px ${this.ty}px`;
    this.zoomEl.setText(`${Math.round(this.scale * 100)}%`);
    this.updateToolbar();
    this.updateEdgeBar();
    this.syncEdgeLabelEditor();
    this.updateMinimap();
  }
  toWorld(clientX, clientY) {
    const rect = this.root.getBoundingClientRect();
    return {
      x: (clientX - rect.left - this.tx) / this.scale,
      y: (clientY - rect.top - this.ty) / this.scale
    };
  }
  zoomBy(factor) {
    const rect = this.root.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const next = Math.max(MIN_SCALE, Math.min(MAX_SCALE, this.scale * factor));
    if (next === this.scale)
      return;
    const ratio = next / this.scale;
    this.tx = cx - (cx - this.tx) * ratio;
    this.ty = cy - (cy - this.ty) * ratio;
    this.scale = next;
    this.applyTransform();
    this.scheduleSave();
  }
  showBoardMenu(evt) {
    var _a;
    const menu = new import_obsidian16.Menu();
    const issueCount = scanBoard(this.doctorInput()).length;
    menu.addItem(
      (item) => item.setTitle("\u67E5\u627E\u8282\u70B9").setIcon("search").onClick(() => this.openNodeSearch())
    );
    menu.addSeparator();
    menu.addItem(
      (item) => item.setTitle(issueCount > 0 ? `\u767D\u677F\u4F53\u68C0\uFF08${issueCount}\uFF09` : "\u767D\u677F\u4F53\u68C0").setIcon("stethoscope").onClick(() => this.openBoardDoctor())
    );
    const rect = (_a = this.moreBtn) == null ? void 0 : _a.getBoundingClientRect();
    if (rect) {
      menu.showAtPosition({ x: rect.left, y: rect.bottom });
      const dom = menu.dom;
      if (dom) {
        const mw = dom.offsetWidth;
        const vw = window.innerWidth;
        let left = rect.left;
        if (left + mw > vw - 4)
          left = Math.max(4, rect.right - mw);
        dom.style.left = `${Math.round(left)}px`;
        dom.style.top = `${Math.round(rect.bottom)}px`;
      }
    } else {
      menu.showAtMouseEvent(evt);
    }
  }
  /** Snapshot for the read-only scan. Reuses the view's own maps and caches. */
  doctorInput() {
    return {
      nodes: this.nodes,
      edges: this.edges,
      staleIds: this.staleIds,
      textOf: (node2) => {
        var _a;
        return (_a = this.nodeText.get(node2.id)) != null ? _a : node2.type === "text" ? node2.text : "";
      },
      heightOf: (node2) => this.nodeHeight(node2),
      memberIdsOf: (group) => this.groupMembers(group).map((member) => member.id)
    };
  }
  /** Opens the health report. Scanning is read-only; nothing is applied here. */
  openBoardDoctor() {
    var _a;
    const issues = scanBoard(this.doctorInput());
    const actions = {
      locate: (issue) => this.locateDoctorIssue(issue),
      removeNode: (id) => this.confirmDoctorRemoveNode(id),
      removeEdge: (id) => this.confirmDoctorRemoveEdge(id),
      addLabel: (id) => {
        var _a2;
        if (!this.centerOnEdge(id))
          return;
        (_a2 = this.doctorModal) == null ? void 0 : _a2.close();
        this.doctorModal = null;
        window.setTimeout(() => this.openEdgeLabelEditor(id), 0);
      },
      rescan: () => this.openBoardDoctor(),
      offset: () => ({ ...this.doctorOffset }),
      moved: (offset) => {
        this.doctorOffset = { ...offset };
      }
    };
    (_a = this.doctorModal) == null ? void 0 : _a.close();
    this.doctorModal = new BoardDoctorModal(this.app, issues, actions);
    this.doctorModal.open();
  }
  /** Read-only reference for the gestures available inside this board. */
  openBoardHelp() {
    var _a;
    (_a = this.helpModal) == null ? void 0 : _a.close();
    this.helpModal = new ShortcutHelpModal(this.app);
    this.helpModal.open();
  }
  /** Jump to the subject of a finding without changing any board data. */
  locateDoctorIssue(issue) {
    const firstId = issue.nodeIds[0];
    if (firstId) {
      const node2 = this.nodeMap.get(firstId);
      if (node2) {
        this.centerOnNode(node2);
        return;
      }
    }
    if (!issue.edgeId)
      return;
    this.centerOnEdge(issue.edgeId);
  }
  /**
   * Centre and select a connection. Shared by the report's "定位" and by
   * "添加标签", so the inline editor always opens where the user can see it.
   */
  centerOnEdge(edgeId) {
    const edge = this.edges.find((item) => item.id === edgeId);
    if (!edge)
      return false;
    this.selectedEdgeId = edge.id;
    this.selection.clear();
    this.paintSelection();
    this.paintEdgeSelection();
    this.updateEdgeBar();
    const curve = this.edgeGeometry(edge);
    if (curve) {
      const anchor = curvePoint(curve, this.edgeLabelT(edge));
      const rect = this.root.getBoundingClientRect();
      this.tx = rect.width / 2 - anchor.x * this.scale;
      this.ty = rect.height / 2 - anchor.y * this.scale;
      this.applyTransform();
      this.scheduleSave();
    }
    return true;
  }
  confirmDoctorRemoveNode(nodeId) {
    var _a;
    const node2 = this.nodeMap.get(nodeId);
    if (!node2)
      return;
    if ((_a = this.nodeEls.get(nodeId)) == null ? void 0 : _a.hasClass("noval-editing")) {
      new import_obsidian16.Notice("\u8BF7\u5148\u7ED3\u675F\u8FD9\u5F20\u5361\u7247\u7684\u7F16\u8F91\u518D\u79FB\u9664");
      return;
    }
    new ConfirmModal(
      this.app,
      "\u79FB\u9664\u8FD9\u4E2A\u8282\u70B9\uFF1F",
      `\u5C06\u4ECE\u767D\u677F\u79FB\u9664\u300C${doctorNodeName(node2)}\u300D\uFF0C\u76F8\u5173\u8FDE\u7EBF\u4E00\u5E76\u6E05\u9664\u3002\u6E90\u7B14\u8BB0\u4E0D\u4F1A\u88AB\u4FEE\u6539\uFF0C\u53EF\u6309 Ctrl+Z \u64A4\u9500\u3002`,
      "\u79FB\u9664\u8282\u70B9",
      () => {
        this.selection.clear();
        this.selection.add(nodeId);
        this.deleteSelection();
        new import_obsidian16.Notice("\u5DF2\u79FB\u9664\u8282\u70B9\uFF0C\u53EF\u6309 Ctrl+Z \u64A4\u9500");
        this.openBoardDoctor();
      }
    ).open();
  }
  confirmDoctorRemoveEdge(edgeId) {
    const edge = this.edges.find((item) => item.id === edgeId);
    if (!edge)
      return;
    new ConfirmModal(
      this.app,
      "\u5220\u9664\u8FD9\u6761\u8FDE\u7EBF\uFF1F",
      "\u53EA\u5220\u9664\u8FD9\u6761\u8FDE\u7EBF\uFF0C\u8282\u70B9\u4E0D\u53D7\u5F71\u54CD\uFF0C\u53EF\u6309 Ctrl+Z \u64A4\u9500\u3002",
      "\u5220\u9664\u8FDE\u7EBF",
      () => {
        this.selectedEdgeId = edgeId;
        this.deleteSelectedEdge();
        new import_obsidian16.Notice("\u5DF2\u5220\u9664\u8FDE\u7EBF\uFF0C\u53EF\u6309 Ctrl+Z \u64A4\u9500");
        this.openBoardDoctor();
      }
    ).open();
  }
  /**
   * Drops connections whose endpoints no longer exist. Both delete paths call
   * this, so a removed node never leaves a dangling line behind.
   */
  pruneEdges() {
    const before = this.edges.length;
    this.edges = this.edges.filter(
      (edge) => this.nodeMap.has(edge.from) && this.nodeMap.has(edge.to)
    );
    if (this.edges.length === before)
      return;
    if (this.selectedEdgeId && !this.edges.some((edge) => edge.id === this.selectedEdgeId)) {
      this.selectedEdgeId = null;
      this.updateEdgeBar();
    }
    const editor = this.edgeLabelEditor;
    if (editor && !this.edges.some((edge) => edge.id === editor.edgeId)) {
      this.closeEdgeLabelEditor(false);
    }
  }
  updateHistoryButtons() {
    if (this.undoBtn)
      this.undoBtn.disabled = this.historyIndex <= 0;
    if (this.redoBtn)
      this.redoBtn.disabled = this.historyIndex >= this.history.length - 1;
  }
  fitToContent() {
    var _a;
    if (this.nodes.length === 0) {
      const empty = this.root.getBoundingClientRect();
      this.scale = 1;
      this.tx = empty.width / 2;
      this.ty = empty.height / 2;
      this.applyTransform();
      return;
    }
    const rect = this.root.getBoundingClientRect();
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const node2 of this.nodes) {
      const el = this.nodeEls.get(node2.id);
      const height2 = (_a = el == null ? void 0 : el.offsetHeight) != null ? _a : 120;
      minX = Math.min(minX, node2.x);
      minY = Math.min(minY, node2.y);
      maxX = Math.max(maxX, node2.x + node2.width);
      maxY = Math.max(maxY, node2.y + height2);
    }
    const width = Math.max(1, maxX - minX);
    const height = Math.max(1, maxY - minY);
    const scale = Math.min((rect.width - 120) / width, (rect.height - 120) / height, 1.2);
    this.scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale));
    this.tx = rect.width / 2 - (minX + width / 2) * this.scale;
    this.ty = rect.height / 2 - (minY + height / 2) * this.scale;
    this.applyTransform();
  }
  /**
   * Hit test for the native scrollbar. Everything here is in screen pixels:
   * getBoundingClientRect() already includes the board's zoom transform, so it
   * must NOT be compared with clientWidth/offsetWidth (unscaled CSS pixels).
   */
  isOnScrollbar(body, clientX) {
    const cssWidth = body.offsetWidth;
    const barCss = cssWidth - body.clientWidth;
    if (barCss <= 0)
      return false;
    const rect = body.getBoundingClientRect();
    if (rect.width <= 0 || cssWidth <= 0)
      return false;
    const scale = rect.width / cssWidth;
    const barScreen = barCss * scale;
    return clientX - rect.left >= rect.width - barScreen;
  }
  startResize(evt, nodeId, dir) {
    const node2 = this.nodeMap.get(nodeId);
    const el = this.nodeEls.get(nodeId);
    if (!node2 || !el)
      return;
    evt.preventDefault();
    evt.stopPropagation();
    this.dragMoved = false;
    this.drag = {
      type: "resize",
      pointerId: evt.pointerId,
      nodeId,
      dir,
      startX: evt.clientX,
      startY: evt.clientY,
      start: { x: node2.x, y: node2.y, width: node2.width, height: el.offsetHeight }
    };
    this.root.setPointerCapture(evt.pointerId);
    this.root.addClass("is-resizing");
  }
  /** Node whose box is within `slack` world units of the point. */
  nodeNear(x, y, slack) {
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      const node2 = this.nodes[i];
      const height = this.nodeHeight(node2);
      if (x >= node2.x - slack && x <= node2.x + node2.width + slack && y >= node2.y - slack && y <= node2.y + height + slack) {
        return node2;
      }
    }
    return null;
  }
  closeSearchPanel() {
    var _a;
    if (this.searchOutside) {
      document.removeEventListener("mousedown", this.searchOutside, true);
      this.searchOutside = null;
    }
    (_a = this.searchPanel) == null ? void 0 : _a.remove();
    this.searchPanel = null;
  }
  centerOnNode(node2) {
    const rect = this.root.getBoundingClientRect();
    const height = this.nodeHeight(node2);
    const fit = rect.width * 0.33 / Math.max(1, node2.width);
    this.scale = Math.max(0.6, Math.min(1.1, fit));
    this.tx = rect.width / 2 - (node2.x + node2.width / 2) * this.scale;
    this.ty = rect.height / 2 - (node2.y + height / 2) * this.scale;
    this.applyTransform();
    this.scheduleSave();
    this.selection.clear();
    this.selection.add(node2.id);
    this.paintSelection();
    const el = this.nodeEls.get(node2.id);
    if (!el)
      return;
    for (const [id, other] of this.nodeEls) {
      other.toggleClass("is-dimmed", id !== node2.id);
    }
    this.root.addClass("is-focusing");
    el.addClass("is-flash");
    window.setTimeout(() => {
      el.removeClass("is-flash");
      this.root.removeClass("is-focusing");
      for (const other of this.nodeEls.values())
        other.removeClass("is-dimmed");
    }, 1600);
  }
  closeAiPanel() {
    var _a;
    this.closeHistoryPop();
    if (this.aiOutside) {
      document.removeEventListener("mousedown", this.aiOutside, true);
      this.aiOutside = null;
    }
    this.clearNodeNumbers();
    (_a = this.aiPanel) == null ? void 0 : _a.remove();
    this.aiPanel = null;
  }
  /**
   * Maps board nodes to the plain data the budget builder understands. Node
   * types live here, token math lives in ai/context.ts — adding a node type
   * only touches this function.
   */
  contextInput(nodes) {
    var _a, _b, _c, _d, _e, _f;
    const present = new Set(nodes.map((node2) => node2.id));
    const inputs = [];
    const groups = [];
    for (const node2 of nodes) {
      if (node2.type === "group") {
        const members = this.groupMembers(node2).filter((member) => present.has(member.id));
        groups.push({
          id: node2.id,
          label: (_a = node2.label) != null ? _a : "\u672A\u547D\u540D",
          memberIds: members.map((member) => member.id)
        });
        continue;
      }
      const meta = this.nodeMeta.get(node2.id);
      const text = (_b = this.nodeText.get(node2.id)) != null ? _b : "";
      if (node2.type === "file") {
        const ext = (_d = (_c = node2.file.split(".").pop()) == null ? void 0 : _c.toLowerCase()) != null ? _d : "";
        const isNote = ext === "md" || ext === "markdown";
        const name = (_e = node2.file.split("/").pop()) != null ? _e : node2.file;
        inputs.push({
          id: node2.id,
          kind: isNote ? "note" : "file",
          label: name.replace(/\.md$/i, ""),
          text: isNote ? text : "",
          readable: isNote,
          mediaKind: isNote ? void 0 : mediaLabel(ext),
          path: node2.file
        });
        continue;
      }
      const kind = node2.type === "card" ? "card" : "text";
      const firstLine = (_f = text.split("\n").find((line) => line.trim())) != null ? _f : "";
      inputs.push({
        id: node2.id,
        kind,
        label: firstLine.trim().slice(0, 24) || (kind === "card" ? "\u5361\u7247" : "\u6587\u672C"),
        text,
        readable: true,
        meta: meta ? { date: meta.date, time: meta.time, tags: meta.tags } : void 0,
        color: "color" in node2 ? node2.color : void 0
      });
    }
    const edges = this.edges.filter((edge) => present.has(edge.from) && present.has(edge.to)).map((edge) => {
      var _a2;
      return {
        from: edge.from,
        to: edge.to,
        label: edge.label,
        relation: edge.relation ? (_a2 = EDGE_RELATION_BY_ID.get(edge.relation)) == null ? void 0 : _a2.label : void 0
      };
    });
    return { nodes: inputs, groups, edges };
  }
  /** Tokens available for board content: window minus answer minus safety. */
  inputBudget(profile) {
    var _a, _b, _c, _d;
    const policy = this.plugin.settings.ai.policy;
    const window2 = (_b = (_a = profile == null ? void 0 : profile.capability) == null ? void 0 : _a.contextWindow) != null ? _b : 128e3;
    const output = (_d = (_c = profile == null ? void 0 : profile.capability) == null ? void 0 : _c.maxOutput) != null ? _d : 8192;
    return Math.max(2e3, window2 - output - policy.safetyTokens);
  }
  /**
   * Rebuilds the cached board prefix. Only re-runs when the selection or the
   * node text actually changed, so the cache marker keeps hitting between
   * turns. `force` is used after an edit or when the model profile changes.
   */
  ensureSystem(profile, force = false) {
    const nodeKey = this.aiTargets.map((node2) => {
      var _a;
      const text = (_a = this.nodeText.get(node2.id)) != null ? _a : "";
      return `${node2.id}:${node2.type}:${text.length}:${"label" in node2 ? node2.label : ""}`;
    }).join("|");
    const targetIds = new Set(this.aiTargets.map((node2) => node2.id));
    const edgeKey = this.edges.filter((edge) => targetIds.has(edge.from) && targetIds.has(edge.to)).map((edge) => {
      var _a;
      return `${edge.from}>${edge.to}:${(_a = edge.label) != null ? _a : ""}`;
    }).join("|");
    const key = `${nodeKey}#${edgeKey}`;
    if (!force && key === this.aiSystemKey && this.aiSystem.length > 0)
      return;
    const policy = this.plugin.settings.ai.policy;
    const result = buildBoardContext(
      this.contextInput(this.aiTargets),
      this.inputBudget(profile),
      policy
    );
    this.aiManifest = result.manifest;
    this.aiNumberMap = new Map(
      result.manifest.nodes.map((node2) => [node2.tag, node2.id])
    );
    this.aiSystemKey = key;
    this.aiSystem = [
      { text: AI_ROLE_PROMPT },
      { text: `\u3010\u767D\u677F\u5185\u5BB9\u3011
${result.text}`, cache: true }
    ];
    const missing = this.aiTargets.filter(
      (node2) => {
        var _a;
        return node2.type === "file" && node2.file.toLowerCase().endsWith(".md") && !((_a = this.nodeText.get(node2.id)) != null ? _a : "").trim();
      }
    );
    if (missing.length > 0 && !this.aiNotesLoading) {
      this.aiNotesLoading = true;
      void Promise.all(
        missing.map(async (node2) => {
          if (node2.type !== "file")
            return;
          const file = this.app.vault.getAbstractFileByPath(node2.file);
          if (!(file instanceof import_obsidian16.TFile))
            return;
          this.nodeText.set(node2.id, await this.readNoteText(file));
        })
      ).then(() => {
        this.aiNotesLoading = false;
        this.ensureSystem(profile, true);
        this.applyNodeNumbers();
      });
    }
  }
  /**
   * Number badges are decoration only: they live on the node element, never in
   * the board JSON, and disappear when the AI panel closes.
   */
  applyNodeNumbers() {
    this.clearNodeNumbers();
    if (this.aiNumberMap.size < 2)
      return;
    for (const [tag, nodeId] of this.aiNumberMap) {
      const el = this.nodeEls.get(nodeId);
      if (!el || el.querySelector(":scope > .noval-ai-node-number"))
        continue;
      const badge = el.createDiv({ cls: "noval-ai-node-number", text: tag });
      badge.setAttribute("aria-hidden", "true");
      this.aiBadges.set(nodeId, badge);
    }
  }
  clearNodeNumbers() {
    for (const badge of this.aiBadges.values())
      badge.remove();
    this.aiBadges.clear();
  }
  historyTokens() {
    return this.aiHistory.reduce((sum, message) => sum + estimateTokens(message.content), 0);
  }
  /** Profile setting wins; otherwise the global default; otherwise vendor. */
  resolveThinking(profile) {
    var _a;
    const mode = (_a = profile == null ? void 0 : profile.thinking) != null ? _a : this.plugin.settings.ai.thinking;
    return mode === "on" || mode === "off" ? mode : "auto";
  }
  /**
   * Collapses early turns into one summary, keeping the last two exchanges raw.
   * Only history is compressed — the board prefix lives in `aiSystem` and is
   * never summarised, so the material stays intact however long the chat runs.
   */
  async compactHistory(profile) {
    var _a, _b;
    const budget = this.inputBudget(profile);
    const threshold = Math.max(2e3, Math.floor(budget * 0.35));
    if (this.aiHistory.length <= 4 || this.historyTokens() <= threshold)
      return;
    const recent = this.aiHistory.slice(-4);
    const older = this.aiHistory.slice(0, -4);
    const transcript = older.map((message) => `${message.role === "user" ? "\u7528\u6237" : "\u52A9\u624B"}\uFF1A${message.content}`).join("\n\n");
    let summary = "";
    try {
      const result = await ((_a = this.aiProvider) == null ? void 0 : _a.complete(
        [
          {
            role: "user",
            content: `\u8BF7\u628A\u4E0B\u9762\u8FD9\u6BB5\u5BF9\u8BDD\u538B\u7F29\u6210\u8981\u70B9\uFF0C\u4FDD\u7559\u7ED3\u8BBA\u3001\u5224\u65AD\u3001\u7528\u6237\u610F\u56FE\u548C\u672A\u89E3\u51B3\u7684\u95EE\u9898\uFF0C\u53BB\u6389\u8FC7\u7A0B\u63CF\u8FF0\u4E0E\u91CD\u590D\u5185\u5BB9\uFF1A

${transcript}`
          }
        ],
        {
          system: "\u4F60\u662F\u5BF9\u8BDD\u6458\u8981\u52A9\u624B\u3002\u53EA\u8F93\u51FA\u6458\u8981\u6B63\u6587\uFF0C\u4E0D\u8981\u5BD2\u6684\uFF0C\u4E0D\u8981\u6807\u9898\u3002",
          maxTokens: 800,
          thinking: "off",
          cache: false
        }
      ));
      summary = (_b = result == null ? void 0 : result.text) != null ? _b : "";
    } catch (error) {
      return;
    }
    if (!summary.trim())
      return;
    const block = `\u3010\u6B64\u524D\u5BF9\u8BDD\u6458\u8981\u3011
${summary.trim()}`;
    const head = recent[0];
    this.aiHistory = head.role === "user" ? [{ role: "user", content: `${block}

${head.content}` }, ...recent.slice(1)] : [{ role: "user", content: block }, ...recent];
    new import_obsidian16.Notice("\u5BF9\u8BDD\u8F83\u957F\uFF0C\u65E9\u671F\u7684\u5F80\u6765\u5DF2\u538B\u7F29\u4E3A\u6458\u8981\uFF08\u767D\u677F\u5185\u5BB9\u4E0D\u53D7\u5F71\u54CD\uFF09");
  }
  openAIPanel() {
    var _a;
    this.closeAiPanel();
    const profile = activeProfile(this.plugin.settings.ai);
    const provider = createProvider(profile);
    if (!this.plugin.settings.ai.enabled || !provider.configured) {
      new import_obsidian16.Notice("\u8BF7\u5148\u5728\u8BBE\u7F6E\u4E2D\u542F\u7528 AI \u5E76\u6DFB\u52A0\u4E00\u4E2A\u6A21\u578B\u914D\u7F6E");
      return;
    }
    const selected = this.selectedNodes();
    const expanded = selected.length > 0 ? this.expandGroups(selected) : [];
    const contentNodes = expanded.filter((node2) => node2.type !== "group");
    if (selected.length > 0 && contentNodes.length === 0) {
      new import_obsidian16.Notice("\u9009\u4E2D\u7684\u5206\u7EC4\u91CC\u8FD8\u6CA1\u6709\u5185\u5BB9\uFF0C\u5148\u628A\u5361\u7247\u653E\u8FDB\u53BB\u518D\u5206\u6790");
      return;
    }
    const targets = expanded.length > 0 ? expanded : this.nodes.slice(0, 200);
    if (targets.length === 0) {
      new import_obsidian16.Notice("\u767D\u677F\u4E0A\u8FD8\u6CA1\u6709\u8282\u70B9");
      return;
    }
    const targetCount = targets.filter((node2) => node2.type !== "group").length || targets.length;
    this.aiProvider = provider;
    this.aiTargets = targets;
    this.aiHistory = [];
    this.aiSystem = [];
    this.aiSystemKey = "";
    this.aiManifest = null;
    this.aiAnswers = [];
    this.aiSnapshots = [];
    this.aiPicked = /* @__PURE__ */ new Set();
    this.aiBusy = false;
    this.aiConversationId = null;
    this.aiExpanded = false;
    this.ensureSystem(profile, true);
    this.applyNodeNumbers();
    const rect = this.root.getBoundingClientRect();
    const box = this.selectionBox(targets);
    const panel = this.root.createDiv({ cls: "noval-ai-panel" });
    this.aiPanel = panel;
    panel.addEventListener("pointerdown", (evt) => evt.stopPropagation());
    panel.addEventListener("dblclick", (evt) => evt.stopPropagation());
    const head = panel.createDiv({ cls: "noval-ai-head" });
    const headIcon = head.createDiv({ cls: "noval-ai-head-icon" });
    (0, import_obsidian16.setIcon)(headIcon, "sparkles");
    head.createDiv({
      cls: "noval-ai-head-title",
      text: `${selected.length > 0 ? "\u5206\u6790\u9009\u4E2D\u7684" : "\u5206\u6790\u5168\u90E8"} ${targetCount} \u4E2A\u8282\u70B9`
    });
    head.createDiv({ cls: "noval-ai-head-model", text: (_a = profile == null ? void 0 : profile.name) != null ? _a : "" });
    head.createDiv({ cls: "noval-ai-head-spacer" });
    const newBtn = head.createEl("button", {
      cls: "noval-ai-head-btn",
      attr: { "aria-label": "\u65B0\u5BF9\u8BDD" }
    });
    (0, import_obsidian16.setIcon)(newBtn, "square-pen");
    const historyBtn = head.createEl("button", {
      cls: "noval-ai-head-btn",
      attr: { "aria-label": "\u5386\u53F2\u5BF9\u8BDD" }
    });
    (0, import_obsidian16.setIcon)(historyBtn, "history");
    const expandBtn = head.createEl("button", {
      cls: "noval-ai-head-btn",
      attr: { "aria-label": "\u5C55\u5F00" }
    });
    (0, import_obsidian16.setIcon)(expandBtn, "maximize-2");
    const closeBtn = head.createEl("button", {
      cls: "noval-ai-head-btn",
      attr: { "aria-label": "\u5173\u95ED" }
    });
    (0, import_obsidian16.setIcon)(closeBtn, "x");
    const stream = panel.createDiv({ cls: "noval-ai-stream" });
    const dock = panel.createDiv({ cls: "noval-ai-dock" });
    const compose = dock.createDiv({ cls: "noval-ai-compose" });
    const input = compose.createEl("input", {
      cls: "noval-ai-input",
      attr: { type: "text", placeholder: "\u95EE\u70B9\u4EC0\u4E48\uFF0C\u6216\u7EE7\u7EED\u8FFD\u95EE\u2026" }
    });
    const sendBtn = compose.createEl("button", {
      cls: "noval-ai-send",
      attr: { "aria-label": "\u53D1\u9001" }
    });
    (0, import_obsidian16.setIcon)(sendBtn, "arrow-up");
    const actions = dock.createDiv({ cls: "noval-ai-actions" });
    const insertBtn = actions.createEl("button", {
      cls: "noval-ai-btn is-primary",
      text: "\u63D2\u5165\u4E3A\u65B0\u8282\u70B9"
    });
    const overwriteBtn = actions.createEl("button", { cls: "noval-ai-btn", text: "\u8986\u76D6\u539F\u8282\u70B9" });
    const noteBtn = actions.createEl("button", { cls: "noval-ai-btn", text: "\u5B58\u4E3A\u7B14\u8BB0" });
    insertBtn.disabled = true;
    noteBtn.disabled = true;
    const single = targets.length === 1 ? targets[0] : null;
    const overwriteTarget = single && (single.type === "text" || single.type === "card" || single.type === "file" && single.file.toLowerCase().endsWith(".md")) ? single : null;
    if (!overwriteTarget) {
      overwriteBtn.addClass("is-hidden");
    } else {
      overwriteBtn.disabled = true;
    }
    const syncActions = () => {
      const has = this.aiPicked.size > 0 && !this.aiBusy;
      insertBtn.disabled = !has;
      noteBtn.disabled = !has;
      if (overwriteTarget)
        overwriteBtn.disabled = !has;
      const count2 = this.aiPicked.size;
      insertBtn.setText(count2 > 1 ? `\u63D2\u5165\u4E3A\u65B0\u8282\u70B9\uFF08${count2} \u6761\uFF09` : "\u63D2\u5165\u4E3A\u65B0\u8282\u70B9");
      noteBtn.setText(count2 > 1 ? `\u5B58\u4E3A\u7B14\u8BB0\uFF08${count2} \u6761\uFF09` : "\u5B58\u4E3A\u7B14\u8BB0");
      if (overwriteTarget) {
        overwriteBtn.setText(count2 > 1 ? `\u8986\u76D6\u539F\u8282\u70B9\uFF08${count2} \u6761\uFF09` : "\u8986\u76D6\u539F\u8282\u70B9");
      }
    };
    syncActions();
    let dragStart = null;
    head.addEventListener("pointerdown", (evt) => {
      if (evt.target.closest("button"))
        return;
      if (this.aiExpanded)
        return;
      dragStart = {
        x: evt.clientX,
        y: evt.clientY,
        left: panel.offsetLeft,
        top: panel.offsetTop
      };
      head.setPointerCapture(evt.pointerId);
      panel.addClass("is-dragging");
    });
    head.addEventListener("pointermove", (evt) => {
      if (!dragStart)
        return;
      panel.style.left = `${Math.round(dragStart.left + evt.clientX - dragStart.x)}px`;
      panel.style.top = `${Math.round(dragStart.top + evt.clientY - dragStart.y)}px`;
    });
    const endDrag = (evt) => {
      if (!dragStart)
        return;
      dragStart = null;
      panel.removeClass("is-dragging");
      try {
        head.releasePointerCapture(evt.pointerId);
      } catch (error) {
      }
    };
    head.addEventListener("pointerup", endDrag);
    head.addEventListener("pointercancel", endDrag);
    const place = () => {
      if (this.aiExpanded) {
        panel.style.left = `${Math.round(rect.width * 0.1)}px`;
        panel.style.top = `${Math.round(rect.height * 0.06)}px`;
        return;
      }
      const panelWidth = 580;
      const screenLeft = box ? box.minX * this.scale + this.tx : rect.width / 2;
      const screenTop = box ? box.minY * this.scale + this.ty : rect.height / 2;
      const boxWidth = box ? (box.maxX - box.minX) * this.scale : 0;
      let left = screenLeft + (boxWidth - panelWidth) / 2;
      left = Math.max(8, Math.min(left, rect.width - panelWidth - 8));
      let top = screenTop - 6;
      top = Math.max(8, Math.min(top, rect.height - 560));
      panel.style.left = `${Math.round(left)}px`;
      panel.style.top = `${Math.round(top)}px`;
    };
    place();
    const scrollDown = () => {
      stream.scrollTop = stream.scrollHeight;
    };
    const addUserBubble = (text) => {
      const row = stream.createDiv({ cls: "noval-ai-msg is-user" });
      row.createDiv({ cls: "noval-ai-bubble", text });
      scrollDown();
    };
    const refreshPicks = () => {
      stream.querySelectorAll(".noval-ai-msg.is-ai").forEach((row) => {
        var _a2;
        const index = Number((_a2 = row.dataset.answerIndex) != null ? _a2 : "-1");
        row.toggleClass("is-picked", this.aiPicked.has(index));
      });
      syncActions();
    };
    const togglePick = (index) => {
      if (this.aiPicked.has(index))
        this.aiPicked.delete(index);
      else
        this.aiPicked.add(index);
      refreshPicks();
    };
    const clearPickOutside = (evt) => {
      const target = evt.target;
      if (target.closest(".noval-ai-msg.is-ai"))
        return;
      if (target.closest(".noval-ai-actions, .noval-ai-compose"))
        return;
      if (this.aiPicked.size === 0)
        return;
      this.aiPicked.clear();
      refreshPicks();
    };
    this.aiOutside = clearPickOutside;
    document.addEventListener("mousedown", this.aiOutside, true);
    const appendContext = (host, snapshot) => {
      if (!snapshot)
        return null;
      const details = host.createEl("details", { cls: "noval-ai-context" });
      const summary = details.createEl("summary");
      const label = summary.createSpan({ cls: "noval-ai-context-label", text: "\u5DF2\u8BFB\u53D6\u4E0A\u4E0B\u6587" });
      summary.createSpan({
        cls: "noval-ai-context-count",
        text: `${snapshot.nodes.length} \u4E2A\u8282\u70B9 \xB7 ${formatTokens(snapshot.usedTokens)} token`
      });
      const body = details.createDiv({ cls: "noval-ai-context-body" });
      for (const node2 of snapshot.nodes) {
        const line = body.createDiv({ cls: "noval-ai-context-row" });
        line.createSpan({ cls: "noval-ai-context-tag", text: node2.tag });
        line.createSpan({ cls: "noval-ai-context-name", text: node2.label });
        line.createSpan({
          cls: "noval-ai-context-size",
          text: node2.readable ? `${node2.charsSent}/${node2.charsTotal} \u5B57` : "\u4EC5\u6587\u4EF6\u540D"
        });
        if (node2.note)
          line.createSpan({ cls: "noval-ai-context-flag", text: node2.note });
      }
      for (const note of snapshot.notes) {
        body.createDiv({ cls: "noval-ai-context-note", text: note });
      }
      return label;
    };
    const appendCopy = (host, text) => {
      const button = host.createEl("button", { cls: "noval-ai-reply-icon" });
      (0, import_obsidian16.setIcon)(button, "copy");
      button.addEventListener("click", (evt) => {
        evt.stopPropagation();
        void navigator.clipboard.writeText(text).then(
          () => {
            (0, import_obsidian16.setIcon)(button, "check");
            button.addClass("is-done");
            window.setTimeout(() => {
              (0, import_obsidian16.setIcon)(button, "copy");
              button.removeClass("is-done");
            }, 1200);
          },
          () => new import_obsidian16.Notice("\u590D\u5236\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u526A\u8D34\u677F\u6743\u9650")
        );
      });
    };
    const addAiBubble = async (text, snapshot = null, selectable = true) => {
      const index = this.aiAnswers.length;
      this.aiAnswers.push(text);
      this.aiSnapshots.push(snapshot);
      const row = stream.createDiv({ cls: "noval-ai-msg is-ai" });
      row.dataset.answerIndex = String(index);
      appendContext(row, snapshot);
      const refMap = snapshot ? new Map(snapshot.nodes.map((node2) => [node2.tag, node2.id])) : this.aiNumberMap;
      const body = row.createDiv({ cls: "noval-ai-reply" });
      await import_obsidian16.MarkdownRenderer.render(this.app, this.decorateAnswer(text, refMap), body, "", this);
      this.linkAnswerRefs(body, refMap);
      const bar = row.createDiv({ cls: "noval-ai-reply-bar" });
      appendCopy(bar, text);
      if (selectable) {
        row.addEventListener("click", (evt) => {
          var _a2;
          if (!((_a2 = window.getSelection()) == null ? void 0 : _a2.isCollapsed))
            return;
          if (evt.target.closest("details, button"))
            return;
          evt.preventDefault();
          togglePick(index);
        });
        if (this.aiPicked.size === 0)
          this.aiPicked.add(index);
      }
      refreshPicks();
      scrollDown();
      return body;
    };
    const currentAnswer = () => {
      const indexes = Array.from(this.aiPicked).sort((a, b) => a - b);
      return indexes.map((index) => this.aiAnswers[index]).filter((value) => Boolean(value)).join("\n\n");
    };
    const thinkingLines = [
      "\u6B63\u5728\u8BFB\u4F60\u7684\u5361\u7247\u2026",
      "CPU \u75AF\u72C2\u71C3\u70E7\u{1F525}\u2026",
      "\u8111\u7EC6\u80DE\u96C6\u5408\u4E2D\u2026",
      "\u7EC4\u7EC7\u8BED\u8A00\u4E2D\u2026"
    ];
    const addPending = (snapshot) => {
      const row = stream.createDiv({ cls: "noval-ai-msg is-status" });
      const contextLabel = appendContext(row, snapshot);
      const label = contextLabel != null ? contextLabel : row.createSpan({
        cls: "noval-ai-thinking",
        text: thinkingLines[0]
      });
      label.setText(thinkingLines[0]);
      let step = 0;
      const timer = window.setInterval(() => {
        step = (step + 1) % thinkingLines.length;
        label.setText(thinkingLines[step]);
      }, 1500);
      const stop = () => window.clearInterval(timer);
      const say = (text) => {
        stop();
        label.setText(text);
        scrollDown();
      };
      scrollDown();
      return { row, stop, say };
    };
    const addError = (text, retry) => {
      const row = stream.createDiv({ cls: "noval-ai-msg is-error" });
      const body = row.createDiv({ cls: "noval-ai-error" });
      body.createDiv({ cls: "noval-ai-error-title", text: "\u8BF7\u6C42\u672A\u6210\u529F" });
      body.createDiv({ cls: "noval-ai-error-summary", text });
      const details = body.createEl("details", { cls: "noval-ai-error-detail" });
      details.createEl("summary", { text: "\u67E5\u770B\u539F\u56E0" });
      const pre = details.createEl("pre", { text });
      pre.createEl("span", {
        cls: "noval-ai-error-hint",
        text: "\u53EF\u68C0\u67E5\u8BE5\u6A21\u578B\u7684\u8F93\u51FA\u4E0A\u9650\u3001\u601D\u8003\u6A21\u5F0F\u6216\u63A5\u53E3\u5730\u5740\u540E\u91CD\u8BD5\u3002"
      });
      const bar = body.createDiv({ cls: "noval-ai-reply-bar" });
      const retryBtn = bar.createEl("button", { cls: "noval-ai-reply-icon" });
      (0, import_obsidian16.setIcon)(retryBtn, "rotate-ccw");
      retryBtn.addEventListener("click", (evt) => {
        evt.stopPropagation();
        retry();
      });
      scrollDown();
    };
    const setBusy = (value) => {
      this.aiBusy = value;
      input.disabled = value;
      sendBtn.empty();
      (0, import_obsidian16.setIcon)(sendBtn, value ? "square" : "arrow-up");
      sendBtn.toggleClass("is-stop", value);
      sendBtn.setAttribute("aria-label", value ? "\u505C\u6B62\u751F\u6210" : "\u53D1\u9001");
      if (value) {
        insertBtn.disabled = true;
        noteBtn.disabled = true;
        overwriteBtn.disabled = true;
      } else {
        syncActions();
      }
    };
    const ask = async () => {
      var _a2, _b;
      const question = input.value.trim();
      if (!question || this.aiBusy || !this.aiProvider)
        return;
      input.value = "";
      addUserBubble(question);
      this.aiCancelled = false;
      setBusy(true);
      const snapshot = this.aiManifest ? {
        usedTokens: this.aiManifest.usedTokens,
        stage: this.aiManifest.stage,
        nodes: this.aiManifest.nodes.map((node2) => ({
          id: node2.id,
          tag: node2.tag,
          label: node2.label,
          charsSent: node2.charsSent,
          charsTotal: node2.charsTotal,
          truncated: node2.truncated,
          readable: node2.readable,
          note: node2.note
        })),
        notes: [...this.aiManifest.notes]
      } : null;
      const pending = addPending(snapshot);
      this.aiPending = pending;
      const aiSettings = this.plugin.settings.ai;
      const thinking = this.resolveThinking(profile);
      const cache = (profile == null ? void 0 : profile.protocol) === "anthropic" && (profile == null ? void 0 : profile.cache) !== false;
      let outCap = (_b = (_a2 = profile == null ? void 0 : profile.capability) == null ? void 0 : _a2.maxOutput) != null ? _b : 8192;
      this.ensureSystem(profile);
      await this.compactHistory(profile);
      if (snapshot && snapshot.notes.length > 0) {
        new import_obsidian16.Notice(`\u672C\u6B21\u5DF2\u8BFB\u53D6\u4E0A\u4E0B\u6587\uFF1A${snapshot.notes.join("\uFF1B")}`.slice(0, 160));
      }
      this.aiHistory.push({ role: "user", content: question });
      let result = null;
      let capDoubled = false;
      try {
        for (; ; ) {
          try {
            result = await this.aiProvider.complete(this.aiHistory, {
              system: this.aiSystem,
              maxTokens: outCap,
              thinking,
              cache
            });
            break;
          } catch (error) {
            if (!capDoubled && isThinkingBudgetError(error) && outCap < 32768) {
              capDoubled = true;
              outCap = Math.min(32768, outCap * 2);
              pending.say(`\u601D\u8003\u5360\u6EE1\u4E86\u989D\u5EA6\uFF0C\u7528 ${formatTokens(outCap)} \u91CD\u8BD5\u4E00\u6B21\u2026`);
              continue;
            }
            throw error;
          }
        }
        if (!result)
          throw new Error("\u8BF7\u6C42\u6CA1\u6709\u8FD4\u56DE\u7ED3\u679C");
        let reply = result.text;
        let rounds = 0;
        let continueFailed = false;
        while (result.truncated && rounds < aiSettings.continuations && !this.aiCancelled) {
          rounds += 1;
          pending.say(`\u56DE\u7B54\u8F83\u957F\uFF0C\u6B63\u5728\u7EED\u5199\u7B2C ${rounds} \u6BB5\u2026`);
          try {
            result = await this.aiProvider.complete(
              [
                ...this.aiHistory,
                { role: "assistant", content: reply },
                { role: "user", content: CONTINUE_PROMPT }
              ],
              { system: this.aiSystem, maxTokens: outCap, thinking, cache }
            );
          } catch (error) {
            continueFailed = true;
            break;
          }
          const merged = mergeContinuation(reply, result.text);
          if (merged.length <= reply.length + 8)
            break;
          reply = merged;
        }
        if (result.truncated || rounds > 0)
          reply = balanceTail(reply);
        this.aiHistory.push({ role: "assistant", content: reply });
        pending.stop();
        pending.row.remove();
        this.aiPending = null;
        if (this.aiCancelled) {
          this.aiHistory.pop();
          this.aiHistory.pop();
          return;
        }
        await addAiBubble(reply, snapshot);
        this.persistConversation(question);
        if (continueFailed) {
          new import_obsidian16.Notice("\u7EED\u5199\u5931\u8D25\uFF0C\u8FD9\u6B21\u7B54\u590D\u53EF\u80FD\u4E0D\u5B8C\u6574");
        } else if (result.truncated) {
          new import_obsidian16.Notice("\u56DE\u7B54\u4ECD\u88AB\u957F\u5EA6\u4E0A\u9650\u622A\u65AD\uFF0C\u53EF\u5728\u6A21\u578B\u914D\u7F6E\u91CC\u8C03\u5927\u300C\u5355\u6B21\u8F93\u51FA\u4E0A\u9650\u300D");
        }
        insertBtn.disabled = false;
        noteBtn.disabled = false;
        if (overwriteTarget)
          overwriteBtn.disabled = false;
      } catch (error) {
        this.aiHistory.pop();
        pending.stop();
        pending.row.remove();
        this.aiPending = null;
        if (!this.aiCancelled) {
          const failedQuestion = question;
          addError(error instanceof Error ? error.message : String(error), () => {
            input.value = failedQuestion;
            void ask();
          });
        }
      } finally {
        setBusy(false);
        input.focus();
      }
    };
    input.addEventListener("keydown", (evt) => {
      if (evt.key === "Escape") {
        evt.preventDefault();
        this.closeAiPanel();
        return;
      }
      if (evt.key === "Enter") {
        evt.preventDefault();
        void ask();
      }
    });
    sendBtn.addEventListener("click", () => {
      var _a2, _b;
      if (this.aiBusy) {
        this.aiCancelled = true;
        (_a2 = this.aiPending) == null ? void 0 : _a2.stop();
        (_b = this.aiPending) == null ? void 0 : _b.row.remove();
        this.aiPending = null;
        setBusy(false);
        new import_obsidian16.Notice("\u5DF2\u505C\u6B62\u751F\u6210");
        return;
      }
      void ask();
    });
    newBtn.addEventListener("click", () => {
      this.aiConversationId = null;
      this.aiHistory = [];
      this.aiAnswers = [];
      this.aiSnapshots = [];
      this.aiPicked = /* @__PURE__ */ new Set();
      stream.empty();
      stream.createDiv({ cls: "noval-ai-empty-hint", text: "\u65B0\u5BF9\u8BDD\u5DF2\u5F00\u59CB\uFF0C\u9009\u4E2D\u7684\u8282\u70B9\u4FDD\u6301\u4E0D\u53D8\u3002" });
      insertBtn.disabled = true;
      noteBtn.disabled = true;
      if (overwriteTarget)
        overwriteBtn.disabled = true;
      input.focus();
    });
    this.aiRestore = (conv) => {
      var _a2, _b;
      stream.empty();
      const answers = conv.messages.filter((message) => message.role === "assistant").map((message) => message.content);
      this.aiAnswers = [];
      this.aiSnapshots = [];
      this.aiPicked = /* @__PURE__ */ new Set();
      const firstSnapshot = (_a2 = conv.messages.find(
        (message) => message.role === "assistant" && message.send
      )) == null ? void 0 : _a2.send;
      if (firstSnapshot) {
        this.aiNumberMap = new Map(
          firstSnapshot.nodes.map((node2) => [node2.tag, node2.id])
        );
        this.applyNodeNumbers();
      }
      for (const message of conv.messages) {
        if (message.role === "user") {
          addUserBubble(message.content);
          continue;
        }
        void addAiBubble(message.content, (_b = message.send) != null ? _b : null, true);
      }
      this.aiPicked.clear();
      refreshPicks();
      scrollDown();
    };
    historyBtn.addEventListener("click", () => this.openHistoryPop(historyBtn));
    expandBtn.addEventListener("click", () => {
      this.aiExpanded = !this.aiExpanded;
      panel.toggleClass("is-expanded", this.aiExpanded);
      (0, import_obsidian16.setIcon)(expandBtn, this.aiExpanded ? "minimize-2" : "maximize-2");
      place();
    });
    closeBtn.addEventListener("click", () => this.closeAiPanel());
    insertBtn.addEventListener("click", () => {
      const text = currentAnswer();
      if (!text)
        return;
      void this.insertAIText(text, this.aiTargets);
      this.closeAiPanel();
    });
    noteBtn.addEventListener("click", () => {
      var _a2;
      const text = currentAnswer();
      if (!text)
        return;
      void createNoteFromText(
        this.app,
        (_a2 = this.plugin.settings.boardFolder) != null ? _a2 : "",
        text,
        "AI \u6574\u7406"
      ).then((file) => {
        if (file)
          new import_obsidian16.Notice(`\u5DF2\u4FDD\u5B58\u4E3A ${file.basename}`);
      });
      this.closeAiPanel();
    });
    overwriteBtn.addEventListener("click", () => {
      if (!overwriteTarget)
        return;
      const text = this.replyTextForOverwrite();
      if (!text)
        return;
      const indexes = Array.from(this.aiPicked).sort((a, b) => a - b);
      const scope = indexes.length === 1 ? `\u7B2C ${indexes[0] + 1} \u6761\u56DE\u7B54` : `\u9009\u4E2D\u7684 ${indexes.length} \u6761\u56DE\u7B54\uFF08\u6309\u987A\u5E8F\u5408\u5E76\uFF09`;
      const targetName = overwriteTarget.type === "card" ? "\u5361\u7247\uFF08\u4F1A\u540C\u65F6\u6539\u5199\u901F\u8BB0\u91CC\u7684\u539F\u6587\uFF09" : overwriteTarget.type === "file" ? "\u8FD9\u7BC7\u7B14\u8BB0\u7684\u5168\u6587" : "\u8FD9\u4E2A\u6587\u672C\u8282\u70B9";
      new ConfirmModal(
        this.app,
        "\u8986\u76D6\u539F\u8282\u70B9\u5185\u5BB9\uFF1F",
        `\u5C06\u7528${scope}\u8986\u76D6${targetName}\u3002\u539F\u6709\u5185\u5BB9\u4F1A\u88AB\u66FF\u6362\uFF0C\u53EF\u6309 Ctrl+Z \u64A4\u9500\u3002`,
        "\u786E\u8BA4\u8986\u76D6",
        () => {
          void this.overwriteNode(overwriteTarget, text).then((ok) => {
            if (ok) {
              new import_obsidian16.Notice("\u5DF2\u8986\u76D6\u539F\u8282\u70B9\u5185\u5BB9\uFF0C\u53EF\u6309 Ctrl+Z \u64A4\u9500");
              this.closeAiPanel();
            } else {
              new import_obsidian16.Notice("\u8986\u76D6\u5931\u8D25");
            }
          });
        }
      ).open();
    });
    window.setTimeout(() => input.focus(), 30);
  }
  stripContext(content) {
    const marker = "\u3010\u95EE\u9898\u3011\n";
    const index = content.indexOf(marker);
    return index >= 0 ? content.slice(index + marker.length) : content;
  }
  persistConversation(question) {
    var _a, _b;
    const boardPath = (_b = (_a = this.file) == null ? void 0 : _a.path) != null ? _b : "";
    if (!boardPath)
      return;
    const store = this.plugin.settings.conversations;
    let conversation = store.find((item) => item.id === this.aiConversationId);
    if (!conversation) {
      conversation = {
        id: `c${Date.now()}`,
        title: question.replace(/\s+/g, " ").trim().slice(0, 24) || "\u672A\u547D\u540D\u5BF9\u8BDD",
        boardPath,
        updatedAt: Date.now(),
        messages: [],
        nodeIds: []
      };
      store.push(conversation);
      this.aiConversationId = conversation.id;
    }
    let answerIndex = 0;
    conversation.messages = this.aiHistory.map((message) => {
      var _a2;
      if (message.role === "user") {
        return { role: "user", content: this.stripContext(message.content) };
      }
      const snapshot = (_a2 = this.aiSnapshots[answerIndex]) != null ? _a2 : void 0;
      answerIndex += 1;
      return { role: "assistant", content: message.content, ...snapshot ? { send: snapshot } : {} };
    });
    conversation.updatedAt = Date.now();
    conversation.nodeIds = this.aiTargets.map((node2) => node2.id);
    this.plugin.settings.conversations = store.sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 30);
    void this.plugin.saveSettings();
  }
  async loadConversation(conversation) {
    var _a;
    this.aiConversationId = conversation.id;
    this.aiHistory = conversation.messages.map((message) => ({
      role: message.role,
      content: message.content
    }));
    const alive = conversation.nodeIds.map((id) => this.nodeMap.get(id)).filter((node2) => Boolean(node2));
    if (alive.length > 0)
      this.aiTargets = this.expandGroups(alive);
    this.ensureSystem(activeProfile(this.plugin.settings.ai), true);
    this.applyNodeNumbers();
    (_a = this.aiRestore) == null ? void 0 : _a.call(this, conversation);
    if (alive.length < conversation.nodeIds.length) {
      new import_obsidian16.Notice("\u90E8\u5206\u8282\u70B9\u5DF2\u4E0D\u5B58\u5728\uFF0C\u8FD9\u6B21\u5BF9\u8BDD\u53EA\u80FD\u67E5\u770B\uFF0C\u8FFD\u95EE\u65F6 AI \u770B\u4E0D\u5230\u5B83\u4EEC");
    }
  }
  deleteConversation(id) {
    const store = this.plugin.settings.conversations.filter((item) => item.id !== id);
    this.plugin.settings.conversations = store;
    if (this.aiConversationId === id)
      this.aiConversationId = null;
    void this.plugin.saveSettings();
  }
  closeHistoryPop() {
    var _a;
    if (this.historyOutside) {
      document.removeEventListener("mousedown", this.historyOutside, true);
      this.historyOutside = null;
    }
    (_a = this.historyPop) == null ? void 0 : _a.remove();
    this.historyPop = null;
  }
  formatStamp(timestamp) {
    const date = new Date(timestamp);
    const pad2 = (value) => String(value).padStart(2, "0");
    return `${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  }
  openHistoryPop(anchor) {
    var _a, _b, _c;
    const wasOpen = Boolean(this.historyPop);
    this.closeHistoryPop();
    if (wasOpen)
      return;
    const boardPath = (_b = (_a = this.file) == null ? void 0 : _a.path) != null ? _b : "";
    const items = this.plugin.settings.conversations.filter((conversation) => conversation.boardPath === boardPath).sort((a, b) => b.updatedAt - a.updatedAt);
    const pop = this.root.createDiv({ cls: "noval-ai-history" });
    this.historyPop = pop;
    pop.addEventListener("pointerdown", (evt) => evt.stopPropagation());
    pop.addEventListener("dblclick", (evt) => evt.stopPropagation());
    const head = pop.createDiv({ cls: "noval-ai-history-head" });
    head.createDiv({ cls: "noval-ai-history-heading", text: "\u5BF9\u8BDD\u8BB0\u5F55" });
    if (items.length > 0) {
      const clear = head.createEl("button", { cls: "noval-ai-history-clear", text: "\u5168\u90E8\u5220\u9664" });
      clear.addEventListener("click", () => {
        new ConfirmModal(
          this.app,
          "\u5220\u9664\u5168\u90E8\u5BF9\u8BDD\u8BB0\u5F55\uFF1F",
          `\u5C06\u5220\u9664\u8FD9\u5757\u767D\u677F\u7684 ${items.length} \u6761\u8BB0\u5F55\uFF0C\u65E0\u6CD5\u6062\u590D\u3002`,
          "\u5168\u90E8\u5220\u9664",
          () => {
            this.plugin.settings.conversations = this.plugin.settings.conversations.filter(
              (conversation) => conversation.boardPath !== boardPath
            );
            this.aiConversationId = null;
            void this.plugin.saveSettings();
            this.closeHistoryPop();
          }
        ).open();
      });
    }
    if (items.length === 0) {
      pop.createDiv({ cls: "noval-ai-history-empty", text: "\u8FD9\u5757\u767D\u677F\u8FD8\u6CA1\u6709\u5BF9\u8BDD\u8BB0\u5F55" });
    }
    for (const conversation of items) {
      const row = pop.createDiv({ cls: "noval-ai-history-item" });
      if (conversation.id === this.aiConversationId)
        row.addClass("is-current");
      const iconEl = row.createDiv({ cls: "noval-ai-history-icon" });
      (0, import_obsidian16.setIcon)(iconEl, "message-square");
      const body = row.createDiv({ cls: "noval-ai-history-body" });
      body.createDiv({ cls: "noval-ai-history-name", text: conversation.title });
      body.createDiv({
        cls: "noval-ai-history-time",
        text: this.formatStamp(conversation.updatedAt)
      });
      const del = row.createEl("button", {
        cls: "noval-ai-history-del",
        attr: { "aria-label": "\u5220\u9664\u8FD9\u6761\u8BB0\u5F55" }
      });
      (0, import_obsidian16.setIcon)(del, "trash-2");
      del.addEventListener("click", (evt) => {
        evt.stopPropagation();
        this.deleteConversation(conversation.id);
        this.closeHistoryPop();
        this.openHistoryPop(anchor);
      });
      row.addEventListener("click", () => {
        this.closeHistoryPop();
        void this.loadConversation(conversation);
      });
    }
    const anchorRect = anchor.getBoundingClientRect();
    const panelEl = anchor.closest(".noval-ai-panel");
    const panelRect = (_c = panelEl == null ? void 0 : panelEl.getBoundingClientRect()) != null ? _c : anchorRect;
    const rootRect = this.root.getBoundingClientRect();
    const width = 300;
    const gap = 8;
    pop.style.left = `${Math.round(
      Math.max(gap, Math.min(panelRect.right - rootRect.left - width - gap, rootRect.width - width - gap))
    )}px`;
    pop.style.top = `${Math.round(anchorRect.bottom - rootRect.top + 6)}px`;
    this.historyOutside = (evt) => {
      const target = evt.target;
      if (target && (pop.contains(target) || anchor.contains(target)))
        return;
      this.closeHistoryPop();
    };
    document.addEventListener("mousedown", this.historyOutside, true);
  }
  /**
   * Turns bare references like N3 into N3「content preview」. The lookup uses
   * the explicit N→id map, never the targets array: a selected group occupies
   * a slot there and would shift every number by one.
   */
  decorateAnswer(text, map) {
    return text.replace(/\bN(\d+)\b/g, (match, digits) => {
      var _a;
      const nodeId = map.get(`N${digits}`);
      if (!nodeId)
        return match;
      const preview = ((_a = this.nodeText.get(nodeId)) != null ? _a : "").replace(/\s+/g, " ").trim();
      if (!preview)
        return match;
      const short = preview.length > 12 ? `${preview.slice(0, 12)}\u2026` : preview;
      return `${match}\u300C${short}\u300D`;
    });
  }
  /**
   * After Markdown is rendered, turn N1「…」 into a clickable reference. Doing
   * this on the DOM keeps the copied answer as plain Markdown.
   */
  linkAnswerRefs(host, map) {
    var _a, _b, _c;
    if (map.size === 0)
      return;
    const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walker.nextNode())
      texts.push(walker.currentNode);
    const pattern = /\b(N\d+)「[^」]*」/g;
    for (const textNode of texts) {
      const value = (_a = textNode.textContent) != null ? _a : "";
      const matches = Array.from(value.matchAll(pattern));
      if (matches.length === 0)
        continue;
      const fragment = document.createDocumentFragment();
      let cursor = 0;
      for (const match of matches) {
        const index = (_b = match.index) != null ? _b : 0;
        if (index > cursor) {
          fragment.appendChild(document.createTextNode(value.slice(cursor, index)));
        }
        const tag = match[1];
        const nodeId = map.get(tag);
        if (!nodeId) {
          fragment.appendChild(document.createTextNode(match[0]));
        } else {
          const button = document.createElement("button");
          button.className = "noval-ai-nref";
          button.type = "button";
          button.textContent = match[0];
          button.addEventListener("click", (evt) => {
            evt.stopPropagation();
            evt.preventDefault();
            this.jumpToNumberedNode(nodeId);
          });
          fragment.appendChild(button);
        }
        cursor = index + match[0].length;
      }
      if (cursor < value.length) {
        fragment.appendChild(document.createTextNode(value.slice(cursor)));
      }
      (_c = textNode.parentNode) == null ? void 0 : _c.replaceChild(fragment, textNode);
    }
  }
  /** Centre and briefly highlight the node an answer referred to. */
  jumpToNumberedNode(nodeId) {
    const node2 = this.nodeMap.get(nodeId);
    if (!node2 || !this.nodeEls.has(nodeId)) {
      new import_obsidian16.Notice("\u8FD9\u4E2A\u8282\u70B9\u5DF2\u7ECF\u4E0D\u5728\u5F53\u524D\u767D\u677F\u4E0A\u4E86");
      return;
    }
    this.centerOnNode(node2);
  }
  /** Selected text inside the panel, otherwise the latest full answer. */
  replyTextForOverwrite() {
    var _a, _b;
    const selection = window.getSelection();
    const text = (_a = selection == null ? void 0 : selection.toString().trim()) != null ? _a : "";
    if (text && (selection == null ? void 0 : selection.anchorNode) && ((_b = this.aiPanel) == null ? void 0 : _b.contains(selection.anchorNode))) {
      return text;
    }
    return Array.from(this.aiPicked).sort((a, b) => a - b).map((index) => this.aiAnswers[index]).filter((value) => Boolean(value)).join("\n\n");
  }
  /**
   * A card lives inside a single list item, so blank lines and nested Markdown
   * would break the block apart. This keeps the meaning but makes the result
   * storable as one contiguous block.
   */
  flattenForCard(text) {
    const out = [];
    for (const raw of text.replace(/\r\n/g, "\n").split("\n")) {
      const line = raw.trim();
      if (!line)
        continue;
      const heading2 = /^#{1,6}\s+(.*)$/.exec(line);
      if (heading2) {
        out.push(`**${heading2[1].replace(/\*\*/g, "")}**`);
        continue;
      }
      const bullet = /^[-*+]\s+(.*)$/.exec(line);
      if (bullet) {
        out.push(`\u2022 ${bullet[1]}`);
        continue;
      }
      const rule = /^([-*_])\1{2,}$/.test(line);
      if (rule)
        continue;
      out.push(line);
    }
    return out.join("\n");
  }
  async overwriteNode(node2, text) {
    const content = text.trim();
    if (!content)
      return false;
    if (node2.type === "text") {
      node2.text = content;
      await this.renderNode(node2);
    } else if (node2.type === "card") {
      const ref = { file: node2.file, blockId: node2.blockId, linkpath: "" };
      const meta = await readCard(this.app, ref);
      const ok = await writeCard(
        this.app,
        ref,
        `${meta.timePrefix}${this.flattenForCard(content)}`
      );
      if (!ok)
        return false;
      await this.renderNode(node2);
    } else if (node2.type === "file") {
      const file = this.app.vault.getAbstractFileByPath(node2.file);
      if (!(file instanceof import_obsidian16.TFile) || file.extension.toLowerCase() !== "md")
        return false;
      await this.app.vault.modify(file, content);
      await this.renderNode(node2);
    } else {
      return false;
    }
    this.pushHistory();
    this.scheduleSave();
    return true;
  }
  centerWorld() {
    const rect = this.root.getBoundingClientRect();
    return this.toWorld(rect.left + rect.width / 2, rect.top + rect.height / 2);
  }
  /** Directly creates a new text node, optionally as a yellow sticky. */
  async createTextAtCenter(sticky = false) {
    const point = this.centerWorld();
    const node2 = {
      id: createId(),
      type: "text",
      text: "",
      x: Math.round(point.x - DEFAULT_CARD_WIDTH / 2),
      y: Math.round(point.y - 24),
      width: DEFAULT_CARD_WIDTH
    };
    if (sticky)
      node2.sticky = true;
    this.nodes.push(node2);
    this.nodeMap.set(node2.id, node2);
    this.selection.clear();
    this.selection.add(node2.id);
    const el = await this.renderNode(node2);
    this.paintSelection();
    this.updateHint();
    this.pushHistory();
    this.scheduleSave();
    void this.openEditor(node2, el);
  }
  async createStickyAtCenter() {
    await this.createTextAtCenter(true);
  }
  async insertAIText(text, targets) {
    const box = this.selectionBox(targets);
    const anchor = box != null ? box : { minX: 0, minY: 0, maxX: 0, maxY: 0 };
    const node2 = {
      id: createId(),
      type: "text",
      text,
      x: Math.round(anchor.maxX + 40),
      y: Math.round(anchor.minY),
      width: 360
    };
    this.nodes.push(node2);
    this.nodeMap.set(node2.id, node2);
    await this.renderNode(node2);
    this.selection.clear();
    this.selection.add(node2.id);
    this.paintSelection();
    this.updateHint();
    this.pushHistory();
    this.scheduleSave();
  }
  openNodeSearch() {
    this.closeSearchPanel();
    const rect = this.root.getBoundingClientRect();
    const panel = this.root.createDiv({ cls: "noval-insert-panel" });
    const width = 328;
    const left = Math.max(8, (rect.width - width) / 2);
    const top = Math.max(48, rect.height * 0.22);
    panel.style.left = `${Math.round(left)}px`;
    panel.style.top = `${Math.round(top)}px`;
    panel.addEventListener("pointerdown", (evt) => evt.stopPropagation());
    panel.addEventListener("dblclick", (evt) => evt.stopPropagation());
    const head = panel.createDiv({ cls: "noval-insert-head" });
    let dragOrigin = null;
    head.addEventListener("pointerdown", (evt) => {
      if (evt.target.closest("input, button"))
        return;
      dragOrigin = {
        x: evt.clientX,
        y: evt.clientY,
        left: panel.offsetLeft,
        top: panel.offsetTop
      };
      head.setPointerCapture(evt.pointerId);
      panel.addClass("is-dragging");
    });
    head.addEventListener("pointermove", (evt) => {
      if (!dragOrigin)
        return;
      panel.style.left = `${Math.round(dragOrigin.left + evt.clientX - dragOrigin.x)}px`;
      panel.style.top = `${Math.round(dragOrigin.top + evt.clientY - dragOrigin.y)}px`;
    });
    const endDrag = (evt) => {
      if (!dragOrigin)
        return;
      dragOrigin = null;
      panel.removeClass("is-dragging");
      try {
        head.releasePointerCapture(evt.pointerId);
      } catch (error) {
      }
    };
    head.addEventListener("pointerup", endDrag);
    head.addEventListener("pointercancel", endDrag);
    const headIcon = head.createDiv({ cls: "noval-insert-head-icon" });
    (0, import_obsidian16.setIcon)(headIcon, "search");
    const input = head.createEl("input", {
      cls: "noval-insert-input",
      attr: { type: "text", placeholder: "\u5728\u767D\u677F\u4E2D\u67E5\u627E\u8282\u70B9\u2026" }
    });
    const list = panel.createDiv({ cls: "noval-insert-list" });
    panel.createDiv({
      cls: "noval-insert-foot",
      text: "\u2191\u2193 \u9009\u62E9 \xB7 Enter \u5B9A\u4F4D \xB7 Esc \u53D6\u6D88"
    });
    this.searchPanel = panel;
    const all = this.nodes;
    let results = [];
    let active = 0;
    const render = () => {
      list.empty();
      if (results.length === 0) {
        list.createDiv({ cls: "noval-insert-empty", text: "\u6CA1\u6709\u5339\u914D\u7684\u8282\u70B9" });
        return;
      }
      results.forEach((node2, index) => {
        var _a;
        const row = list.createDiv({ cls: "noval-insert-item" });
        if (index === active) {
          row.addClass("is-active");
          window.requestAnimationFrame(() => row.scrollIntoView({ block: "nearest" }));
        }
        const iconEl = row.createDiv({ cls: "noval-insert-item-icon" });
        (0, import_obsidian16.setIcon)(
          iconEl,
          node2.type === "card" ? "list" : node2.type === "group" ? "group" : node2.type === "text" ? "type" : "file-text"
        );
        const body = row.createDiv({ cls: "noval-insert-item-body" });
        const text = ((_a = this.nodeText.get(node2.id)) != null ? _a : "").replace(/\s+/g, " ").trim();
        body.createDiv({
          cls: "noval-insert-title",
          text: text.slice(0, 48) || "\uFF08\u7A7A\u8282\u70B9\uFF09"
        });
        body.createDiv({
          cls: "noval-insert-sub",
          text: node2.type === "card" ? "\u5361\u7247" : node2.type === "group" ? "\u5206\u7EC4" : node2.type === "text" ? "\u6587\u672C\u8282\u70B9" : node2.file
        });
        row.addEventListener("click", () => {
          this.closeSearchPanel();
          this.centerOnNode(node2);
        });
      });
    };
    const search = (query) => {
      const q = query.trim().toLowerCase();
      results = q ? all.filter((node2) => {
        var _a;
        const text = ((_a = this.nodeText.get(node2.id)) != null ? _a : "").toLowerCase();
        return text.includes(q);
      }) : all.slice(0, 30);
      active = 0;
      render();
    };
    input.addEventListener("input", () => search(input.value));
    input.addEventListener("keydown", (evt) => {
      if (evt.key === "Escape") {
        evt.preventDefault();
        this.closeSearchPanel();
        return;
      }
      if (evt.key === "ArrowDown") {
        evt.preventDefault();
        active = Math.min(results.length - 1, active + 1);
        render();
        return;
      }
      if (evt.key === "ArrowUp") {
        evt.preventDefault();
        active = Math.max(0, active - 1);
        render();
        return;
      }
      if (evt.key === "Enter") {
        evt.preventDefault();
        const node2 = results[active];
        if (!node2)
          return;
        this.closeSearchPanel();
        this.centerOnNode(node2);
      }
    });
    this.searchOutside = (evt) => {
      const target = evt.target;
      if (target && panel.contains(target))
        return;
      this.closeSearchPanel();
    };
    document.addEventListener("mousedown", this.searchOutside, true);
    search("");
    window.setTimeout(() => input.focus(), 20);
  }
  openInsertPanelAtCenter(filter) {
    const rect = this.root.getBoundingClientRect();
    const world = this.toWorld(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2
    );
    void this.openInsertPanel(world, null, null, filter);
  }
  closeInsertPanel() {
    if (this.panelOutside) {
      document.removeEventListener("mousedown", this.panelOutside, true);
      this.panelOutside = null;
    }
    if (this.insertPanel) {
      this.insertPanel.remove();
      this.insertPanel = null;
    }
  }
  async openInsertPanel(world, fromId, fromSide, filter) {
    this.closeInsertPanel();
    const rect = this.root.getBoundingClientRect();
    const boxWidth = 320;
    const screenX = world.x * this.scale + this.tx;
    const screenY = world.y * this.scale + this.ty;
    const panel = this.root.createDiv({ cls: "noval-insert-panel" });
    panel.style.left = `${Math.round(Math.max(8, Math.min(screenX, rect.width - boxWidth - 8)))}px`;
    panel.style.top = `${Math.round(Math.max(8, Math.min(screenY, rect.height - 300)))}px`;
    panel.addEventListener("pointerdown", (evt) => evt.stopPropagation());
    panel.addEventListener("dblclick", (evt) => evt.stopPropagation());
    const head = panel.createDiv({ cls: "noval-insert-head" });
    let dragOrigin = null;
    head.addEventListener("pointerdown", (evt) => {
      if (evt.target.closest("input, button"))
        return;
      dragOrigin = {
        x: evt.clientX,
        y: evt.clientY,
        left: panel.offsetLeft,
        top: panel.offsetTop
      };
      head.setPointerCapture(evt.pointerId);
      panel.addClass("is-dragging");
    });
    head.addEventListener("pointermove", (evt) => {
      if (!dragOrigin)
        return;
      panel.style.left = `${Math.round(dragOrigin.left + evt.clientX - dragOrigin.x)}px`;
      panel.style.top = `${Math.round(dragOrigin.top + evt.clientY - dragOrigin.y)}px`;
    });
    const endDrag = (evt) => {
      if (!dragOrigin)
        return;
      dragOrigin = null;
      panel.removeClass("is-dragging");
      try {
        head.releasePointerCapture(evt.pointerId);
      } catch (error) {
      }
    };
    head.addEventListener("pointerup", endDrag);
    head.addEventListener("pointercancel", endDrag);
    const headIcon = head.createDiv({ cls: "noval-insert-head-icon" });
    (0, import_obsidian16.setIcon)(headIcon, "search");
    const input = head.createEl("input", {
      cls: "noval-insert-input",
      attr: { type: "text", placeholder: "\u641C\u7D22\u5361\u7247\u3001\u7B14\u8BB0\uFF0C\u6216\u65B0\u5EFA\u2026" }
    });
    const list = panel.createDiv({ cls: "noval-insert-list" });
    panel.createDiv({ cls: "noval-insert-foot", text: "\u2191\u2193 \u9009\u62E9 \xB7 Enter \u786E\u8BA4 \xB7 Esc \u53D6\u6D88" });
    this.insertPanel = panel;
    let items = [];
    let active = 0;
    let token = 0;
    const render = () => {
      list.empty();
      items.forEach((item, index) => {
        const row = list.createDiv({ cls: "noval-insert-item" });
        if (index === active) {
          row.addClass("is-active");
          window.requestAnimationFrame(() => {
            row.scrollIntoView({ block: "nearest" });
          });
        }
        const iconEl = row.createDiv({ cls: "noval-insert-item-icon" });
        (0, import_obsidian16.setIcon)(
          iconEl,
          item.kind === "card" ? "list" : item.kind === "note" ? "file-text" : item.kind === "media" ? "image" : "type"
        );
        const body = row.createDiv({ cls: "noval-insert-item-body" });
        body.createDiv({ cls: "noval-insert-title", text: item.title });
        body.createDiv({ cls: "noval-insert-sub", text: item.sub });
        row.addEventListener("click", () => void choose(index));
      });
    };
    const reload = async (query) => {
      const mine = ++token;
      const found = await searchInsertItems(
        this.app,
        this.plugin.settings.cardFolder,
        query,
        filter
      );
      if (mine !== token || !this.insertPanel)
        return;
      items = found;
      active = 0;
      render();
    };
    const choose = async (index) => {
      const item = items[index];
      if (!item)
        return;
      this.closeInsertPanel();
      await this.applyInsert(item, world, fromId, fromSide);
    };
    input.addEventListener("input", () => void reload(input.value));
    input.addEventListener("keydown", (evt) => {
      if (evt.key === "Escape") {
        evt.preventDefault();
        this.closeInsertPanel();
        return;
      }
      if (evt.key === "ArrowDown") {
        evt.preventDefault();
        active = Math.min(items.length - 1, active + 1);
        render();
        return;
      }
      if (evt.key === "ArrowUp") {
        evt.preventDefault();
        active = Math.max(0, active - 1);
        render();
        return;
      }
      if (evt.key === "Enter") {
        evt.preventDefault();
        void choose(active);
      }
    });
    this.panelOutside = (evt) => {
      if (!this.insertPanel)
        return;
      const target = evt.target;
      if (target && panel.contains(target))
        return;
      this.closeInsertPanel();
    };
    document.addEventListener("mousedown", this.panelOutside, true);
    await reload("");
    window.setTimeout(() => input.focus(), 20);
  }
  async applyInsert(item, world, fromId, fromSide) {
    var _a;
    let created = null;
    if (item.kind === "text") {
      created = await this.createTextNode(world);
    } else if (item.kind === "note") {
      if (item.file) {
        created = await this.addFileNode(item.file, world);
      } else {
        const folder = (_a = this.plugin.settings.boardFolder) != null ? _a : "";
        const file = await createNoteFromText(this.app, folder, "", "\u672A\u547D\u540D");
        if (file)
          created = await this.addFileNode(file.path, world);
      }
    } else if (item.kind === "media" && item.file) {
      created = await this.addFileNode(item.file, world);
    } else if (item.kind === "card" && item.file && item.blockId) {
      created = await this.addCardNodeAt(
        item.file,
        item.blockId,
        Math.round(world.x - DEFAULT_CARD_WIDTH / 2),
        Math.round(world.y - 60),
        DEFAULT_CARD_WIDTH,
        320
      );
    }
    if (!fromId || !created)
      return;
    const target = this.nodeMap.get(created.id);
    const toSide = target ? this.nearestSide(target, world.x, world.y) : "left";
    this.edges.push({
      id: createId(),
      from: fromId,
      to: created.id,
      fromSide: fromSide != null ? fromSide : "right",
      toSide
    });
    this.renderEdges();
    this.pushHistory();
    this.scheduleSave();
  }
  nodeAt(x, y) {
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      const node2 = this.nodes[i];
      const height = this.nodeHeight(node2);
      if (x >= node2.x && x <= node2.x + node2.width && y >= node2.y && y <= node2.y + height) {
        return node2;
      }
    }
    return null;
  }
  /**
   * Duplicate check is per port pair, not per node pair: two nodes can hold up
   * to sixteen distinct connections (4 sides x 4 sides).
   */
  hasEdge(from, to, fromSide, toSide) {
    return this.edges.some(
      (edge) => {
        var _a, _b;
        return edge.from === from && edge.to === to && ((_a = edge.fromSide) != null ? _a : null) === (fromSide != null ? fromSide : null) && ((_b = edge.toSide) != null ? _b : null) === (toSide != null ? toSide : null);
      }
    );
  }
  /**
   * Alignment snapping during a drag: compares the moving selection's six
   * anchor lines with every other node and pulls to the closest one within a
   * small screen-space threshold.
   */
  computeSnap(initial, dx, dy) {
    const moving = new Set(initial.keys());
    const threshold = 6 / this.scale;
    let minX = Number.POSITIVE_INFINITY;
    let minY = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    let maxY = Number.NEGATIVE_INFINITY;
    for (const [id, start] of initial) {
      const node2 = this.nodeMap.get(id);
      if (!node2)
        continue;
      const height = this.nodeHeight(node2);
      minX = Math.min(minX, start.x + dx);
      minY = Math.min(minY, start.y + dy);
      maxX = Math.max(maxX, start.x + dx + node2.width);
      maxY = Math.max(maxY, start.y + dy + height);
    }
    if (!Number.isFinite(minX))
      return { dx: 0, dy: 0, lines: [] };
    const anchorX = [minX, (minX + maxX) / 2, maxX];
    const anchorY = [minY, (minY + maxY) / 2, maxY];
    let bestDx = 0;
    let bestDy = 0;
    let distX = threshold;
    let distY = threshold;
    let lineX = null;
    let lineY = null;
    for (const other of this.nodes) {
      if (moving.has(other.id))
        continue;
      const height = this.nodeHeight(other);
      const otherX = [other.x, other.x + other.width / 2, other.x + other.width];
      const otherY = [other.y, other.y + height / 2, other.y + height];
      for (const a of anchorX) {
        for (const b of otherX) {
          const delta = b - a;
          const distance = Math.abs(delta);
          if (distance < distX) {
            distX = distance;
            bestDx = delta;
            lineX = { axis: "x", pos: b };
          }
        }
      }
      for (const a of anchorY) {
        for (const b of otherY) {
          const delta = b - a;
          const distance = Math.abs(delta);
          if (distance < distY) {
            distY = distance;
            bestDy = delta;
            lineY = { axis: "y", pos: b };
          }
        }
      }
    }
    const lines = [];
    if (lineX)
      lines.push(lineX);
    if (lineY)
      lines.push(lineY);
    return { dx: bestDx, dy: bestDy, lines };
  }
  drawGuides(lines) {
    const svg = this.edgesEl;
    if (!svg || lines.length === 0)
      return;
    const box = svg.viewBox.baseVal;
    const left = box.x;
    const top = box.y;
    const right = box.x + box.width;
    const bottom = box.y + box.height;
    for (const guide of lines) {
      const line = this.svgNode("line");
      if (guide.axis === "x") {
        line.setAttribute("x1", String(guide.pos));
        line.setAttribute("y1", String(top));
        line.setAttribute("x2", String(guide.pos));
        line.setAttribute("y2", String(bottom));
      } else {
        line.setAttribute("x1", String(left));
        line.setAttribute("y1", String(guide.pos));
        line.setAttribute("x2", String(right));
        line.setAttribute("y2", String(guide.pos));
      }
      line.setAttribute("class", "noval-guide");
      svg.appendChild(line);
    }
  }
  setLinkTarget(nodeId) {
    for (const [id, el] of this.nodeEls) {
      el.toggleClass("is-link-target", id === nodeId);
    }
  }
  startLinkDrag(evt, fromId, side) {
    evt.preventDefault();
    evt.stopPropagation();
    if (!this.edgesEl)
      return;
    const from = this.nodeMap.get(fromId);
    if (!from)
      return;
    const height = this.nodeHeight(from);
    const anchor = side === "top" ? { x: from.x + from.width / 2, y: from.y } : side === "bottom" ? { x: from.x + from.width / 2, y: from.y + height } : side === "left" ? { x: from.x, y: from.y + height / 2 } : { x: from.x + from.width, y: from.y + height / 2 };
    const preview = this.svgNode("path");
    preview.setAttribute("class", "noval-edge is-preview");
    this.edgesEl.appendChild(preview);
    this.setLinkTarget(null);
    this.linkDrag = {
      fromId,
      pointerId: evt.pointerId,
      path: preview,
      anchor,
      side
    };
    this.root.setPointerCapture(evt.pointerId);
    this.root.addClass("is-linking");
  }
  updateLinkDrag(evt) {
    var _a, _b, _c;
    const drag = this.linkDrag;
    if (!drag)
      return;
    const world = this.toWorld(evt.clientX, evt.clientY);
    const hit = document.elementFromPoint(evt.clientX, evt.clientY);
    let hovered = (_b = (_a = hit == null ? void 0 : hit.closest(".noval-bnode")) == null ? void 0 : _a.getAttribute("data-node-id")) != null ? _b : null;
    if (!hovered) {
      const near = this.nodeNear(world.x, world.y, 24 / this.scale);
      hovered = (_c = near == null ? void 0 : near.id) != null ? _c : null;
    }
    if (hovered === drag.fromId)
      hovered = null;
    this.setLinkTarget(hovered);
    const normal = this.sideNormal(drag.side);
    const dist = Math.hypot(world.x - drag.anchor.x, world.y - drag.anchor.y);
    const offset = Math.max(28, Math.min(150, dist * 0.35));
    const c1 = {
      x: drag.anchor.x + normal.x * offset,
      y: drag.anchor.y + normal.y * offset
    };
    drag.path.setAttribute(
      "d",
      `M ${drag.anchor.x} ${drag.anchor.y} C ${c1.x} ${c1.y}, ${world.x} ${world.y}, ${world.x} ${world.y}`
    );
  }
  finishLinkDrag(evt) {
    var _a, _b, _c;
    const drag = this.linkDrag;
    if (!drag)
      return;
    this.linkDrag = null;
    this.setLinkTarget(null);
    drag.path.remove();
    this.root.removeClass("is-linking");
    try {
      this.root.releasePointerCapture(evt.pointerId);
    } catch (error) {
    }
    const hit = document.elementFromPoint(evt.clientX, evt.clientY);
    const nodeEl = hit == null ? void 0 : hit.closest(".noval-bnode");
    const portSide = (_b = (_a = hit == null ? void 0 : hit.closest(".noval-port")) == null ? void 0 : _a.dataset.port) != null ? _b : null;
    const world = this.toWorld(evt.clientX, evt.clientY);
    let targetId = (_c = nodeEl == null ? void 0 : nodeEl.getAttribute("data-node-id")) != null ? _c : null;
    if (!targetId) {
      const nearby = this.nodeNear(world.x, world.y, 24 / this.scale);
      if (nearby)
        targetId = nearby.id;
    }
    if (!targetId || targetId === drag.fromId) {
      void this.openInsertPanel(
        this.toWorld(evt.clientX, evt.clientY),
        drag.fromId,
        drag.side
      );
      return;
    }
    const target = this.nodeMap.get(targetId);
    if (!target)
      return;
    const toSide = portSide != null ? portSide : this.nearestSide(target, world.x, world.y);
    if (this.hasEdge(drag.fromId, targetId, drag.side, toSide))
      return;
    this.edges.push({
      id: createId(),
      from: drag.fromId,
      to: targetId,
      fromSide: drag.side,
      toSide
    });
    this.renderEdges();
    this.pushHistory();
    this.scheduleSave();
  }
  buildEdgeBar() {
    const bar = this.edgeBar;
    if (!bar)
      return;
    bar.empty();
    for (const color of NODE_COLORS) {
      const dot = bar.createEl("button", {
        cls: "noval-edge-dot",
        attr: { "aria-label": color.label }
      });
      dot.style.background = color.line;
      dot.addEventListener("click", () => this.styleSelectedEdge({ color: color.name }));
    }
    const picker = bar.createEl("label", {
      cls: "noval-edge-dot is-custom",
      attr: { "aria-label": "\u81EA\u5B9A\u4E49\u989C\u8272" }
    });
    const input = picker.createEl("input", { attr: { type: "color" } });
    input.value = "#888888";
    input.addEventListener("change", () => this.styleSelectedEdge({ color: input.value }));
    bar.createDiv({ cls: "noval-edge-sep" });
    const arrowBtn = (arrow, icon, label) => {
      const button = bar.createEl("button", {
        cls: "noval-tool-btn",
        attr: { "aria-label": label }
      });
      (0, import_obsidian16.setIcon)(button, icon);
      button.addEventListener("click", () => this.styleSelectedEdge({ arrow }));
    };
    arrowBtn("target", "arrow-right", "\u5355\u5411\u7BAD\u5934");
    arrowBtn("both", "arrow-left-right", "\u53CC\u5411\u7BAD\u5934");
    arrowBtn("none", "minus", "\u65E0\u7BAD\u5934");
    bar.createDiv({ cls: "noval-edge-sep" });
    this.edgeRelationBtn = bar.createEl("button", {
      cls: "noval-tool-btn",
      attr: { "aria-label": "\u8BBE\u7F6E\u5173\u7CFB" }
    });
    (0, import_obsidian16.setIcon)(this.edgeRelationBtn, "git-branch");
    this.edgeRelationBtn.addEventListener("click", () => {
      if (this.selectedEdgeId)
        this.openEdgeLabelEditor(this.selectedEdgeId, void 0, "relation");
    });
    this.edgeLabelBtn = bar.createEl("button", {
      cls: "noval-tool-btn",
      attr: { "aria-label": "\u6DFB\u52A0\u6807\u7B7E" }
    });
    (0, import_obsidian16.setIcon)(this.edgeLabelBtn, "tag");
    this.edgeLabelBtn.addEventListener("click", () => {
      if (this.selectedEdgeId)
        this.openEdgeLabelEditor(this.selectedEdgeId);
    });
    bar.createDiv({ cls: "noval-edge-sep" });
    const remove = bar.createEl("button", {
      cls: "noval-tool-btn is-danger",
      attr: { "aria-label": "\u5220\u9664\u8FDE\u7EBF" }
    });
    (0, import_obsidian16.setIcon)(remove, "trash-2");
    remove.addEventListener("click", () => this.deleteSelectedEdge());
  }
  styleSelectedEdge(patch) {
    const edge = this.edges.find((item) => item.id === this.selectedEdgeId);
    if (!edge)
      return;
    if (patch.color !== void 0)
      edge.color = patch.color;
    if (patch.arrow !== void 0)
      edge.arrow = patch.arrow;
    this.renderEdges();
    this.updateEdgeBar();
    this.pushHistory();
    this.scheduleSave();
  }
  updateEdgeBar() {
    var _a;
    const bar = this.edgeBar;
    if (!bar)
      return;
    if (!this.selectedEdgeId || this.edgeLabelEditor) {
      bar.addClass("is-hidden");
      return;
    }
    const edge = this.edges.find((item) => item.id === this.selectedEdgeId);
    if (!edge) {
      bar.addClass("is-hidden");
      return;
    }
    if (!bar.hasChildNodes())
      this.buildEdgeBar();
    bar.removeClass("is-hidden");
    if (this.edgeLabelBtn) {
      this.edgeLabelBtn.setAttribute(
        "aria-label",
        this.edgeLabelOf(edge) ? "\u4FEE\u6539\u6807\u7B7E" : "\u6DFB\u52A0\u6807\u7B7E"
      );
    }
    if (this.edgeRelationBtn) {
      const meta = edge.relation ? EDGE_RELATION_BY_ID.get(edge.relation) : void 0;
      this.edgeRelationBtn.setAttribute("aria-label", meta ? `\u5173\u7CFB\uFF1A${meta.label}` : "\u8BBE\u7F6E\u5173\u7CFB");
      const color = (_a = this.lineColorOf(edge.color)) != null ? _a : this.lineColorOf(meta == null ? void 0 : meta.color);
      this.edgeRelationBtn.style.color = color != null ? color : "";
    }
    const rect = this.root.getBoundingClientRect();
    const curve = this.edgeGeometry(edge);
    const anchor = curve ? curvePoint(curve, this.edgeLabelT(edge)) : { x: 0, y: 0 };
    const screenX = anchor.x * this.scale + this.tx;
    const screenY = anchor.y * this.scale + this.ty;
    const width = bar.offsetWidth || 240;
    const height = bar.offsetHeight || 36;
    const left = Math.max(8, Math.min(screenX - width / 2, rect.width - width - 8));
    const chipLift = this.edgeDisplayLabel(edge) ? EDGE_LABEL_HEIGHT / 2 * this.scale : 0;
    const top = Math.max(8, screenY - height - 12 - chipLift);
    bar.style.left = `${Math.round(left)}px`;
    bar.style.top = `${Math.round(top)}px`;
  }
  /**
   * Inline editor for a connection's relation and label, anchored in world
   * space on the label's point on the line. Enter commits, Escape cancels,
   * clicking away commits.
   *
   * `at` is the board point the user aimed at (a double-click on the line); it
   * is projected onto the curve and becomes the label's position. Without it
   * the label keeps the position it already has, or lands in the middle.
   * `focus` decides which control receives focus when the popup opens.
   */
  openEdgeLabelEditor(edgeId, at, focus = "label") {
    var _a;
    const edge = this.edges.find((item) => item.id === edgeId);
    if (!edge)
      return;
    const curve = this.edgeGeometry(edge);
    if (!curve)
      return;
    const t = at ? clampLabelT(nearestCurveT(curve, at)) : this.edgeLabelT(edge);
    this.closeEdgeLabelEditor(true);
    const wrap = this.world.createDiv({ cls: "noval-edge-label-editor" });
    wrap.addEventListener("pointerdown", (evt) => evt.stopPropagation());
    wrap.addEventListener("dblclick", (evt) => evt.stopPropagation());
    const select = wrap.createEl("select", {
      cls: "noval-edge-relation-select",
      attr: { "aria-label": "\u8FDE\u7EBF\u5173\u7CFB" }
    });
    select.createEl("option", { text: "\u65E0\u5173\u7CFB", value: "" });
    for (const meta of EDGE_RELATIONS) {
      select.createEl("option", { text: meta.label, value: meta.id });
    }
    select.value = (_a = edge.relation) != null ? _a : "";
    const input = wrap.createEl("input", {
      cls: "noval-edge-label-input",
      attr: {
        type: "text",
        placeholder: "\u8F93\u5165\u6807\u7B7E",
        maxlength: String(EDGE_LABEL_MAX),
        spellcheck: "false"
      }
    });
    input.value = this.edgeLabelOf(edge);
    const onKeydown = (evt) => {
      evt.stopPropagation();
      if (evt.isComposing)
        return;
      if (evt.key === "Enter") {
        evt.preventDefault();
        this.closeEdgeLabelEditor(true);
      } else if (evt.key === "Escape") {
        evt.preventDefault();
        this.closeEdgeLabelEditor(false);
      }
    };
    input.addEventListener("keydown", onKeydown);
    select.addEventListener("keydown", onKeydown);
    wrap.addEventListener("focusout", (evt) => {
      const next = evt.relatedTarget;
      if (next && wrap.contains(next))
        return;
      this.closeEdgeLabelEditor(true);
    });
    this.edgeLabelEditor = { el: wrap, input, select, edgeId, t };
    this.syncEdgeLabelEditor();
    if (focus === "relation") {
      select.focus();
    } else {
      input.focus();
      input.select();
    }
    this.updateEdgeBar();
  }
  /**
   * Pins the field to the label's point on the line and cancels the board zoom,
   * so the input stays a normal, readable size however far the board is scaled.
   * The chip under it scales with the board, but a text field that shrinks to a
   * few pixels would be unusable.
   */
  syncEdgeLabelEditor() {
    const editor = this.edgeLabelEditor;
    if (!editor)
      return;
    const edge = this.edges.find((item) => item.id === editor.edgeId);
    const curve = edge ? this.edgeGeometry(edge) : null;
    if (curve) {
      const anchor = curvePoint(curve, editor.t);
      editor.el.style.left = `${Math.round(anchor.x)}px`;
      editor.el.style.top = `${Math.round(anchor.y)}px`;
    }
    editor.el.style.transform = `translate(-50%, -50%) scale(${1 / this.scale})`;
  }
  closeEdgeLabelEditor(commit) {
    const editor = this.edgeLabelEditor;
    if (!editor)
      return;
    this.edgeLabelEditor = null;
    const value = editor.input.value;
    const relation = editor.select.value ? editor.select.value : void 0;
    editor.el.remove();
    if (commit)
      this.commitEdgeEdit(editor.edgeId, value, editor.t, relation);
    this.updateEdgeBar();
  }
  commitEdgeEdit(edgeId, raw, t, relation) {
    const edge = this.edges.find((item) => item.id === edgeId);
    if (!edge)
      return;
    const value = raw.trim().slice(0, EDGE_LABEL_MAX);
    const position = clampLabelT(t);
    const moved = Math.abs(position - this.edgeLabelT(edge)) > 1e-3;
    const relationChanged = edge.relation !== relation;
    if (value === this.edgeLabelOf(edge) && !moved && !relationChanged)
      return;
    if (value) {
      edge.label = value;
      edge.labelAt = position;
    } else {
      delete edge.label;
      if (relation)
        edge.labelAt = position;
      else
        delete edge.labelAt;
    }
    if (relationChanged) {
      if (relation) {
        edge.relation = relation;
        delete edge.color;
        delete edge.style;
        delete edge.arrow;
      } else {
        delete edge.relation;
      }
    }
    this.renderEdges();
    this.updateEdgeBar();
    this.pushHistory();
    this.scheduleSave();
  }
  /**
   * Selecting is a class toggle, never a re-render. Rebuilding the SVG here
   * would replace the very path the user just pressed, and the browser drops
   * the second click of a double-click when the two clicks land on different
   * elements — which is why double-clicking a line did nothing at all.
   */
  selectEdge(edgeId) {
    this.selectedEdgeId = edgeId;
    this.selection.clear();
    this.paintSelection();
    this.paintEdgeSelection();
    this.updateEdgeBar();
  }
  paintEdgeSelection() {
    var _a;
    const groups = (_a = this.edgesEl) == null ? void 0 : _a.querySelectorAll(".noval-edge-group");
    if (!groups)
      return;
    for (const group of Array.from(groups)) {
      group.classList.toggle("is-selected", group.dataset.edgeId === this.selectedEdgeId);
    }
  }
  deleteSelectedEdge() {
    var _a;
    if (!this.selectedEdgeId)
      return false;
    if (((_a = this.edgeLabelEditor) == null ? void 0 : _a.edgeId) === this.selectedEdgeId) {
      this.closeEdgeLabelEditor(false);
    }
    this.edges = this.edges.filter((edge) => edge.id !== this.selectedEdgeId);
    this.selectedEdgeId = null;
    this.updateEdgeBar();
    this.renderEdges();
    this.pushHistory();
    this.scheduleSave();
    return true;
  }
  bringToFront(nodeId) {
    const el = this.nodeEls.get(nodeId);
    if (!el)
      return;
    this.world.appendChild(el);
  }
  startNodeDrag(evt, nodeId) {
    const additive = evt.ctrlKey || evt.metaKey || evt.shiftKey;
    if (additive) {
      if (this.selection.has(nodeId))
        this.selection.delete(nodeId);
      else
        this.selection.add(nodeId);
    } else if (!this.selection.has(nodeId)) {
      this.selection.clear();
      this.selection.add(nodeId);
    }
    this.paintSelection();
    if (!this.selection.has(nodeId))
      return;
    this.bringToFront(nodeId);
    this.dragMoved = false;
    this.beginNodeMove(evt);
  }
  beginNodeMove(evt) {
    const initial = /* @__PURE__ */ new Map();
    for (const id of this.selection) {
      const node2 = this.nodeMap.get(id);
      if (!node2)
        continue;
      initial.set(node2.id, { x: node2.x, y: node2.y });
      if (node2.type === "group") {
        for (const member of this.groupMembers(node2)) {
          if (!initial.has(member.id)) {
            initial.set(member.id, { x: member.x, y: member.y });
          }
        }
      }
    }
    if (initial.size === 0)
      return;
    this.drag = {
      type: "node",
      pointerId: evt.pointerId,
      startWorld: this.toWorld(evt.clientX, evt.clientY),
      initial
    };
    this.root.setPointerCapture(evt.pointerId);
    this.root.addClass("is-dragging-node");
  }
  startPan(evt) {
    this.drag = {
      type: "pan",
      pointerId: evt.pointerId,
      startClient: { x: evt.clientX, y: evt.clientY },
      startView: { tx: this.tx, ty: this.ty }
    };
    this.root.setPointerCapture(evt.pointerId);
    this.root.addClass("is-panning");
  }
  stopAllPlayback() {
    this.world.querySelectorAll(".noval-bnode.is-playing").forEach((element) => {
      const el = element;
      el.removeClass("is-playing");
      const video = el.querySelector("video");
      if (video) {
        video.pause();
        video.controls = false;
      }
      const play = el.querySelector(".noval-bnode-play");
      if (play)
        play.removeClass("is-hidden");
    });
  }
  clearBox() {
    if (this.boxEl) {
      this.boxEl.remove();
      this.boxEl = null;
    }
    this.boxStart = null;
  }
  startBoxSelect(evt) {
    this.clearBox();
    this.stopAllPlayback();
    if (this.selectedEdgeId) {
      this.selectedEdgeId = null;
      this.paintEdgeSelection();
      this.updateEdgeBar();
    }
    if (!evt.ctrlKey && !evt.metaKey && !evt.shiftKey) {
      this.selection.clear();
      this.paintSelection();
    }
    const rect = this.root.getBoundingClientRect();
    this.boxStart = { x: evt.clientX - rect.left, y: evt.clientY - rect.top };
    this.boxEl = this.root.createDiv({ cls: "noval-select-box" });
    this.boxEl.style.left = `${this.boxStart.x}px`;
    this.boxEl.style.top = `${this.boxStart.y}px`;
    this.drag = { type: "box", pointerId: evt.pointerId };
    this.root.setPointerCapture(evt.pointerId);
  }
  updateBox(evt) {
    var _a;
    if (!this.boxEl || !this.boxStart)
      return;
    const rect = this.root.getBoundingClientRect();
    const cx = evt.clientX - rect.left;
    const cy = evt.clientY - rect.top;
    const left = Math.min(this.boxStart.x, cx);
    const top = Math.min(this.boxStart.y, cy);
    const width = Math.abs(cx - this.boxStart.x);
    const height = Math.abs(cy - this.boxStart.y);
    this.boxEl.style.left = `${left}px`;
    this.boxEl.style.top = `${top}px`;
    this.boxEl.style.width = `${width}px`;
    this.boxEl.style.height = `${height}px`;
    const wx1 = (left - this.tx) / this.scale;
    const wy1 = (top - this.ty) / this.scale;
    const wx2 = (left + width - this.tx) / this.scale;
    const wy2 = (top + height - this.ty) / this.scale;
    this.selection.clear();
    for (const node2 of this.nodes) {
      const el = this.nodeEls.get(node2.id);
      const nh = (_a = el == null ? void 0 : el.offsetHeight) != null ? _a : 100;
      if (node2.x > wx2 || node2.x + node2.width < wx1)
        continue;
      if (node2.y > wy2 || node2.y + nh < wy1)
        continue;
      this.selection.add(node2.id);
    }
    this.paintSelection();
  }
  activateNode(node2) {
    if (node2.type === "group")
      return;
    if (node2.type === "file") {
      const file = this.app.vault.getAbstractFileByPath(node2.file);
      if (file instanceof import_obsidian16.TFile && file.extension.toLowerCase() === "md") {
        void this.openEditor(node2);
      }
      return;
    }
    void this.openEditor(node2);
  }
  paintSelection() {
    for (const [id, el] of this.nodeEls) {
      el.toggleClass("is-selected", this.selection.has(id));
    }
    this.updateFrame();
    this.updateOutlineActive();
  }
  updateFrame() {
    var _a;
    this.updateToolbar();
    const frame = this.frameEl;
    if (!frame)
      return;
    if (this.selection.size <= 1) {
      frame.addClass("is-hidden");
      return;
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const id of this.selection) {
      const node2 = this.nodeMap.get(id);
      if (!node2)
        continue;
      const el = this.nodeEls.get(id);
      const height = (_a = el == null ? void 0 : el.offsetHeight) != null ? _a : 100;
      minX = Math.min(minX, node2.x);
      minY = Math.min(minY, node2.y);
      maxX = Math.max(maxX, node2.x + node2.width);
      maxY = Math.max(maxY, node2.y + height);
    }
    if (!Number.isFinite(minX)) {
      frame.addClass("is-hidden");
      return;
    }
    frame.removeClass("is-hidden");
    frame.style.left = `${minX}px`;
    frame.style.top = `${minY}px`;
    frame.style.width = `${maxX - minX}px`;
    frame.style.height = `${maxY - minY}px`;
  }
  isInsideFrame(point) {
    const frame = this.frameEl;
    if (!frame || frame.hasClass("is-hidden"))
      return false;
    const x = parseFloat(frame.style.left) || 0;
    const y = parseFloat(frame.style.top) || 0;
    const w = parseFloat(frame.style.width) || 0;
    const h = parseFloat(frame.style.height) || 0;
    return point.x >= x && point.x <= x + w && point.y >= y && point.y <= y + h;
  }
  openMedia(path) {
    const file = this.app.vault.getAbstractFileByPath(path);
    if (file instanceof import_obsidian16.TFile)
      new MediaModal(this.app, file).open();
  }
  async createTextNode(point) {
    const node2 = {
      id: createId(),
      type: "text",
      text: "",
      x: Math.round(point.x - DEFAULT_CARD_WIDTH / 2),
      y: Math.round(point.y - 24),
      width: DEFAULT_CARD_WIDTH
    };
    this.nodes.push(node2);
    this.nodeMap.set(node2.id, node2);
    const el = await this.renderNode(node2);
    this.selection.clear();
    this.selection.add(node2.id);
    this.paintSelection();
    this.updateHint();
    this.pushHistory();
    void this.openEditor(node2, el);
    return node2;
  }
  async openEditor(node2, existingEl) {
    const el = existingEl != null ? existingEl : this.nodeEls.get(node2.id);
    if (!el)
      return;
    if (el.hasClass("noval-editing"))
      return;
    const restoreBar = () => window.setTimeout(() => this.updateToolbar(), 0);
    if (node2.type === "text") {
      new InlineEditor(
        el,
        node2.text,
        async (value) => {
          const current = this.nodeMap.get(node2.id);
          if (!current || current.type !== "text")
            return;
          current.text = value;
          await this.renderNode(current);
          this.scheduleSave();
        },
        () => void 0,
        void 0,
        restoreBar
      );
      return;
    }
    if (node2.type === "card") {
      const meta = await readCard(this.app, {
        file: node2.file,
        blockId: node2.blockId,
        linkpath: ""
      });
      if (meta.stale)
        return;
      new InlineEditor(
        el,
        meta.editable,
        async (value) => {
          if (!value.trim())
            return;
          const ok = await writeCard(this.app, meta.ref, meta.timePrefix + value);
          if (ok) {
            const current = this.nodeMap.get(node2.id);
            if (current && current.type === "card") {
              await this.renderNode(current);
            }
            this.scheduleSave();
          }
        },
        () => void 0,
        void 0,
        restoreBar
      );
      return;
    }
    if (node2.type === "file") {
      const file = this.app.vault.getAbstractFileByPath(node2.file);
      if (!(file instanceof import_obsidian16.TFile) || file.extension.toLowerCase() !== "md")
        return;
      const content = await this.app.vault.read(file);
      new MarkdownNodeEditor(
        this.app,
        el,
        file,
        content,
        async (target, body) => {
          const current = this.nodeMap.get(node2.id);
          if (!current || current.type !== "file")
            return;
          if (body !== content) {
            await this.app.vault.modify(target, body);
          }
          current.file = target.path;
          await this.renderNode(current);
          this.scheduleSave();
        },
        () => void 0,
        restoreBar
      );
    }
  }
  async importExternalFile(file) {
    var _a, _b;
    try {
      const buffer = await file.arrayBuffer();
      const config = (_b = (_a = this.app.vault).getConfig) == null ? void 0 : _b.call(_a, "attachmentFolderPath");
      let dir = typeof config === "string" ? config : "Attachments";
      if (dir === "/" || dir === "./")
        dir = "";
      dir = dir.replace(/^\.\//, "").replace(/\/$/, "");
      if (dir && !await this.app.vault.adapter.exists(dir)) {
        try {
          await this.app.vault.createFolder(dir);
        } catch (error) {
        }
      }
      const dot = file.name.lastIndexOf(".");
      const base = dot > 0 ? file.name.slice(0, dot) : file.name;
      const ext = dot > 0 ? file.name.slice(dot) : "";
      let name = file.name;
      let path = dir ? `${dir}/${name}` : name;
      let index = 1;
      while (await this.app.vault.adapter.exists(path)) {
        name = `${base} ${index}${ext}`;
        path = dir ? `${dir}/${name}` : name;
        index += 1;
      }
      await this.app.vault.createBinary(path, buffer);
      return path;
    } catch (error) {
      console.error("[Noval-S] import file failed", error);
      return null;
    }
  }
  resolveUri(uri) {
    try {
      const url = new URL(uri);
      if (!url.protocol.startsWith("obsidian"))
        return null;
      const file = url.searchParams.get("file");
      if (!file)
        return null;
      const dest = this.app.metadataCache.getFirstLinkpathDest(file, "");
      return dest ? dest.path : null;
    } catch (error) {
      return null;
    }
  }
  async addCardNode(file, blockId, point) {
    const node2 = {
      id: createId(),
      type: "card",
      file,
      blockId,
      x: Math.round(point.x - DEFAULT_CARD_WIDTH / 2),
      y: Math.round(point.y - 60),
      width: DEFAULT_CARD_WIDTH
    };
    this.nodes.push(node2);
    this.nodeMap.set(node2.id, node2);
    await this.renderNode(node2);
    this.updateHint();
    this.pushHistory();
    this.scheduleSave();
  }
  async addFileNode(file, point) {
    const target = this.app.vault.getAbstractFileByPath(file);
    const width = DEFAULT_FILE_WIDTH;
    const ext = target instanceof import_obsidian16.TFile ? target.extension.toLowerCase() : "";
    const isImage = IMAGE_EXT2.includes(ext);
    const isNote = ext === "md";
    const node2 = {
      id: createId(),
      type: "file",
      file,
      x: Math.round(point.x - width / 2),
      y: Math.round(point.y - 100),
      width,
      height: isImage ? 240 : isNote ? 320 : void 0
    };
    this.nodes.push(node2);
    this.nodeMap.set(node2.id, node2);
    await this.renderNode(node2);
    this.updateHint();
    this.pushHistory();
    this.scheduleSave();
    return node2;
  }
  toggleOutlinePanel() {
    if (this.outlinePanel) {
      this.closeOutlinePanel();
      return;
    }
    this.openOutlinePanel();
  }
  /** Opens the floating outline. Public so a command can reach it directly. */
  openOutlinePanel() {
    if (this.outlinePanel) {
      this.renderOutlinePanel();
      return;
    }
    const panel = this.root.createDiv({ cls: "noval-outline-panel" });
    panel.style.left = `${this.outlinePos.left}px`;
    panel.style.top = `${this.outlinePos.top}px`;
    panel.addEventListener("pointerdown", (evt) => evt.stopPropagation());
    panel.addEventListener("dblclick", (evt) => evt.stopPropagation());
    panel.addEventListener("wheel", (evt) => evt.stopPropagation(), { passive: true });
    const head = panel.createDiv({ cls: "noval-outline-head" });
    const headIcon = head.createDiv({ cls: "noval-outline-head-icon" });
    (0, import_obsidian16.setIcon)(headIcon, "list-tree");
    head.createDiv({ cls: "noval-outline-head-title", text: "\u5927\u7EB2" });
    this.outlineMetaEl = head.createDiv({ cls: "noval-outline-head-meta" });
    head.createDiv({ cls: "noval-outline-head-spacer" });
    const closeBtn = head.createEl("button", {
      cls: "noval-outline-head-btn",
      attr: { "aria-label": "\u5173\u95ED" }
    });
    (0, import_obsidian16.setIcon)(closeBtn, "x");
    closeBtn.addEventListener("click", () => this.closeOutlinePanel());
    this.outlineBodyEl = panel.createDiv({ cls: "noval-outline-body" });
    this.outlinePanel = panel;
    this.installOutlineDrag(panel, head);
    this.outlineSignatureCache = "";
    this.renderOutlinePanel();
    this.outlineSignatureCache = this.outlineSignature();
  }
  closeOutlinePanel() {
    if (this.outlineTimer !== null) {
      window.clearTimeout(this.outlineTimer);
      this.outlineTimer = null;
    }
    if (this.outlinePanel) {
      this.outlinePos = {
        left: this.outlinePanel.offsetLeft,
        top: this.outlinePanel.offsetTop
      };
      this.outlinePanel.remove();
    }
    this.outlinePanel = null;
    this.outlineBodyEl = null;
    this.outlineMetaEl = null;
  }
  installOutlineDrag(panel, head) {
    let start = null;
    head.addEventListener("pointerdown", (evt) => {
      if (evt.target.closest("button"))
        return;
      start = {
        x: evt.clientX,
        y: evt.clientY,
        left: panel.offsetLeft,
        top: panel.offsetTop
      };
      head.setPointerCapture(evt.pointerId);
      panel.addClass("is-dragging");
    });
    head.addEventListener("pointermove", (evt) => {
      if (!start)
        return;
      panel.style.left = `${Math.round(start.left + evt.clientX - start.x)}px`;
      panel.style.top = `${Math.round(start.top + evt.clientY - start.y)}px`;
    });
    const end = (evt) => {
      if (!start)
        return;
      start = null;
      panel.removeClass("is-dragging");
      try {
        head.releasePointerCapture(evt.pointerId);
      } catch (error) {
      }
    };
    head.addEventListener("pointerup", end);
    head.addEventListener("pointercancel", end);
  }
  renderOutlinePanel() {
    const body = this.outlineBodyEl;
    if (!body)
      return;
    const scrollTop = body.scrollTop;
    body.empty();
    const inputs = this.nodes.map((node2) => ({
      id: node2.id,
      x: node2.x,
      y: node2.y,
      kind: node2.type
    }));
    const result = buildOutline(inputs, this.edges, (input) => this.outlineInfoOf(input));
    if (result.nodeCount === 0) {
      body.createDiv({
        cls: "noval-outline-empty",
        text: "\u767D\u677F\u4E0A\u8FD8\u6CA1\u6709\u8282\u70B9\u3002\u65B0\u5EFA\u5361\u7247\u6216\u4FBF\u7B7E\u540E\uFF0C\u8FD9\u91CC\u4F1A\u6309\u7ED3\u6784\u5217\u51FA\u5B83\u4EEC\u3002"
      });
      this.updateOutlineMeta(result);
      return;
    }
    for (const item of result.roots) {
      this.renderOutlineItem(body, item, 0);
    }
    if (result.cycle) {
      body.createDiv({
        cls: "noval-outline-note",
        text: "\u68C0\u6D4B\u5230\u5FAA\u73AF\u7684\u63A8\u5BFC/\u56E0\u679C\u5173\u7CFB\uFF0C\u73AF\u4E0A\u7684\u4E00\u6761\u8FDE\u7EBF\u5DF2\u5728\u5927\u7EB2\u4E2D\u8DF3\u8FC7\u3002"
      });
    } else if (!result.hasHierarchy) {
      body.createDiv({
        cls: "noval-outline-note",
        text: "\u8FD8\u6CA1\u6709\u63A8\u5BFC\u6216\u56E0\u679C\u8FDE\u7EBF\uFF0C\u8282\u70B9\u6309\u4F4D\u7F6E\u5E73\u94FA\u3002\u7ED9\u8FDE\u7EBF\u8BBE\u7F6E\u300C\u63A8\u5BFC\u300D\u6216\u300C\u56E0\u679C\u300D\u5373\u53EF\u751F\u6210\u5C42\u7EA7\u3002"
      });
    }
    this.updateOutlineMeta(result);
    body.scrollTop = scrollTop;
  }
  updateOutlineMeta(result) {
    if (!this.outlineMetaEl)
      return;
    const parts = [`${result.nodeCount} \u4E2A\u8282\u70B9`];
    if (result.hasHierarchy)
      parts.push(result.hasSequence ? "\u5206\u5C42 + \u987A\u5E8F" : "\u5206\u5C42");
    else
      parts.push("\u5E73\u94FA");
    this.outlineMetaEl.setText(parts.join(" \xB7 "));
  }
  renderOutlineItem(host, item, depth) {
    const collapsed = this.outlineCollapsed.has(item.id);
    const row = host.createDiv({ cls: "noval-outline-row" });
    row.dataset.nodeId = item.id;
    row.toggleClass("is-root", depth === 0);
    row.toggleClass("is-active", this.selection.has(item.id));
    row.toggleClass("is-group", item.kind === "group");
    if (item.children.length > 0) {
      const toggle = row.createEl("button", {
        cls: "noval-outline-toggle",
        attr: { "aria-label": collapsed ? "\u5C55\u5F00" : "\u6298\u53E0" }
      });
      (0, import_obsidian16.setIcon)(toggle, collapsed ? "chevron-right" : "chevron-down");
      toggle.addEventListener("click", (evt) => {
        evt.stopPropagation();
        if (collapsed)
          this.outlineCollapsed.delete(item.id);
        else
          this.outlineCollapsed.add(item.id);
        this.renderOutlinePanel();
      });
    } else {
      row.createDiv({ cls: "noval-outline-toggle is-empty" });
    }
    const main = row.createDiv({ cls: "noval-outline-main" });
    const titleRow = main.createDiv({ cls: "noval-outline-title-row" });
    const title = titleRow.createDiv({ cls: "noval-outline-title", text: item.title });
    title.setAttribute("title", item.title);
    if (item.relation) {
      titleRow.createSpan({
        cls: `noval-outline-relation is-${item.relation}`,
        text: item.relation === "derives" ? "\u63A8\u5BFC" : "\u56E0\u679C"
      });
    }
    const badges = titleRow.createDiv({ cls: "noval-outline-badges" });
    if (item.badges.supports > 0) {
      badges.createSpan({
        cls: "noval-outline-badge is-supports",
        text: `\u652F\u6301 ${item.badges.supports}`
      });
    }
    if (item.badges.refutes > 0) {
      badges.createSpan({
        cls: "noval-outline-badge is-refutes",
        text: `\u53CD\u9A73 ${item.badges.refutes}`
      });
    }
    if (item.badges.source > 0) {
      badges.createSpan({
        cls: "noval-outline-badge is-source",
        text: `\u6765\u6E90 ${item.badges.source}`
      });
    }
    if (item.snippet) {
      main.createDiv({ cls: "noval-outline-snippet", text: item.snippet });
    }
    row.addEventListener("click", () => this.focusNodeInBoard(item.id));
    if (collapsed || item.children.length === 0)
      return;
    const kids = host.createDiv({ cls: "noval-outline-children" });
    for (const child of item.children) {
      this.renderOutlineItem(kids, child, depth + 1);
    }
  }
  focusNodeInBoard(nodeId) {
    var _a, _b;
    const node2 = this.nodeMap.get(nodeId);
    if (!node2)
      return;
    const el = this.nodeEls.get(nodeId);
    const height = (_b = (_a = el == null ? void 0 : el.offsetHeight) != null ? _a : node2.height) != null ? _b : 100;
    const rect = this.root.getBoundingClientRect();
    const centerX = node2.x + node2.width / 2;
    const centerY = node2.y + height / 2;
    this.tx = rect.width / 2 - centerX * this.scale;
    this.ty = rect.height / 2 - centerY * this.scale;
    this.selectedEdgeId = null;
    this.selection.clear();
    this.selection.add(nodeId);
    this.paintSelection();
    this.paintEdgeSelection();
    this.applyTransform();
    this.updateHint();
    this.scheduleSave();
  }
  updateOutlineActive() {
    if (!this.outlinePanel)
      return;
    const rows = this.outlinePanel.querySelectorAll(".noval-outline-row");
    rows.forEach((row) => {
      row.toggleClass(
        "is-active",
        !!row.dataset.nodeId && this.selection.has(row.dataset.nodeId)
      );
    });
  }
  scheduleOutlineRefresh() {
    if (!this.outlinePanel)
      return;
    if (this.outlineTimer !== null)
      window.clearTimeout(this.outlineTimer);
    this.outlineTimer = window.setTimeout(() => {
      this.outlineTimer = null;
      if (!this.outlinePanel)
        return;
      const signature = this.outlineSignature();
      if (signature === this.outlineSignatureCache)
        return;
      this.outlineSignatureCache = signature;
      this.renderOutlinePanel();
    }, 220);
  }
  outlineSignature() {
    const nodes = this.nodes.map((node2) => {
      var _a;
      const label = node2.type === "group" ? (_a = node2.label) != null ? _a : "" : "";
      return `${node2.id}@${Math.round(node2.x)},${Math.round(node2.y)}:${node2.type}:${label}`;
    }).join("|");
    const edges = this.edges.map((edge) => {
      var _a;
      return `${edge.from}>${edge.to}:${(_a = edge.relation) != null ? _a : ""}`;
    }).join("|");
    const text = this.nodes.map((node2) => {
      var _a;
      return ((_a = this.nodeText.get(node2.id)) != null ? _a : "").slice(0, 120);
    }).join("|");
    return `${nodes}##${edges}##${text}`;
  }
  /** Opens the Markdown export dialog. Public so a command can reach it. */
  openExportModal() {
    var _a, _b;
    const inputs = this.nodes.map((node2) => ({
      id: node2.id,
      x: node2.x,
      y: node2.y,
      kind: node2.type
    }));
    const result = buildOutline(inputs, this.edges, (input) => this.outlineInfoOf(input));
    const infoById = /* @__PURE__ */ new Map();
    const collect = (items) => {
      for (const item of items) {
        infoById.set(item.id, this.exportInfoOf(item));
        collect(item.children);
      }
    };
    collect(result.roots);
    new MarkdownExportModal(this.app, {
      boardTitle: (_b = (_a = this.file) == null ? void 0 : _a.basename) != null ? _b : "\u767D\u677F",
      nodeCount: result.nodeCount,
      build: (format) => {
        var _a2, _b2;
        return buildExportMarkdown(
          {
            boardTitle: (_b2 = (_a2 = this.file) == null ? void 0 : _a2.basename) != null ? _b2 : "\u767D\u677F",
            outline: result,
            infoOf: (id) => {
              var _a3;
              return (_a3 = infoById.get(id)) != null ? _a3 : { title: "\u672A\u547D\u540D", body: "" };
            },
            edges: this.edges,
            titleOf: (id) => {
              var _a3, _b3;
              return (_b3 = (_a3 = infoById.get(id)) == null ? void 0 : _a3.title) != null ? _b3 : this.exportTitleOf(id);
            }
          },
          format
        );
      },
      save: (markdown) => this.saveExportNote(markdown)
    }).open();
  }
  exportTitleOf(id) {
    const node2 = this.nodeMap.get(id);
    if (!node2)
      return "\u672A\u547D\u540D";
    return this.outlineInfoOf({ id, x: node2.x, y: node2.y, kind: node2.type }).title;
  }
  exportInfoOf(item) {
    var _a;
    const node2 = this.nodeMap.get(item.id);
    if (!node2 || node2.type === "group")
      return { title: item.title, body: "" };
    if (node2.type === "file") {
      return { title: item.title, body: `[[${node2.file}|${item.title}]]` };
    }
    const full = (_a = this.nodeText.get(node2.id)) != null ? _a : node2.type === "text" ? node2.text : "";
    return { title: item.title, body: this.exportBody(full) };
  }
  /** The first line already became the heading; the rest is the body. */
  exportBody(text) {
    const lines = text.split(/\r?\n/);
    const first = lines.findIndex((line) => line.trim() !== "");
    if (first === -1)
      return "";
    return lines.slice(first + 1).join("\n").trim();
  }
  async saveExportNote(markdown) {
    var _a, _b, _c, _d;
    const boardPath = (_b = (_a = this.file) == null ? void 0 : _a.path) != null ? _b : "";
    const folder = boardPath.includes("/") ? boardPath.slice(0, boardPath.lastIndexOf("/")) : "";
    const base = ((_d = (_c = this.file) == null ? void 0 : _c.basename) != null ? _d : "\u767D\u677F").replace(/[\\/:*?"<>|]/g, " ").trim() || "\u767D\u677F";
    const adapter = this.app.vault.adapter;
    let name = `${base}.md`;
    let path = folder ? `${folder}/${name}` : name;
    let index = 1;
    while (await adapter.exists(path)) {
      name = `${base} ${index}.md`;
      path = folder ? `${folder}/${name}` : name;
      index += 1;
    }
    const file = await this.app.vault.create(path, markdown);
    return file.path;
  }
  outlineInfoOf(node2) {
    var _a, _b, _c;
    const source = this.nodeMap.get(node2.id);
    if (!source)
      return { title: "\u672A\u547D\u540D" };
    if (source.type === "group") {
      return { title: ((_a = source.label) == null ? void 0 : _a.trim()) || "\u672A\u547D\u540D\u5206\u7EC4" };
    }
    if (source.type === "file") {
      const file = this.app.vault.getAbstractFileByPath(source.file);
      const name = file instanceof import_obsidian16.TFile ? file.basename : (_b = source.file.split("/").pop()) != null ? _b : "\u6587\u4EF6";
      const body = this.nodeText.get(source.id);
      const snippet = body ? this.outlineSnippet(body) : "";
      return { title: name, snippet: snippet || void 0 };
    }
    const text = (_c = this.nodeText.get(source.id)) != null ? _c : source.type === "text" ? source.text : "";
    return this.outlineTextInfo(text);
  }
  outlineTextInfo(text) {
    const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    if (lines.length === 0)
      return { title: "\u672A\u547D\u540D" };
    const cleaned = lines.map((line) => this.outlineClean(line)).filter(Boolean);
    if (cleaned.length === 0)
      return { title: "\u672A\u547D\u540D" };
    const title = cleaned[0];
    const snippet = cleaned.slice(1).join(" ");
    return {
      title: this.outlineTruncate(title, 40),
      snippet: snippet ? this.outlineTruncate(snippet, 70) : void 0
    };
  }
  outlineSnippet(text) {
    const lines = text.split(/\r?\n/).map((line) => this.outlineClean(line)).filter(Boolean);
    return lines.length > 1 ? this.outlineTruncate(lines.slice(1).join(" "), 70) : "";
  }
  /** Strips the Markdown that would only add noise in a one-line outline. */
  outlineClean(raw) {
    return raw.replace(/^\s{0,3}#{1,6}\s+/, "").replace(/^\s*>\s?/, "").replace(/^\s*[-*+]\s+\[[ xX]\]\s+/, "").replace(/^\s*[-*+]\s+/, "").replace(/!?\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_match, target, alias) => {
      if (alias)
        return alias;
      const clean2 = target.split("#")[0];
      return clean2.split("/").pop() || target;
    }).replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/`([^`]*)`/g, "$1").replace(/\*\*|__|~~/g, "").replace(/(^|\s)#[\p{L}\p{N}_/-]+/gu, " ").replace(/\s+/g, " ").trim();
  }
  outlineTruncate(text, max) {
    const chars = Array.from(text);
    return chars.length > max ? `${chars.slice(0, max).join("")}\u2026` : text;
  }
  scheduleSave() {
    if (!this.loaded)
      return;
    this.scheduleOutlineRefresh();
    if (this.saveTimer !== null)
      window.clearTimeout(this.saveTimer);
    this.saveTimer = window.setTimeout(() => {
      this.saveTimer = null;
      this.requestSave();
    }, 500);
  }
  serialize() {
    return {
      version: 1,
      edges: this.edges,
      nodes: this.nodes.map((node2) => ({
        ...node2,
        x: Math.round(node2.x),
        y: Math.round(node2.y)
      })),
      viewport: {
        tx: Math.round(this.tx),
        ty: Math.round(this.ty),
        scale: Number(this.scale.toFixed(3))
      }
    };
  }
};
_BoardView.HISTORY_LIMIT = 60;
var BoardView = _BoardView;
function createId() {
  return Math.random().toString(36).slice(2, 10);
}
function normalizeTags(text) {
  return text.replace(/([^\s#\w])#([\p{L}\p{N}_/-]+)/gu, "$1 #$2");
}
var import_obsidian17 = require("obsidian");
var BoardPickerModal = class extends import_obsidian17.FuzzySuggestModal {
  constructor(app, onPick) {
    super(app);
    this.onPick = onPick;
    this.setPlaceholder("\u9009\u62E9\u8981\u6253\u5F00\u7684\u767D\u677F");
  }
  getItems() {
    return listBoards(this.app);
  }
  getItemText(file) {
    return file.basename;
  }
  onChooseItem(file) {
    this.onPick(file);
  }
};
var ContextMenuInjector = class {
  constructor(app, registry, resolveContext) {
    this.app = app;
    this.registry = registry;
    this.resolveContext = resolveContext;
  }
  install(plugin) {
    const workspace = this.app.workspace;
    plugin.registerEvent(
      workspace.on("canvas:node-menu", (menu, node2) => {
        try {
          this.inject(menu, node2);
        } catch (error) {
          console.error("[Noval-S] menu injection failed", error);
        }
      })
    );
  }
  inject(menu, node2) {
    var _a;
    const data = typeof node2.getData === "function" ? (_a = node2.getData()) != null ? _a : {} : node2;
    const nodeId = data.id;
    if (!nodeId)
      return;
    const ctx = this.resolveContext(nodeId);
    if (!ctx)
      return;
    const actions = this.registry.forContext(ctx);
    if (actions.length === 0)
      return;
    menu.addSeparator();
    for (const action of actions) {
      menu.addItem((item) => {
        var _a2;
        item.setTitle(action.label).setIcon((_a2 = action.icon) != null ? _a2 : "dot").onClick(() => {
          void action.run(ctx);
        });
      });
    }
  }
};
var import_obsidian18 = require("obsidian");
var CardEditorModal = class extends import_obsidian18.Modal {
  constructor(app, meta, onSave) {
    super(app);
    this.meta = meta;
    this.onSave = onSave;
    this.value = meta.body;
  }
  onOpen() {
    const { contentEl, titleEl, modalEl } = this;
    modalEl.addClass("noval-editor-modal");
    titleEl.setText("\u7F16\u8F91\u5361\u7247");
    const metaEl = contentEl.createDiv({ cls: "noval-editor-meta" });
    metaEl.setText(this.describe());
    const textarea = contentEl.createEl("textarea", { cls: "noval-editor-input" });
    textarea.value = this.value;
    textarea.addEventListener("input", () => {
      this.value = textarea.value;
    });
    textarea.addEventListener("keydown", (evt) => {
      if ((evt.ctrlKey || evt.metaKey) && evt.key === "Enter") {
        evt.preventDefault();
        void this.submit();
      }
    });
    window.setTimeout(() => {
      textarea.focus();
      const end = textarea.value.length;
      textarea.setSelectionRange(end, end);
    }, 40);
    const footer = contentEl.createDiv({ cls: "noval-editor-footer" });
    const cancel = footer.createEl("button", { text: "\u53D6\u6D88" });
    cancel.addEventListener("click", () => this.close());
    const save = footer.createEl("button", { text: "\u4FDD\u5B58", cls: "mod-cta" });
    save.addEventListener("click", () => {
      void this.submit();
    });
  }
  describe() {
    const parts = [];
    if (this.meta.tags.length > 0)
      parts.push(this.meta.tags.map((t) => `#${t}`).join(" "));
    if (this.meta.date)
      parts.push(this.meta.date);
    if (this.meta.time)
      parts.push(this.meta.time);
    parts.push(this.meta.ref.file.replace(/\.md$/, ""));
    return parts.join(" \xB7 ");
  }
  async submit() {
    if (this.value === this.meta.body) {
      this.close();
      return;
    }
    const ok = await this.onSave(this.value);
    if (!ok) {
      new import_obsidian18.Notice("\u4FDD\u5B58\u5931\u8D25\uFF1A\u5361\u7247\u53EF\u80FD\u5DF2\u79FB\u52A8\u6216\u5220\u9664");
      return;
    }
    this.close();
  }
  onClose() {
    this.contentEl.empty();
  }
};
var import_obsidian20 = require("obsidian");
var import_obsidian19 = require("obsidian");
var PRESETS = {
  deepseek: { name: "DeepSeek", protocol: "openai", baseUrl: "https://api.deepseek.com/v1", model: "deepseek-chat" },
  kimi: { name: "Kimi", protocol: "openai", baseUrl: "https://api.moonshot.cn/v1", model: "moonshot-v1-8k" },
  zhipu: { name: "\u667A\u8C31 GLM", protocol: "openai", baseUrl: "https://open.bigmodel.cn/api/paas/v4", model: "glm-4-flash" },
  qwen: { name: "\u901A\u4E49\u5343\u95EE", protocol: "openai", baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1", model: "qwen-plus" },
  openai: { name: "OpenAI", protocol: "openai", baseUrl: "https://api.openai.com/v1", model: "gpt-4o-mini" },
  anthropic: { name: "Anthropic", protocol: "anthropic", baseUrl: "https://api.anthropic.com", model: "claude-sonnet-4-20250514" },
  ollama: { name: "\u672C\u5730 Ollama", protocol: "openai", baseUrl: "http://localhost:11434/v1", model: "qwen2.5" }
};
var AIProfileModal = class extends import_obsidian19.Modal {
  constructor(app, profile, onSubmit) {
    super(app);
    this.onSubmit = onSubmit;
    this.probing = false;
    this.fieldsEl = null;
    this.draft = profile ? { ...profile } : {
      id: `p${Date.now()}`,
      name: "",
      protocol: "openai",
      baseUrl: "",
      model: "",
      apiKey: "",
      capability: inferCapability(""),
      thinking: "auto",
      cache: true
    };
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("noval-ai-modal");
    contentEl.createEl("h3", { text: this.draft.name ? "\u7F16\u8F91\u6A21\u578B\u914D\u7F6E" : "\u6DFB\u52A0\u6A21\u578B\u914D\u7F6E" });
    new import_obsidian19.Setting(contentEl).setName("\u5FEB\u901F\u586B\u5165").setDesc("\u9009\u4E00\u4E2A\u670D\u52A1\u81EA\u52A8\u586B\u597D\u5730\u5740\u548C\u6A21\u578B\uFF0CKey \u4ECD\u9700\u81EA\u5DF1\u586B\u3002").addDropdown((dropdown) => {
      dropdown.addOption("", "\u9009\u62E9\u670D\u52A1\u2026");
      for (const [key, preset] of Object.entries(PRESETS)) {
        dropdown.addOption(key, preset.name);
      }
      dropdown.onChange((value) => {
        const preset = PRESETS[value];
        if (!preset)
          return;
        this.draft.name = preset.name;
        this.draft.protocol = preset.protocol;
        this.draft.baseUrl = preset.baseUrl;
        this.draft.model = preset.model;
        this.draft.capability = inferCapability(preset.model);
        this.refreshFields();
        dropdown.setValue("");
      });
    });
    this.fieldsEl = contentEl.createDiv();
    new import_obsidian19.Setting(contentEl).addButton((button) => button.setButtonText("\u53D6\u6D88").onClick(() => this.close())).addButton((button) => button.setButtonText("\u4FDD\u5B58").setCta().onClick(() => this.submit()));
    this.renderFields();
  }
  renderFields() {
    var _a;
    const host = this.fieldsEl;
    if (!host)
      return;
    host.empty();
    new import_obsidian19.Setting(host).setName("\u540D\u79F0").addText((text) => {
      text.setPlaceholder("\u4F8B\u5982 DeepSeek").setValue(this.draft.name).onChange((value) => {
        this.draft.name = value.trim();
      });
    });
    new import_obsidian19.Setting(host).setName("\u63A5\u53E3\u534F\u8BAE").addDropdown(
      (dropdown) => dropdown.addOption("openai", "OpenAI \u517C\u5BB9").addOption("anthropic", "Anthropic Messages").setValue(this.draft.protocol).onChange((value) => {
        this.draft.protocol = value === "anthropic" ? "anthropic" : "openai";
      })
    );
    new import_obsidian19.Setting(host).setName("\u63A5\u53E3\u5730\u5740").setDesc("\u4F8B\u5982 https://api.deepseek.com/v1").addText((text) => {
      text.setPlaceholder("https://").setValue(this.draft.baseUrl).onChange((value) => {
        this.draft.baseUrl = value.trim();
      });
    });
    new import_obsidian19.Setting(host).setName("\u6A21\u578B").setDesc("\u6539\u52A8\u6A21\u578B\u540D\u540E\uFF0C\u80FD\u529B\u503C\u4F1A\u6309\u540D\u5B57\u91CD\u65B0\u63A8\u65AD\uFF1B\u4E5F\u53EF\u70B9\u4E0B\u9762\u7684\u300C\u63A2\u6D4B\u300D\u3002").addText((text) => {
      text.setPlaceholder("deepseek-chat").setValue(this.draft.model).onChange((value) => {
        var _a2;
        this.draft.model = value.trim();
        if (((_a2 = this.draft.capability) == null ? void 0 : _a2.source) !== "manual") {
          this.draft.capability = inferCapability(this.draft.model);
        }
      });
    });
    new import_obsidian19.Setting(host).setName("API Key").setDesc("\u4EC5\u4FDD\u5B58\u5728\u672C\u673A\u63D2\u4EF6\u914D\u7F6E\u4E2D\u3002").addText((text) => {
      text.inputEl.type = "password";
      text.setPlaceholder("sk-\u2026").setValue(this.draft.apiKey).onChange((value) => {
        this.draft.apiKey = value.trim();
      });
    });
    host.createEl("h4", { text: "\u6A21\u578B\u80FD\u529B" });
    host.createDiv({
      cls: "noval-ai-hint",
      text: "\u8FD9\u4E24\u9879\u586B\u7684\u662F\u300C\u8FD9\u4E2A\u6A21\u578B\u80FD\u5403\u591A\u5C11\u300D\uFF0C\u4E0D\u662F\u63D2\u4EF6\u7684\u9650\u5236\u3002\u7559\u7A7A\u8868\u793A\u6309\u6A21\u578B\u540D\u81EA\u52A8\u63A8\u65AD\uFF1B\u586B\u9519\u4E86\u53EA\u4F1A\u8BA9\u63D2\u4EF6\u5C11\u7528\u6216\u591A\u7528\u4E00\u70B9\u4F59\u91CF\uFF0C\u4E0D\u4F1A\u635F\u574F\u6570\u636E\u3002"
    });
    const capability = (_a = this.draft.capability) != null ? _a : inferCapability(this.draft.model);
    new import_obsidian19.Setting(host).setName("\u4E0A\u4E0B\u6587\u7A97\u53E3\uFF08token\uFF09").setDesc(`\u5F53\u524D\uFF1A${describeCapability(capability)} \xB7 ${capabilitySourceLabel(capability.source)}`).addText((text) => {
      text.inputEl.type = "number";
      text.setPlaceholder(String(capability.contextWindow)).setValue(String(capability.contextWindow)).onChange((value) => {
        var _a2, _b;
        if (!value.trim()) {
          this.draft.capability = inferCapability(this.draft.model);
          return;
        }
        const parsed = Number(value);
        if (!Number.isFinite(parsed) || parsed < 1e3)
          return;
        this.draft.capability = {
          contextWindow: Math.round(parsed),
          maxOutput: (_b = (_a2 = this.draft.capability) == null ? void 0 : _a2.maxOutput) != null ? _b : 8192,
          source: "manual"
        };
      });
    });
    new import_obsidian19.Setting(host).setName("\u5355\u6B21\u8F93\u51FA\u4E0A\u9650\uFF08token\uFF09").setDesc(
      "\u6A21\u578B\u4E00\u6B21\u6700\u591A\u80FD\u5199\u591A\u5C11\u3002\u601D\u8003\u8FC7\u7A0B\u4E5F\u82B1\u8FD9\u4EFD\u989D\u5EA6\uFF0C\u6240\u4EE5\u5E26\u601D\u8003\u7684\u6A21\u578B\u5EFA\u8BAE 16384 \u4EE5\u4E0A\u3002"
    ).addText((text) => {
      text.inputEl.type = "number";
      text.setPlaceholder(String(capability.maxOutput)).setValue(String(capability.maxOutput)).onChange((value) => {
        var _a2, _b, _c, _d;
        if (!value.trim()) {
          const inferred = inferCapability(this.draft.model);
          this.draft.capability = {
            contextWindow: (_b = (_a2 = this.draft.capability) == null ? void 0 : _a2.contextWindow) != null ? _b : inferred.contextWindow,
            maxOutput: inferred.maxOutput,
            source: inferred.source
          };
          return;
        }
        const parsed = Number(value);
        if (!Number.isFinite(parsed) || parsed < 64)
          return;
        this.draft.capability = {
          contextWindow: (_d = (_c = this.draft.capability) == null ? void 0 : _c.contextWindow) != null ? _d : 128e3,
          maxOutput: Math.round(parsed),
          source: "manual"
        };
      });
    });
    new import_obsidian19.Setting(host).setName("\u63A2\u6D4B\u771F\u5B9E\u4E0A\u9650").setDesc("\u5411\u63A5\u53E3\u95EE\u4E00\u6B21\uFF0C\u80FD\u8BFB\u5230\u5C31\u5199\u8FDB\u6765\uFF1B\u8BFB\u4E0D\u5230\u4F1A\u8BF4\u660E\u539F\u56E0\uFF0C\u4E0D\u4F1A\u778E\u731C\u3002").addButton(
      (button) => button.setButtonText(this.probing ? "\u63A2\u6D4B\u4E2D\u2026" : "\u63A2\u6D4B").onClick(async () => {
        var _a2, _b;
        if (this.probing)
          return;
        if (!this.draft.baseUrl.trim() || !this.draft.model.trim() || !this.draft.apiKey.trim()) {
          new import_obsidian19.Notice("\u5148\u586B\u597D\u5730\u5740\u3001\u6A21\u578B\u548C Key \u518D\u63A2\u6D4B");
          return;
        }
        this.probing = true;
        this.renderFields();
        try {
          const result = await probeCapability({
            ...this.draft,
            capability: (_a2 = this.draft.capability) != null ? _a2 : inferCapability(this.draft.model)
          });
          if (result.capability) {
            this.draft.capability = result.capability;
            new import_obsidian19.Notice(`\u5DF2\u63A2\u6D4B\uFF1A${describeCapability(result.capability)}`);
          } else {
            new import_obsidian19.Notice((_b = result.notes[0]) != null ? _b : "\u6CA1\u6709\u63A2\u6D4B\u5230\uFF0C\u4FDD\u7559\u5F53\u524D\u503C");
          }
        } catch (error) {
          new import_obsidian19.Notice(`\u63A2\u6D4B\u5931\u8D25\uFF1A${error instanceof Error ? error.message : String(error)}`);
        } finally {
          this.probing = false;
          this.renderFields();
        }
      })
    );
    host.createEl("h4", { text: "\u8C03\u7528\u504F\u597D" });
    new import_obsidian19.Setting(host).setName("\u601D\u8003\u6A21\u5F0F").setDesc(
      "\u81EA\u52A8\uFF1A\u4E0D\u53D1\u9001\u601D\u8003\u53C2\u6570\uFF0C\u6CBF\u7528\u6A21\u578B\u9ED8\u8BA4\u884C\u4E3A\u3002\u5F00\u542F\uFF1A\u663E\u5F0F\u8BF7\u6C42\u63A8\u7406\uFF0C\u4F1A\u6D88\u8017\u8F93\u51FA\u989D\u5EA6\u3002\u5173\u95ED\uFF1A\u8DF3\u8FC7\u63A8\u7406\uFF0C\u6B63\u6587\u66F4\u591A\u3001\u54CD\u5E94\u66F4\u5FEB\uFF0C\u5206\u6790\u6DF1\u5EA6\u53EF\u80FD\u4E0B\u964D\u3002"
    ).addDropdown(
      (dropdown) => {
        var _a2;
        return dropdown.addOption("auto", "\u81EA\u52A8\uFF08\u6CBF\u7528\u6A21\u578B\u9ED8\u8BA4\uFF09").addOption("on", "\u5F00\u542F\uFF08\u663E\u5F0F\u542F\u7528\u63A8\u7406\uFF09").addOption("off", "\u5173\u95ED\uFF08\u8DF3\u8FC7\u63A8\u7406\uFF09").setValue((_a2 = this.draft.thinking) != null ? _a2 : "auto").onChange((value) => {
          this.draft.thinking = value;
        });
      }
    );
    new import_obsidian19.Setting(host).setName("\u7F13\u5B58\u524D\u7F00").setDesc(
      "\u4EC5 Anthropic \u534F\u8BAE\u751F\u6548\uFF1A\u7ED9\u767D\u677F\u5185\u5BB9\u6253\u7F13\u5B58\u6807\u8BB0\uFF0C\u8FDE\u7EED\u8FFD\u95EE\u65F6\u8F93\u5165\u8D39\u5927\u5E45\u4E0B\u964D\uFF08\u5B9E\u6D4B\u53EF\u7701 99%\uFF09\u3002\u7F51\u5173\u4E0D\u652F\u6301\u65F6\u4F1A\u81EA\u52A8\u53BB\u6389\u91CD\u8BD5\u3002"
    ).addToggle(
      (toggle) => toggle.setValue(this.draft.cache !== false).onChange((value) => {
        this.draft.cache = value;
      })
    );
  }
  /** Keeps the visible inputs in sync when a preset fills the draft. */
  refreshFields() {
    this.draft.baseUrl = sanitizeBaseUrl(this.draft.baseUrl);
    this.renderFields();
  }
  submit() {
    var _a, _b;
    const baseUrl = sanitizeBaseUrl(this.draft.baseUrl);
    if (!this.draft.name.trim()) {
      new import_obsidian19.Notice("\u8BF7\u586B\u5199\u540D\u79F0");
      return;
    }
    if (!baseUrl) {
      new import_obsidian19.Notice("\u8BF7\u586B\u5199\u63A5\u53E3\u5730\u5740");
      return;
    }
    if (!this.draft.model.trim()) {
      new import_obsidian19.Notice("\u8BF7\u586B\u5199\u6A21\u578B\u540D");
      return;
    }
    const capability = (_a = this.draft.capability) != null ? _a : inferCapability(this.draft.model.trim());
    this.onSubmit({
      ...this.draft,
      name: this.draft.name.trim(),
      baseUrl,
      model: this.draft.model.trim(),
      apiKey: this.draft.apiKey.trim(),
      capability: capability.maxOutput >= capability.contextWindow ? { ...capability, maxOutput: Math.floor(capability.contextWindow / 4) } : capability,
      thinking: (_b = this.draft.thinking) != null ? _b : "auto",
      cache: this.draft.cache !== false
    });
    this.close();
  }
  onClose() {
    this.contentEl.empty();
  }
};
function voidAsync(fn) {
  return () => {
    void fn();
  };
}
var NovalBoardSettingTab = class extends import_obsidian20.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.addClass("noval-settings");
    new import_obsidian20.Setting(containerEl).setName("\u5E38\u89C4").setHeading();
    this.divider(containerEl);
    new import_obsidian20.Setting(containerEl).setName("\u89D2\u6807").setHeading();
    new import_obsidian20.Setting(containerEl).setName("\u663E\u793A\u89D2\u6807").setDesc("\u5728\u5361\u7247\u8282\u70B9\u53F3\u4E0B\u89D2\u663E\u793A\u65E5\u671F\u3002\u4EC5\u5728\u753B\u5E03\u89C6\u56FE\u4E2D\u751F\u6548\uFF0C\u4E0D\u5F71\u54CD\u5361\u7247\u6B63\u6587\u3002").addToggle(
      (toggle) => toggle.setValue(this.plugin.settings.showBadge).onChange(async (value) => {
        this.plugin.settings.showBadge = value;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian20.Setting(containerEl).setName("\u89D2\u6807\u5185\u5BB9").setDesc("\u7CBE\u7B80\u53EA\u663E\u793A\u65E5\u671F\uFF1B\u5B8C\u6574\u663E\u793A\u6807\u7B7E\u3001\u65E5\u671F\u548C\u65F6\u95F4\u3002").addDropdown(
      (dropdown) => dropdown.addOption("date", "\u7CBE\u7B80\uFF0811-11\uFF09").addOption("full", "\u5B8C\u6574\uFF08#\u6807\u7B7E 11-11 11:08\uFF09").setValue(this.plugin.settings.badgeFormat).onChange(async (value) => {
        this.plugin.settings.badgeFormat = value === "full" ? "full" : "date";
        await this.plugin.saveSettings();
      })
    );
    this.divider(containerEl);
    new import_obsidian20.Setting(containerEl).setName("\u767D\u677F").setHeading();
    new import_obsidian20.Setting(containerEl).setName("\u767D\u677F\u4FDD\u5B58\u4F4D\u7F6E").setDesc("\u65B0\u5EFA\u767D\u677F\u65F6\u628A\u6587\u4EF6\u5B58\u5230\u8FD9\u4E2A\u6587\u4EF6\u5939\uFF1B\u7559\u7A7A\u8868\u793A\u5E93\u6839\u76EE\u5F55\u3002\u6BCF\u6B21\u65B0\u5EFA\u90FD\u4F1A\u751F\u6210\u4E00\u4E2A\u72EC\u7ACB\u6587\u4EF6\u3002").addText(
      (text) => text.setPlaceholder("\u7559\u7A7A = \u5E93\u6839\u76EE\u5F55").setValue(this.plugin.settings.boardFolder).onChange(async (value) => {
        this.plugin.settings.boardFolder = value.trim();
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian20.Setting(containerEl).setName("\u5361\u7247\u7B14\u8BB0\u76EE\u5F55").setDesc("\u4ECE\u767D\u677F\u8F6C\u6210\u5361\u7247\u65F6\u5199\u5230\u8FD9\u91CC\u3002\u7559\u7A7A\u5219\u81EA\u52A8\u8BFB Noval-S \u7684\u8BBE\u7F6E\uFF0C\u8BFB\u4E0D\u5230\u7528 00-Inbox/\u901F\u8BB0\u3002").addText(
      (text) => text.setPlaceholder("\u7559\u7A7A = \u8DDF\u968F Noval-S").setValue(this.plugin.settings.cardFolder).onChange(async (value) => {
        this.plugin.settings.cardFolder = value.trim();
        await this.plugin.saveSettings();
      })
    );
    this.divider(containerEl);
    this.renderAI(containerEl);
    this.divider(containerEl);
    this.renderDiagnostics(containerEl);
  }
  /** A thin rule between sections; keeps the long settings page scannable. */
  divider(host) {
    host.createDiv({ cls: "noval-settings-divider" });
  }
  renderAI(containerEl) {
    new import_obsidian20.Setting(containerEl).setName("AI").setHeading();
    const ai = this.plugin.settings.ai;
    const save = () => this.plugin.saveSettings();
    new import_obsidian20.Setting(containerEl).setName("\u542F\u7528 AI").setDesc("\u5F00\u542F\u540E\u53EF\u5728\u767D\u677F\u4E2D\u9009\u4E2D\u8282\u70B9\u63D0\u95EE\uFF0C\u5185\u5BB9\u53D1\u9001\u81F3\u5F53\u524D\u542F\u7528\u7684\u6A21\u578B\u3002").addToggle(
      (toggle) => toggle.setValue(ai.enabled).onChange(async (value) => {
        ai.enabled = value;
        await save();
      })
    );
    containerEl.createDiv({
      cls: "noval-ai-hint",
      text: "\u53D1\u9001\u91CF\u7531\u6A21\u578B\u81EA\u5DF1\u7684\u7A97\u53E3\u51B3\u5B9A\uFF0C\u63D2\u4EF6\u4E0D\u989D\u5916\u8BBE\u9650\uFF1B\u5B9E\u9645\u7528\u91CF\u89C1 AI \u9762\u677F\u9876\u90E8\u3002\u6279\u91CF\u5904\u7406\u4E0A\u767E\u6761\u5361\u7247\u65F6\u5EFA\u8BAE\u9009 200K \u4EE5\u4E0A\u7A97\u53E3\u7684\u6A21\u578B\u3002"
    });
    new import_obsidian20.Setting(containerEl).setName("\u9ED8\u8BA4\u601D\u8003\u6A21\u5F0F").setDesc(
      "\u65B0\u5EFA\u914D\u7F6E\u672A\u5355\u72EC\u6307\u5B9A\u65F6\u91C7\u7528\u3002\u5F00\u542F\uFF1A\u6A21\u578B\u5148\u63A8\u7406\u518D\u4F5C\u7B54\uFF0C\u5360\u7528\u8F93\u51FA\u989D\u5EA6\uFF0C\u5206\u6790\u66F4\u6DF1\u3002\u5173\u95ED\uFF1A\u8DF3\u8FC7\u63A8\u7406\uFF0C\u6B63\u6587\u66F4\u591A\u3001\u54CD\u5E94\u66F4\u5FEB\u3002\u81EA\u52A8\uFF1A\u6CBF\u7528\u6A21\u578B\u5382\u5546\u7684\u9ED8\u8BA4\u884C\u4E3A\u3002"
    ).addDropdown(
      (dropdown) => dropdown.addOption("auto", "\u81EA\u52A8\uFF08\u6CBF\u7528\u6A21\u578B\u9ED8\u8BA4\uFF09").addOption("on", "\u5F00\u542F\uFF08\u663E\u5F0F\u542F\u7528\u63A8\u7406\uFF09").addOption("off", "\u5173\u95ED\uFF08\u8DF3\u8FC7\u63A8\u7406\uFF09").setValue(ai.thinking).onChange(async (value) => {
        ai.thinking = value;
        await save();
      })
    );
    new import_obsidian20.Setting(containerEl).setName("\u5185\u5BB9\u88C5\u4E0D\u4E0B\u65F6").setDesc("\u8D85\u51FA\u6A21\u578B\u7A97\u53E3\u65F6\u7684\u5904\u7406\u65B9\u5F0F\u3002\u4E24\u79CD\u65B9\u5F0F\u90FD\u4E0D\u4F1A\u9759\u9ED8\u5C11\u53D1\u3002").addDropdown(
      (dropdown) => dropdown.addOption("auto", "\u81EA\u52A8\u538B\u7F29\uFF08\u9762\u677F\u6807\u6CE8\u8C03\u6574\u5185\u5BB9\uFF09").addOption("ask", "\u5148\u8BE2\u95EE\u6211").setValue(ai.onOverflow).onChange(async (value) => {
        ai.onOverflow = value === "ask" ? "ask" : "auto";
        await save();
      })
    );
    new import_obsidian20.Setting(containerEl).setName("\u6700\u591A\u7EED\u5199\u6BB5\u6570").setDesc("\u56DE\u7B54\u88AB\u8F93\u51FA\u4E0A\u9650\u622A\u65AD\u65F6\u81EA\u52A8\u7EED\u5199\u7684\u6BB5\u6570\uFF1B0 \u8868\u793A\u4E0D\u7EED\u5199\u3002").addSlider(
      (slider) => slider.setLimits(0, 6, 1).setValue(ai.continuations).setDynamicTooltip().onChange(async (value) => {
        ai.continuations = value;
        await save();
      })
    );
    this.renderAdvanced(containerEl, save);
    this.renderCards(containerEl, save);
  }
  /** Every density knob lives here so tuning later needs no code change. */
  renderAdvanced(containerEl, save) {
    const ai = this.plugin.settings.ai;
    const details = containerEl.createEl("details", { cls: "noval-ai-advanced" });
    details.createEl("summary", { text: "\u9AD8\u7EA7 \xB7 \u5185\u5BB9\u5206\u914D\u89C4\u5219" });
    new import_obsidian20.Setting(details).setName("\u7B14\u8BB0\u6BCF\u7BC7\u4FDD\u5E95\uFF08\u5B57\u7B26\uFF09").setDesc("\u957F\u7B14\u8BB0\u88AB\u538B\u7F29\u65F6\u81F3\u5C11\u4FDD\u7559\u8FD9\u4E48\u591A\u5B57\uFF0C\u907F\u514D\u53EA\u5269\u5F00\u5934\u4E00\u53E5\u3002").addText((text) => {
      text.inputEl.type = "number";
      text.setPlaceholder(String(DEFAULT_CONTEXT_POLICY.noteFloorChars)).setValue(String(ai.policy.noteFloorChars)).onChange(async (value) => {
        const parsed = Number(value);
        if (!Number.isFinite(parsed) || parsed < 0)
          return;
        ai.policy.noteFloorChars = Math.round(parsed);
        await save();
      });
    });
    new import_obsidian20.Setting(details).setName("\u7B14\u8BB0\u5355\u7BC7\u4E0A\u9650\uFF08\u5B57\u7B26\uFF09").setDesc("\u5355\u7BC7\u6700\u591A\u53D1\u9001\u591A\u5C11\u5B57\uFF0C\u9632\u6B62\u4E00\u7BC7\u957F\u6587\u5403\u6389\u6574\u4E2A\u9884\u7B97\u3002").addText((text) => {
      text.inputEl.type = "number";
      text.setPlaceholder(String(DEFAULT_CONTEXT_POLICY.noteCapChars)).setValue(String(ai.policy.noteCapChars)).onChange(async (value) => {
        const parsed = Number(value);
        if (!Number.isFinite(parsed) || parsed < 200)
          return;
        ai.policy.noteCapChars = Math.round(parsed);
        await save();
      });
    });
    new import_obsidian20.Setting(details).setName("\u666E\u901A\u8282\u70B9\u538B\u7F29\u9636\u68AF\uFF08\u5B57\u7B26\uFF09").setDesc("\u9884\u7B97\u4E0D\u591F\u65F6\u6309\u8FD9\u4E2A\u987A\u5E8F\u9010\u7EA7\u538B\u7F29\uFF0C\u9017\u53F7\u5206\u9694\uFF0C\u4ECE\u5BBD\u5230\u7A84\u3002").addText((text) => {
      text.setPlaceholder(DEFAULT_CONTEXT_POLICY.ladder.join(", ")).setValue(ai.policy.ladder.join(", ")).onChange(async (value) => {
        const ladder = value.split(/[,，\s]+/).map((part) => Number(part)).filter((part) => Number.isFinite(part) && part >= 0);
        if (ladder.length === 0)
          return;
        ai.policy.ladder = ladder.sort((a, b) => b - a);
        await save();
      });
    });
    new import_obsidian20.Setting(details).setName("\u9884\u7B97\u5B89\u5168\u4F59\u91CF\uFF08token\uFF09").setDesc("\u6BCF\u6B21\u8BF7\u6C42\u9884\u7559\u8FD9\u4E48\u591A\uFF0C\u5438\u6536\u4F30\u7B97\u8BEF\u5DEE\u548C system \u63D0\u793A\u3002").addText((text) => {
      text.inputEl.type = "number";
      text.setPlaceholder(String(DEFAULT_CONTEXT_POLICY.safetyTokens)).setValue(String(ai.policy.safetyTokens)).onChange(async (value) => {
        const parsed = Number(value);
        if (!Number.isFinite(parsed) || parsed < 0)
          return;
        ai.policy.safetyTokens = Math.round(parsed);
        await save();
      });
    });
  }
  renderCards(containerEl, save) {
    const ai = this.plugin.settings.ai;
    const listEl = containerEl.createDiv({ cls: "noval-ai-cards" });
    const renderCards = () => {
      var _a;
      listEl.empty();
      if (ai.profiles.length === 0) {
        listEl.createDiv({
          cls: "noval-ai-empty",
          text: "\u8FD8\u6CA1\u6709\u6A21\u578B\u914D\u7F6E\u3002\u70B9\u4E0B\u9762\u7684\u300C\u6DFB\u52A0\u914D\u7F6E\u300D\u65B0\u5EFA\u4E00\u4E2A\u3002"
        });
        return;
      }
      for (const profile of ai.profiles) {
        const active = profile.id === ai.activeId;
        const card = listEl.createDiv({ cls: "noval-ai-card" });
        if (active)
          card.addClass("is-active");
        card.createDiv({
          cls: "noval-ai-avatar",
          text: (profile.name || "?").trim().charAt(0).toUpperCase()
        });
        const main = card.createDiv({ cls: "noval-ai-card-main" });
        main.createDiv({ cls: "noval-ai-card-name", text: profile.name || "\u672A\u547D\u540D\u914D\u7F6E" });
        const capability = (_a = profile.capability) != null ? _a : inferCapability(profile.model);
        main.createDiv({
          cls: "noval-ai-card-meta",
          text: `${describeCapability(capability)} \xB7 ${capabilitySourceLabel(capability.source)} \xB7 ${profile.protocol === "anthropic" ? "Anthropic" : "OpenAI \u517C\u5BB9"}`
        });
        main.createDiv({
          cls: "noval-ai-card-url",
          text: profile.baseUrl || "\u672A\u586B\u5199\u63A5\u53E3\u5730\u5740"
        });
        const actions = card.createDiv({ cls: "noval-ai-card-actions" });
        if (!active) {
          const useBtn = actions.createEl("button", { cls: "noval-ai-use", text: "\u542F\u7528" });
          useBtn.addEventListener("click", voidAsync(async () => {
            ai.activeId = profile.id;
            ai.enabled = true;
            await save();
            renderCards();
          }));
        }
        const editBtn = actions.createEl("button", {
          cls: "noval-ai-icon",
          attr: { "aria-label": "\u7F16\u8F91" }
        });
        (0, import_obsidian20.setIcon)(editBtn, "pencil");
        editBtn.addEventListener("click", () => {
          new AIProfileModal(this.app, profile, (next) => {
            void (async () => {
              const index = ai.profiles.findIndex((item) => item.id === profile.id);
              if (index === -1)
                return;
              ai.profiles[index] = next;
              await save();
              renderCards();
            })();
          }).open();
        });
        const delBtn = actions.createEl("button", {
          cls: "noval-ai-icon is-danger",
          attr: { "aria-label": "\u5220\u9664" }
        });
        (0, import_obsidian20.setIcon)(delBtn, "trash-2");
        delBtn.addEventListener("click", voidAsync(async () => {
          var _a2, _b;
          ai.profiles = ai.profiles.filter((item) => item.id !== profile.id);
          if (ai.activeId === profile.id) {
            ai.activeId = (_b = (_a2 = ai.profiles[0]) == null ? void 0 : _a2.id) != null ? _b : "";
          }
          await save();
          renderCards();
        }));
      }
    };
    renderCards();
    new import_obsidian20.Setting(containerEl).setName("\u6DFB\u52A0\u914D\u7F6E").setDesc("\u6BCF\u4E2A\u914D\u7F6E\u53EF\u4EE5\u586B\u81EA\u5DF1\u7684\u7A97\u53E3\u548C\u8F93\u51FA\u4E0A\u9650\uFF0C\u4E92\u4E0D\u5F71\u54CD\u3002").addButton(
      (button) => button.setButtonText("\u6DFB\u52A0\u914D\u7F6E").setCta().onClick(() => {
        new AIProfileModal(this.app, null, (profile) => {
          void (async () => {
            ai.profiles.push(profile);
            if (!ai.activeId)
              ai.activeId = profile.id;
            await save();
            renderCards();
          })();
        }).open();
      })
    );
  }
  renderDiagnostics(containerEl) {
    var _a, _b;
    new import_obsidian20.Setting(containerEl).setName("\u8BCA\u65AD").setHeading();
    const stat = containerEl.createEl("p", {
      text: "\u5728\u753B\u5E03\u89C6\u56FE\u4E2D\u6253\u5F00\u672C\u9875\uFF0C\u53EF\u770B\u5230\u5F53\u524D\u8BC6\u522B\u5230\u7684\u5361\u7247\u6570\u91CF\u3002"
    });
    new import_obsidian20.Setting(containerEl).setName("\u5F53\u524D\u753B\u5E03").addButton(
      (button) => button.setButtonText("\u5237\u65B0\u8BC6\u522B").onClick(() => {
        this.plugin.scheduleRefresh(0);
        window.setTimeout(() => {
          stat.setText(`\u5F53\u524D\u753B\u5E03\u8BC6\u522B\u5230 ${this.plugin.recognizedCount()} \u5F20\u5361\u7247\u3002`);
        }, 300);
      })
    );
    const active = this.plugin.settings.ai.profiles.find(
      (profile) => profile.id === this.plugin.settings.ai.activeId
    );
    const capability = (_b = active == null ? void 0 : active.capability) != null ? _b : inferCapability((_a = active == null ? void 0 : active.model) != null ? _a : "");
    new import_obsidian20.Setting(containerEl).setName("\u5F53\u524D\u6A21\u578B\u53EF\u7528\u8F93\u5165").setDesc(
      `\u7A97\u53E3 ${formatTokens(capability.contextWindow)} \u2212 \u8F93\u51FA ${formatTokens(capability.maxOutput)} \u2212 \u4F59\u91CF ${formatTokens(
        this.plugin.settings.ai.policy.safetyTokens
      )}`
    );
  }
};
var SVG_NS2 = "http://www.w3.org/2000/svg";
var LEGACY_GALLERY_FOLDER = "\u767D\u677F";
var RenameBoardFolderModal = class extends import_obsidian21.Modal {
  constructor(app, from, to, count2, onResult) {
    super(app);
    this.from = from;
    this.to = to;
    this.count = count2;
    this.onResult = onResult;
  }
  onOpen() {
    const el = this.contentEl;
    while (el.firstChild)
      el.removeChild(el.firstChild);
    const heading2 = document.createElement("h2");
    heading2.textContent = `\u628A\u300C${this.from}\u300D\u6539\u540D\u4E3A\u300C${this.to}\u300D\uFF1F`;
    const detail = document.createElement("p");
    detail.textContent = this.count ? `\u91CC\u9762\u7684 ${this.count} \u4E2A\u6587\u4EF6\u4F1A\u4E00\u8D77\u79FB\u52A8\uFF0C\u5185\u5BB9\u4E0D\u53D8\u3002\u4E5F\u53EF\u4EE5\u4FDD\u7559\u65E7\u6587\u4EF6\u5939\uFF0C\u7A0D\u540E\u81EA\u5DF1\u6574\u7406\u3002` : "\u8FD9\u4E2A\u6587\u4EF6\u5939\u662F\u7A7A\u7684\uFF0C\u6539\u540D\u4E0D\u4F1A\u5F71\u54CD\u4EFB\u4F55\u5185\u5BB9\u3002";
    const row = document.createElement("div");
    row.className = "noval-rename-actions";
    const cancel = document.createElement("button");
    cancel.textContent = "\u6682\u65F6\u4E0D\u6539";
    cancel.addEventListener("click", () => {
      this.close();
      this.onResult(false);
    });
    const confirm = document.createElement("button");
    confirm.className = "mod-cta";
    confirm.textContent = "\u6539\u540D\u5E76\u7EE7\u7EED";
    confirm.addEventListener("click", () => {
      this.close();
      this.onResult(true);
    });
    row.appendChild(cancel);
    row.appendChild(confirm);
    el.appendChild(heading2);
    el.appendChild(detail);
    el.appendChild(row);
  }
  onClose() {
    while (this.contentEl.firstChild)
      this.contentEl.removeChild(this.contentEl.firstChild);
  }
};
function svgEl(tag, attrs) {
  const el = document.createElementNS(SVG_NS2, tag);
  for (const [key, value] of Object.entries(attrs))
    el.setAttribute(key, value);
  return el;
}
function paintRibbonIcon(host) {
  host.empty();
  const svg = svgEl("svg", {
    xmlns: SVG_NS2,
    viewBox: "0 0 24 24",
    width: "18",
    height: "18",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "1.8",
    "stroke-linecap": "round",
    "stroke-linejoin": "round"
  });
  svg.append(
    svgEl("rect", {
      x: "2.5",
      y: "3.5",
      width: "19",
      height: "17",
      rx: "5",
      "stroke-dasharray": "3 2.6"
    }),
    svgEl("path", {
      d: "M6 15.5C8.2 10.5 11 10.2 11.8 12.4C12.6 14.6 15.4 14.8 17.6 10.2"
    }),
    svgEl("circle", {
      cx: "18.6",
      cy: "6.6",
      r: "1.5",
      fill: "currentColor",
      stroke: "none"
    })
  );
  host.appendChild(svg);
}
var NovalBoardPlugin = class extends import_obsidian21.Plugin {
  constructor() {
    super(...arguments);
    this.novalViewRef = null;
    this.observer = null;
    this.observedContainer = null;
    this.timer = null;
    this.painting = false;
    this.lastPaintAt = 0;
    this.suppressDblClickUntil = 0;
    this.pendingClick = null;
    this.editingCount = 0;
  }
  async onload() {
    await this.loadSettings();
    this.index = new NodeIndex(this.app);
    this.registry = new ActionRegistry();
    this.sync = new SyncEngine(
      this.app,
      () => {
        this.index.clear();
        this.scheduleRefresh(120);
      },
      () => this.editingCount === 0
    );
    this.registerActions();
    new ContextMenuInjector(this.app, this.registry, (nodeId) => this.buildContext(nodeId)).install(this);
    this.addSettingTab(new NovalBoardSettingTab(this.app, this));
    this.registerCommands();
    this.registerWatchers();
    this.installInlineEditing();
    this.registerView(VIEW_TYPE_NOVAL_BOARD, (leaf) => new BoardView(leaf, this));
    this.registerExtensions(["noval"], VIEW_TYPE_NOVAL_BOARD);
    this.installNoval();
    const ribbon = this.addRibbonIcon("dot", "Noval-S", () => {
      void this.openBoardGallery();
    });
    paintRibbonIcon(ribbon);
    this.app.workspace.onLayoutReady(() => {
      this.scheduleRefresh(300);
    });
  }
  /** Installs the board wall. noval's own board view, paths and commands stay
   *  exactly as they were; this only adds one view and one folder entry point. */
  installNoval() {
    this.registerView(VIEW_TYPE_GALLERY, (leaf) => {
      const view = new BoardGalleryView(leaf, this);
      this.novalViewRef = view;
      return view;
    });
    this.addCommand({
      id: "open-noval-gallery",
      name: "\u6253\u5F00\u753B\u5E03\u96C6",
      callback: () => {
        void this.openBoardGallery();
      }
    });
  }
  /** Single folder used by the wall. Users can change it in data.json. */
  get novalFolder() {
    var _a;
    return ((_a = this.settings.noval) == null ? void 0 : _a.boardFolder) || "\u753B\u5E03";
  }
  async ensureBoardFolder() {
    const path = this.novalFolder;
    const existing = this.app.vault.getAbstractFileByPath(path);
    if (existing instanceof import_obsidian21.TFolder)
      return;
    if (existing) {
      new import_obsidian21.Notice(`\u300C${path}\u300D\u5DF2\u662F\u4E00\u4E2A\u6587\u4EF6\uFF0C\u4E0D\u80FD\u4F5C\u4E3A\u753B\u5E03\u6587\u4EF6\u5939\u3002`);
      return;
    }
    const legacy = this.app.vault.getAbstractFileByPath(LEGACY_GALLERY_FOLDER);
    if (legacy instanceof import_obsidian21.TFolder && path !== LEGACY_GALLERY_FOLDER) {
      const confirmed = await new Promise((resolve) => {
        new RenameBoardFolderModal(
          this.app,
          LEGACY_GALLERY_FOLDER,
          path,
          legacy.children.length,
          resolve
        ).open();
      });
      if (confirmed) {
        try {
          await this.app.vault.rename(legacy, path);
          return;
        } catch (error) {
          new import_obsidian21.Notice(error instanceof Error ? error.message : "\u6587\u4EF6\u5939\u6539\u540D\u5931\u8D25");
        }
      }
    }
    try {
      await this.app.vault.createFolder(path);
    } catch (error) {
      new import_obsidian21.Notice(error instanceof Error ? error.message : "\u521B\u5EFA\u753B\u5E03\u6587\u4EF6\u5939\u5931\u8D25");
    }
  }
  /** Ribbon / command entry: make the folder exist, then open or focus the
   *  one board wall on the right. Never creates a second one. */
  async openBoardGallery() {
    var _a, _b, _c;
    await this.ensureBoardFolder();
    const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE_GALLERY);
    const existing = leaves[0];
    if (existing) {
      await this.app.workspace.revealLeaf(existing);
      this.app.workspace.setActiveLeaf(existing, { focus: true });
      if (existing.view instanceof BoardGalleryView) {
        existing.view.refreshWall();
      } else {
        await existing.setViewState({ type: VIEW_TYPE_GALLERY, active: true });
      }
      return;
    }
    const leaf = this.app.workspace.getLeaf("tab");
    try {
      await leaf.setViewState({ type: VIEW_TYPE_GALLERY, active: true });
      await this.app.workspace.revealLeaf(leaf);
      this.app.workspace.setActiveLeaf(leaf, { focus: true });
    } catch (error) {
      new import_obsidian21.Notice(
        `\u65E0\u6CD5\u6253\u5F00\u753B\u5E03\u96C6\uFF1A${error instanceof Error ? error.message : String(error)}`
      );
    }
  }
  /** Create from inside the wall, so the file always lands in its folder. */
  async createGalleryBoard() {
    await this.ensureBoardFolder();
    const file = await createBoardItem(this.app, this.novalFolder);
    await this.openBoardFile(file.path);
    this.refreshNoval();
  }
  /** 新建画布到指定分组文件夹（空字符串表示画布根目录）。 */
  async createGalleryBoardIn(folder) {
    const target = String(folder || "").replace(/^\/+|\/+$/g, "");
    if (target) {
      try {
        await this.app.vault.createFolder(target);
      } catch (e) {
      }
    } else {
      await this.ensureBoardFolder();
    }
    const file = await createBoardItem(this.app, target || this.novalFolder);
    await this.openBoardFile(file.path);
    this.refreshNoval();
  }
  refreshNoval() {
    var _a;
    (_a = this.novalViewRef) == null ? void 0 : _a.refreshWall();
  }
  async openBoard() {
    const boards = listBoards(this.app);
    if (boards.length === 0) {
      await this.createBoard();
      return;
    }
    new BoardPickerModal(this.app, (file) => {
      void this.openBoardFile(file.path);
    }).open();
  }
  async createBoard() {
    var _a;
    const folder = (_a = this.settings.boardFolder) != null ? _a : "";
    const path = await nextBoardPath(this.app, folder);
    const file = await this.app.vault.create(
      path,
      JSON.stringify(blankBoardData(), null, 2)
    );
    await this.openBoardFile(file.path);
  }
  async openBoardFile(path) {
    var _a;
    const file = this.app.vault.getAbstractFileByPath(path);
    if (!(file instanceof import_obsidian21.TFile))
      return;
    for (const leaf2 of this.app.workspace.getLeavesOfType(VIEW_TYPE_NOVAL_BOARD)) {
      const view = leaf2.view;
      if (((_a = view.file) == null ? void 0 : _a.path) === file.path) {
        void this.app.workspace.revealLeaf(leaf2);
        return;
      }
    }
    const leaf = this.app.workspace.getLeaf("tab");
    await leaf.openFile(file);
    void this.app.workspace.revealLeaf(leaf);
  }
  onunload() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
    const view = this.getCanvasView();
    if (view)
      clearBadges(view);
  }
  async loadSettings() {
    const loaded = await this.loadData();
    this.settings = {
      ...DEFAULT_SETTINGS2,
      ...loaded != null ? loaded : {},
      ai: normalizeAISettings(loaded == null ? void 0 : loaded.ai),
      conversations: Array.isArray(loaded == null ? void 0 : loaded.conversations) ? loaded.conversations : [],
      noval: normalizeNovalSettings(
        (loaded == null ? void 0 : loaded.noval) ?? (loaded == null ? void 0 : loaded.workbench)
      )
    };
  }
  async saveSettings() {
    await this.saveData(this.settings);
    this.scheduleRefresh(150);
  }
  recognizedCount() {
    return this.index.size;
  }
  scheduleRefresh(delay = 250) {
    if (this.timer !== null)
      window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => {
      this.timer = null;
      void this.refreshCanvas();
    }, delay);
  }
  async refreshCanvas() {
    if (this.editingCount > 0)
      return;
    const view = this.getCanvasView();
    if (!view)
      return;
    try {
      this.ensureObserver(view);
      await this.index.scan(view);
      if (this.painting)
        return;
      this.painting = true;
      this.lastPaintAt = Date.now();
      try {
        applyBadges(view, this.index, this.settings);
      } finally {
        this.painting = false;
      }
    } catch (error) {
      console.error("[Noval-S] refresh failed", error);
    }
  }
  ensureObserver(view) {
    const container = view.containerEl;
    if (!container)
      return;
    if (this.observer && this.observedContainer === container)
      return;
    if (this.observer)
      this.observer.disconnect();
    this.observedContainer = container;
    this.observer = new MutationObserver(() => {
      if (this.painting)
        return;
      if (Date.now() - this.lastPaintAt < 600)
        return;
      this.scheduleRefresh(400);
    });
    this.observer.observe(container, { childList: true, subtree: true });
    this.register(() => {
      if (this.observer)
        this.observer.disconnect();
    });
  }
  getCanvasView() {
    var _a;
    const workspace = this.app.workspace;
    const candidates = [];
    if (workspace.activeLeaf)
      candidates.push(workspace.activeLeaf);
    const recent = (_a = workspace.getMostRecentLeaf) == null ? void 0 : _a.call(workspace);
    if (recent)
      candidates.push(recent);
    for (const leaf of this.app.workspace.getLeavesOfType("canvas")) {
      candidates.push(leaf);
    }
    for (const leaf of candidates) {
      const view = leaf == null ? void 0 : leaf.view;
      if (view && typeof view.getViewType === "function" && view.getViewType() === "canvas") {
        return view;
      }
    }
    return null;
  }
  selfCheck() {
    var _a, _b, _c;
    const view = this.getCanvasView();
    const canvas = view == null ? void 0 : view.canvas;
    const nodes = (canvas == null ? void 0 : canvas.nodes) ? collectNodes(canvas.nodes) : [];
    console.warn("[Noval-S] self-check", {
      version: this.manifest.version,
      hasCanvasView: !!view,
      hasCanvas: !!canvas,
      hasNodesMap: !!(canvas == null ? void 0 : canvas.nodes),
      nodeCount: nodes.length,
      recognized: this.index.size
    });
    const first = nodes[0];
    if (first) {
      const data = typeof first.getData === "function" ? (_a = first.getData()) != null ? _a : {} : first;
      console.warn("[Noval-S] first node", {
        keys: Object.keys(data),
        type: data.type,
        text: data.text,
        hasNodeEl: !!first.nodeEl,
        nodeElClass: (_c = (_b = first.nodeEl) == null ? void 0 : _b.className) != null ? _c : null
      });
    }
    new import_obsidian21.Notice(
      `Noval-S \u81EA\u68C0 \xB7 \u753B\u5E03:${view ? "\u6709" : "\u65E0"} \xB7 \u8282\u70B9:${nodes.length} \xB7 \u8BC6\u522B:${this.index.size}`,
      1e4
    );
  }
  buildContext(nodeId) {
    const view = this.getCanvasView();
    if (!view)
      return null;
    const entry = this.index.get(nodeId);
    if (!entry)
      return null;
    return { app: this.app, entry, canvasView: view, nodeId };
  }
  getSelectedContext() {
    var _a, _b, _c, _d;
    const view = this.getCanvasView();
    const selection = (_a = view == null ? void 0 : view.canvas) == null ? void 0 : _a.selection;
    if (!selection)
      return null;
    const items = Array.from(selection);
    if (items.length === 0)
      return null;
    const first = items[0];
    const id = (_d = first.id) != null ? _d : (_c = (_b = first.getData) == null ? void 0 : _b.call(first)) == null ? void 0 : _c.id;
    if (!id)
      return null;
    return this.buildContext(id);
  }
  installInlineEditing() {
    this.registerDomEvent(
      document,
      "mousedown",
      (evt) => {
        var _a, _b, _c, _d;
        if (evt.button !== 0)
          return;
        const target = evt.target;
        if (!target)
          return;
        if (target.closest(".noval-inline"))
          return;
        const nodeEl = target.closest(".canvas-node");
        if (!nodeEl) {
          this.pendingClick = null;
          return;
        }
        const view = this.getCanvasView();
        if (!view)
          return;
        const node2 = this.findNodeByElement(view, nodeEl);
        const nodeId = (_c = (_b = (_a = node2 == null ? void 0 : node2.getData) == null ? void 0 : _a.call(node2)) == null ? void 0 : _b.id) != null ? _c : node2 == null ? void 0 : node2.id;
        if (!node2 || !nodeId)
          return;
        const meta = (_d = this.index.get(nodeId)) == null ? void 0 : _d.meta;
        if (!meta || meta.stale)
          return;
        this.pendingClick = {
          nodeId,
          nodeEl,
          x: evt.clientX,
          y: evt.clientY,
          wasSelected: isNodeSelected(view, node2, nodeId)
        };
      },
      true
    );
    this.registerDomEvent(
      document,
      "mouseup",
      (evt) => {
        var _a;
        const pending = this.pendingClick;
        this.pendingClick = null;
        if (!pending || evt.button !== 0)
          return;
        const distance = Math.hypot(evt.clientX - pending.x, evt.clientY - pending.y);
        if (distance > 6)
          return;
        if (!pending.wasSelected)
          return;
        const meta = (_a = this.index.get(pending.nodeId)) == null ? void 0 : _a.meta;
        if (!meta || meta.stale)
          return;
        this.openInline(pending.nodeEl, meta, evt.clientY);
      },
      true
    );
    this.registerDomEvent(
      document,
      "dblclick",
      (evt) => {
        if (Date.now() >= this.suppressDblClickUntil)
          return;
        evt.preventDefault();
        evt.stopPropagation();
      },
      true
    );
    this.registerDomEvent(
      document,
      "click",
      (evt) => {
        if (Date.now() >= this.suppressDblClickUntil)
          return;
        const target = evt.target;
        if (target == null ? void 0 : target.closest(".noval-inline"))
          return;
        evt.preventDefault();
        evt.stopPropagation();
      },
      true
    );
  }
  findNodeByElement(view, el) {
    var _a;
    for (const node2 of collectNodes((_a = view.canvas) == null ? void 0 : _a.nodes)) {
      const nodeEl = node2.nodeEl;
      if (!nodeEl)
        continue;
      if (nodeEl === el || nodeEl.contains(el))
        return node2;
    }
    return null;
  }
  openInline(nodeEl, meta, clickY) {
    this.suppressDblClickUntil = Date.now() + 400;
    this.editingCount += 1;
    new InlineEditor(
      nodeEl,
      meta.editable,
      async (value) => {
        if (!value.trim()) {
          new import_obsidian21.Notice("\u5185\u5BB9\u4E3A\u7A7A\uFF0C\u672A\u4FDD\u5B58");
          this.scheduleRefresh(0);
          return;
        }
        const next = meta.timePrefix + value;
        if (next === meta.body)
          return;
        const ok = await writeCard(this.app, meta.ref, next);
        if (!ok) {
          new import_obsidian21.Notice("\u4FDD\u5B58\u5931\u8D25\uFF1A\u5361\u7247\u53EF\u80FD\u5DF2\u79FB\u52A8\u6216\u5220\u9664");
          return;
        }
        this.index.clear();
        this.scheduleRefresh(60);
      },
      () => void 0,
      clickY,
      () => {
        this.editingCount = Math.max(0, this.editingCount - 1);
        if (this.editingCount === 0) {
          this.sync.flushPending();
          this.scheduleRefresh(250);
        }
      }
    );
  }
  registerWatchers() {
    this.registerEvent(this.app.workspace.on("active-leaf-change", () => this.scheduleRefresh(150)));
    this.registerEvent(this.app.workspace.on("layout-change", () => this.scheduleRefresh(150)));
    this.registerEvent(this.app.workspace.on("file-open", () => this.scheduleRefresh(150)));
    this.registerEvent(
      this.app.metadataCache.on("changed", (file) => {
        if (file instanceof import_obsidian21.TFile)
          this.sync.handleModify(file);
      })
    );
  }
  registerCommands() {
    this.addCommand({
      id: "ai-analyze",
      name: "\u7528 AI \u5206\u6790\u767D\u677F",
      callback: () => {
        var _a;
        const view = this.getCanvasView();
        if (view)
          (_a = view.openAIPanel) == null ? void 0 : _a.call(view);
      }
    });
    this.addCommand({
      id: "board-doctor",
      name: "\u767D\u677F\u4F53\u68C0",
      callback: () => {
        var _a;
        const view = this.getCanvasView();
        if (view)
          (_a = view.openBoardDoctor) == null ? void 0 : _a.call(view);
      }
    });
    this.addCommand({
      id: "board-outline",
      name: "\u6253\u5F00\u767D\u677F\u5927\u7EB2",
      checkCallback: (checking) => {
        var _a;
        const view = this.app.workspace.getActiveViewOfType(BoardView);
        if (!view)
          return false;
        if (!checking)
          (_a = view.openOutlinePanel) == null ? void 0 : _a.call(view);
        return true;
      }
    });
    this.addCommand({
      id: "board-export-markdown",
      name: "\u5BFC\u51FA\u767D\u677F\u4E3A Markdown",
      checkCallback: (checking) => {
        var _a;
        const view = this.app.workspace.getActiveViewOfType(BoardView);
        if (!view)
          return false;
        if (!checking)
          (_a = view.openExportModal) == null ? void 0 : _a.call(view);
        return true;
      }
    });
    this.addCommand({
      id: "find-node",
      name: "\u5728\u767D\u677F\u4E2D\u67E5\u627E\u8282\u70B9",
      callback: () => {
        var _a;
        const view = this.getCanvasView();
        if (view)
          (_a = view.openNodeSearch) == null ? void 0 : _a.call(view);
      }
    });
    this.addCommand({
      id: "insert-node",
      name: "\u641C\u7D22\u6216\u65B0\u5EFA\u8282\u70B9",
      callback: () => {
        var _a;
        const view = this.getCanvasView();
        if (view)
          (_a = view.openInsertPanelAtCenter) == null ? void 0 : _a.call(view);
      }
    });
    this.addCommand({
      id: "open-card-board",
      name: "\u6253\u5F00\u5DF2\u6709\u767D\u677F",
      callback: () => {
        void this.openBoard();
      }
    });
    this.addCommand({
      id: "new-card-board",
      name: "\u65B0\u5EFA\u7A7A\u767D\u753B\u5E03",
      callback: () => {
        void this.createBoard();
      }
    });
    this.addCommand({
      id: "self-check",
      name: "\u81EA\u68C0",
      callback: () => this.selfCheck()
    });
    this.addCommand({
      id: "refresh-cards",
      name: "\u5237\u65B0\u5F53\u524D\u753B\u5E03\u7684\u5361\u7247",
      checkCallback: (checking) => {
        const view = this.getCanvasView();
        if (!view)
          return false;
        if (!checking)
          this.scheduleRefresh(0);
        return true;
      }
    });
    this.addCommand({
      id: "edit-selected-card",
      name: "\u7F16\u8F91\u9009\u4E2D\u7684\u5361\u7247",
      checkCallback: (checking) => {
        const ctx = this.getSelectedContext();
        if (!ctx)
          return false;
        const meta = ctx.entry.meta;
        if (!meta || meta.stale)
          return false;
        if (!checking)
          this.editCard(meta, ctx.nodeId);
        return true;
      }
    });
    this.addCommand({
      id: "locate-selected-card",
      name: "\u5728\u7B14\u8BB0\u4E2D\u5B9A\u4F4D\u9009\u4E2D\u7684\u5361\u7247",
      checkCallback: (checking) => {
        const ctx = this.getSelectedContext();
        if (!ctx)
          return false;
        const meta = ctx.entry.meta;
        if (!meta || meta.stale)
          return false;
        if (!checking)
          void this.locateCard(meta);
        return true;
      }
    });
    this.addCommand({
      id: "copy-selected-block-link",
      name: "\u590D\u5236\u9009\u4E2D\u5361\u7247\u7684\u5757\u94FE\u63A5",
      checkCallback: (checking) => {
        const ctx = this.getSelectedContext();
        if (!ctx)
          return false;
        const meta = ctx.entry.meta;
        if (!meta)
          return false;
        if (!checking) {
          void navigator.clipboard.writeText(makeBlockLink(meta.ref)).then(() => {
            new import_obsidian21.Notice("\u5DF2\u590D\u5236\u5757\u94FE\u63A5");
          });
        }
        return true;
      }
    });
  }
  registerActions() {
    this.registry.register({
      id: "edit-card",
      label: "\u7F16\u8F91\u5361\u7247\u5185\u5BB9",
      group: "card",
      icon: "pencil",
      available: (ctx) => !!ctx.entry.meta && !ctx.entry.meta.stale,
      run: (ctx) => {
        if (ctx.entry.meta)
          this.editCard(ctx.entry.meta, ctx.nodeId);
      }
    });
    this.registry.register({
      id: "locate-card",
      label: "\u5728\u7B14\u8BB0\u4E2D\u5B9A\u4F4D",
      group: "card",
      icon: "crosshair",
      available: (ctx) => !!ctx.entry.meta && !ctx.entry.meta.stale,
      run: (ctx) => {
        if (ctx.entry.meta)
          void this.locateCard(ctx.entry.meta);
      }
    });
    this.registry.register({
      id: "copy-block-link",
      label: "\u590D\u5236\u5757\u94FE\u63A5",
      group: "card",
      icon: "link",
      available: (ctx) => !!ctx.entry.meta,
      run: async (ctx) => {
        if (!ctx.entry.meta)
          return;
        await navigator.clipboard.writeText(makeBlockLink(ctx.entry.meta.ref));
        new import_obsidian21.Notice("\u5DF2\u590D\u5236\u5757\u94FE\u63A5");
      }
    });
    this.registry.register({
      id: "refresh-node",
      label: "\u5237\u65B0\u8BE5\u8282\u70B9",
      group: "diagnostic",
      icon: "refresh-cw",
      run: () => this.scheduleRefresh(0)
    });
    this.registry.register({
      id: "remove-stale-node",
      label: "\u79FB\u9664\u5931\u6548\u8282\u70B9",
      group: "diagnostic",
      icon: "trash-2",
      available: (ctx) => {
        const meta = ctx.entry.meta;
        return !meta || meta.stale;
      },
      run: (ctx) => this.removeNode(ctx)
    });
  }
  editCard(meta, nodeId) {
    var _a, _b, _c, _d, _e, _f, _g;
    const view = this.getCanvasView();
    const canvas = view == null ? void 0 : view.canvas;
    let node2 = nodeId ? (_b = (_a = canvas == null ? void 0 : canvas.get) == null ? void 0 : _a.call(canvas, nodeId)) != null ? _b : null : null;
    if (!node2) {
      for (const candidate of collectNodes(canvas == null ? void 0 : canvas.nodes)) {
        const entry = this.index.get((_f = (_e = (_d = (_c = candidate.getData) == null ? void 0 : _c.call(candidate)) == null ? void 0 : _d.id) != null ? _e : candidate.id) != null ? _f : "");
        const ref = (_g = entry == null ? void 0 : entry.meta) == null ? void 0 : _g.ref;
        if (ref && ref.file === meta.ref.file && ref.blockId === meta.ref.blockId) {
          node2 = candidate;
          break;
        }
      }
    }
    const nodeEl = node2 == null ? void 0 : node2.nodeEl;
    if (nodeEl) {
      this.openInline(nodeEl, meta);
      return;
    }
    new CardEditorModal(this.app, meta, async (value) => {
      const ok = await writeCard(this.app, meta.ref, value);
      if (ok)
        this.scheduleRefresh(150);
      return ok;
    }).open();
  }
  async locateCard(meta) {
    var _a, _b, _c, _d, _e;
    const file = this.app.vault.getAbstractFileByPath(meta.ref.file);
    if (!(file instanceof import_obsidian21.TFile)) {
      new import_obsidian21.Notice("\u627E\u4E0D\u5230\u6E90\u6587\u4EF6");
      return;
    }
    const cache = this.app.metadataCache.getFileCache(file);
    const line = (_e = (_d = (_c = (_b = (_a = cache == null ? void 0 : cache.blocks) == null ? void 0 : _a[meta.ref.blockId]) == null ? void 0 : _b.position) == null ? void 0 : _c.start) == null ? void 0 : _d.line) != null ? _e : 0;
    const leaf = this.app.workspace.getLeaf("tab");
    await leaf.openFile(file, { eState: { line } });
  }
  removeNode(ctx) {
    var _a, _b;
    const canvas = ctx.canvasView.canvas;
    const node2 = (_b = (_a = canvas == null ? void 0 : canvas.get) == null ? void 0 : _a.call(canvas, ctx.nodeId)) != null ? _b : null;
    try {
      if (node2 && (canvas == null ? void 0 : canvas.removeNode)) {
        canvas.removeNode(node2);
      } else if (node2 == null ? void 0 : node2.remove) {
        node2.remove();
      } else {
        return;
      }
      this.scheduleRefresh(150);
    } catch (error) {
      new import_obsidian21.Notice("\u65E0\u6CD5\u79FB\u9664\u8BE5\u8282\u70B9");
    }
  }
};
function isNodeSelected(view, node2, nodeId) {
  var _a, _b, _c, _d;
  const selection = (_a = view.canvas) == null ? void 0 : _a.selection;
  if (!selection)
    return false;
  if (selection instanceof Set && selection.has(node2))
    return true;
  for (const item of Array.from(selection)) {
    const id = (_d = item.id) != null ? _d : (_c = (_b = item.getData) == null ? void 0 : _b.call(item)) == null ? void 0 : _c.id;
    if (id === nodeId)
      return true;
  }
  return false;
}

// 供宿主其它模块复用同一套 AI 客户端与配置解析。
// 只追加导出，不改变本文件任何现有行为。
module.exports.createProvider = createProvider;
module.exports.activeProfile = activeProfile;
