import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";

const types = {
  ".html": "text/html", ".css": "text/css", ".js": "text/javascript",
  ".json": "application/json", ".png": "image/png", ".webp": "image/webp",
  ".mp3": "audio/mpeg"
};

async function lookup(path, params, res) {
  const flight = process.env.AVIATIONSTACK_KEY;
  const weather = process.env.ACCUWEATHER_KEY;
  let url, field, key;
  const headers = {};
  if (path === "/api/flights" || path === "/api/flightsFuture") {
    const dep = params.get("dep_iata");
    const arr = params.get("arr_iata");
    const date = params.get("date");
    if (![dep, arr].every(code => /^[A-Z]{3}$/.test(code)) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)) return res.writeHead(400).end();
    key = flight;
    field = "data";
    url = new URL("https://api.aviationstack.com/v1/" + path.slice(5));
    url.search = new URLSearchParams({ dep_iata: dep, arr_iata: arr, date, access_key: key });
  } else {
    key = weather;
    headers.Authorization = "Bearer " + key;
    const base = "https://dataservice.accuweather.com/";
    if (path === "/api/location") {
      const city = params.get("q")?.trim();
      if (!city || city.length > 150) return res.writeHead(400).end();
      url = new URL("locations/v1/cities/search", base);
      url.searchParams.set("q", city);
    } else if (path === "/api/forecast") {
      const id = params.get("id");
      if (!/^[\w.-]{1,80}$/.test(id || "") || id.includes("..") || id === ".")
        return res.writeHead(400).end();
      field = "DailyForecasts";
      url = new URL("forecasts/v1/daily/5day/" + id + "?details=true&metric=true", base);
    } else return res.writeHead(404).end();
  }
  if (!key) return res.writeHead(503).end();
  const response = await fetch(url, { headers, redirect: "error", signal: AbortSignal.timeout(12000) });
  if (!response.ok) return res.writeHead(502).end();
  const body = await response.json();
  const rows = field ? body[field] : body;
  if (!Array.isArray(rows)) return res.writeHead(502).end();
  res.writeHead(200, { "Content-Type": "application/json" })
    .end(JSON.stringify(field ? { [field]: rows } : rows));
}

const server = createServer(async (req, res) => {
  if (req.method !== "GET") return res.writeHead(405).end();
  try {
    const { pathname, searchParams } = new URL(req.url, "http://localhost");
    if (pathname.startsWith("/api/")) return await lookup(pathname, searchParams, res);
    const file = pathname === "/" ? "/index.html" : pathname;
    const type = types[extname(file)];
    if (!type || !/^\/(index\.html|constants\/airports\.json|(game-stuff|styles|travel-stuff|services|utils)\/[\w/-]+\.\w+)$/.test(file))
      return res.writeHead(404).end();
    const content = await readFile(new URL("." + file, import.meta.url));
    res.writeHead(200, { "Content-Type": type }).end(content);
  } catch (error) {
    res.writeHead(error.code === "ENOENT" ? 404 : 502).end();
  }
});

server.listen(Number(process.env.PORT || 3000), process.env.HOST || "127.0.0.1");
export default server;
