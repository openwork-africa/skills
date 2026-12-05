export const skill = {
  name: "web_search",
  description:
    "Search the web for current facts, news, places, people and anything else not in what you know. " +
    "Give a short query, as you would type it into a search engine. " +
    "It returns results, each with a title, a link and a snippet (local results also carry the text, date, type and site). " +
    "Set local to true to search the local index of crawled sites instead of the web, e.g. joburg.org.za: city news, media statements, notices, careers.",
  input: {
    type: "object",
    properties: {
      query: { type: "string", description: "What to search for, in a few words." },
      limit: { type: "integer", minimum: 1, maximum: 10, description: "How many results to return (default 6)." },
      local: { type: "boolean", description: "Search the local index of crawled sites, e.g. joburg.org.za: city news, media statements, notices, careers. Default false (the web)." },
      site: { type: "string", description: "Only with local: the site to search, e.g. joburg (several separated by commas)." },
      type: { type: "string", description: "Only with local: the kind of document, e.g. posts or newsroom (several separated by commas)." },
      since: { type: "string", description: "Only with local: only documents from this date on, as YYYY-MM-DD." },
    },
    required: ["query"],
  },
  net: ["127.0.0.1:48402"],
  env: ["WEB_URL"],
};

const DEFAULT_LIMIT = 6;
const MAX_LIMIT = 10;
const SNIPPET = 300;
const TEXT = 1500;
const TIMEOUT_MS = 25_000;

export default async function ({ query, limit, local, site, type, since } = {}) {
  query = String(query ?? "").trim();
  if (!query) throw new Error("give a query");
  const wanted = Number.isFinite(Number(limit)) && limit !== null && limit !== "" ? Math.trunc(Number(limit)) : DEFAULT_LIMIT;
  const count = Math.min(MAX_LIMIT, Math.max(1, wanted));
  if (!process.env.WEB_URL) throw new Error("WEB_URL is not set");
  const base = process.env.WEB_URL.replace(/\/+$/, "");
  const params = { q: query, limit: String(count) };
  const isLocal = local === true || local === "true" || local === 1;
  if (isLocal) {
    params.local = "true";
    for (const [name, value] of Object.entries({ site, type, since })) {
      const v = String(value ?? "").trim();
      if (v) params[name] = v;
    }
  }
  let response;
  try {
    response = await fetch(`${base}/search?${new URLSearchParams(params)}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (e) {
    if (e?.name === "TimeoutError") throw new Error(`the search timed out after ${TIMEOUT_MS / 1000} seconds`);
    throw e;
  }
  if (response.status !== 200) throw new Error(`the search failed: ${response.status}`);
  const { results = [] } = await response.json();
  const clean = (value) => String(value ?? "").trim();
  return {
    results: results.slice(0, count).map(({ title, url, snippet, text, date, type, site }) => {
      const result = { title: clean(title), url: clean(url), snippet: clean(snippet).slice(0, SNIPPET) };
      if (isLocal) Object.assign(result, { text: clean(text).slice(0, TEXT), date: clean(date), type: clean(type), site: clean(site) });
      return result;
    }),
  };
}
