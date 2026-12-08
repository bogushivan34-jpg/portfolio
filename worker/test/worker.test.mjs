// Runs the Worker's fetch handler directly in Node (no workerd needed), with Resend's API faked.
//   npm test
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.ts";

const ORIGIN = "https://ivanbogush.ru";
const baseEnv = {
	RESEND_API_KEY: "re_test",
	MAIL_TO: "owner@example.com",
	MAIL_FROM: "Site <form@ivanbogush.ru>",
	ALLOWED_ORIGINS: "https://ivanbogush.ru,http://localhost:3210",
};
const good = { name: "Анна", contact: "anna@example.com", profession: "психолог", needs: ["Сайт"], message: "Нет сайта", consent: true, lang: "ru", website: "" };

let sent;
let resendStatus;
beforeEach(() => {
	sent = [];
	resendStatus = 200;
	globalThis.fetch = async (url, init) => {
		sent.push({ url, headers: init.headers, body: JSON.parse(init.body) });
		return new Response(JSON.stringify({ id: "x" }), { status: resendStatus });
	};
});

const post = (body, { origin = ORIGIN, env = baseEnv, path = "/api/form" } = {}) =>
	worker.fetch(
		new Request(`https://w.example${path}`, {
			method: "POST",
			headers: { "Content-Type": "application/json", ...(origin ? { Origin: origin } : {}), "CF-Connecting-IP": "1.2.3.4" },
			body: typeof body === "string" ? body : JSON.stringify(body),
		}),
		env,
	);

test("sends a valid enquiry through Resend", async () => {
	const res = await post(good);
	assert.equal(res.status, 200);
	assert.equal(res.headers.get("Access-Control-Allow-Origin"), ORIGIN);
	assert.equal(sent.length, 1);
	const { url, headers, body } = sent[0];
	assert.equal(url, "https://api.resend.com/emails");
	assert.equal(headers.Authorization, "Bearer re_test");
	assert.deepEqual(body.to, ["owner@example.com"]);
	assert.equal(body.from, "Site <form@ivanbogush.ru>");
	assert.equal(body.reply_to, "anna@example.com");
	assert.equal(body.subject, "Заявка с сайта: Анна");
	assert.match(body.text, /Контакт: anna@example\.com/);
	assert.match(body.text, /Что нужно: Сайт/);
	assert.match(body.text, /Согласие на обработку персональных данных получено/);
});

test("no reply_to when the contact isn't an email", async () => {
	await post({ ...good, contact: "@anna_tg" });
	assert.equal(sent[0].body.reply_to, undefined);
});

test("escapes HTML in the email", async () => {
	await post({ ...good, name: "<b>x</b>", message: "<script>alert(1)</script>" });
	assert.ok(!sent[0].body.html.includes("<script>"));
	assert.ok(sent[0].body.html.includes("&lt;script&gt;"));
});

test("rejects missing fields and missing consent", async () => {
	assert.equal((await post({ ...good, name: "  " })).status, 400);
	assert.equal((await post({ ...good, consent: false })).status, 400);
	assert.equal((await post("not json")).status, 400);
	assert.equal(sent.length, 0);
});

test("honeypot: answers ok, sends nothing", async () => {
	const res = await post({ ...good, website: "http://spam" });
	assert.equal(res.status, 200);
	assert.equal(sent.length, 0);
});

test("refuses other origins", async () => {
	assert.equal((await post(good, { origin: "https://evil.example" })).status, 403);
	assert.equal((await post(good, { origin: null })).status, 403);
	assert.equal(sent.length, 0);
});

test("CORS preflight from an allowed page", async () => {
	const res = await worker.fetch(
		new Request("https://w.example/api/form", { method: "OPTIONS", headers: { Origin: "http://localhost:3210" } }),
		baseEnv,
	);
	assert.equal(res.status, 204);
	assert.equal(res.headers.get("Access-Control-Allow-Origin"), "http://localhost:3210");
	assert.match(res.headers.get("Access-Control-Allow-Methods"), /POST/);
});

// ─── the site ───

/** stands in for the static assets (../out): answers with the path it was asked for */
const assets = (asked) => ({ fetch: async (req) => (asked.push(`${req.method} ${new URL(req.url).pathname}`), new Response("page")) });

test("pages come from the site's static assets", async () => {
	const asked = [];
	const env = { ...baseEnv, ASSETS: assets(asked) };
	for (const path of ["/", "/works/", "/previews/dilyara-soley/", "/no-such-page"]) {
		const res = await worker.fetch(new Request(`https://w.example${path}`), env);
		assert.equal(await res.text(), "page");
	}
	// the form's address and the webhook's, asked for with GET, are pages too (the site's 404)
	await worker.fetch(new Request("https://w.example/inbound"), env);
	assert.equal((await worker.fetch(new Request("https://w.example/api/form"), env)).status, 405);
	assert.deepEqual(asked, ["GET /", "GET /works/", "GET /previews/dilyara-soley/", "GET /no-such-page", "GET /inbound"]);
	assert.equal(sent.length, 0);
});

test("the form still works at POST /, where pages built before the move post", async () => {
	const asked = [];
	const res = await post(good, { path: "/", env: { ...baseEnv, ASSETS: assets(asked) } });
	assert.equal(res.status, 200);
	assert.equal(sent.length, 1);
	assert.deepEqual(asked, []);
	const pre = await worker.fetch(new Request("https://w.example/", { method: "OPTIONS", headers: { Origin: ORIGIN } }), baseEnv);
	assert.equal(pre.status, 204);
});

test("503 without a Resend key, 502 when Resend refuses", async () => {
	const { RESEND_API_KEY, ...noKey } = baseEnv;
	assert.equal((await post(good, { env: noKey })).status, 503);
	resendStatus = 422;
	assert.equal((await post(good)).status, 502);
});

test("rate limit", async () => {
	const env = { ...baseEnv, LIMITER: { limit: async () => ({ success: false }) } };
	assert.equal((await post(good, { env })).status, 429);
	assert.equal(sent.length, 0);
});

const KEY = "k".repeat(64);
const relayed = (headers) =>
	new Request("https://w.example/api/form", {
		method: "POST",
		headers: { "Content-Type": "application/json", Origin: ORIGIN, "CF-Connecting-IP": "45.136.228.66", ...headers },
		body: JSON.stringify(good),
	});

test("through the relay, the rate limit counts the visitor's address", async () => {
	const keys = [];
	const env = { ...baseEnv, RELAY_KEY: KEY, LIMITER: { limit: async ({ key }) => (keys.push(key), { success: true }) } };
	await worker.fetch(relayed({ "X-Relay-Key": KEY, "X-Relay-IP": "203.0.113.7" }), env);
	// a wrong key, or no key: X-Relay-IP is ignored and the relay's own address counts
	await worker.fetch(relayed({ "X-Relay-Key": "x".repeat(64), "X-Relay-IP": "203.0.113.8" }), env);
	await worker.fetch(relayed({ "X-Relay-IP": "203.0.113.9" }), env);
	// no RELAY_KEY on the worker: nobody is trusted
	await worker.fetch(relayed({ "X-Relay-Key": KEY, "X-Relay-IP": "203.0.113.10" }), { ...env, RELAY_KEY: undefined });
	assert.deepEqual(keys, ["203.0.113.7", "45.136.228.66", "45.136.228.66", "45.136.228.66"]);
});

test("health says whether the relay key is right", async () => {
	const env = { ...baseEnv, RELAY_KEY: KEY };
	const health = (headers = {}) =>
		worker.fetch(new Request("https://w.example/health", { headers }), env).then((r) => r.json());
	assert.deepEqual(await health(), { ok: true, relay: false });
	assert.deepEqual(await health({ "X-Relay-Key": KEY }), { ok: true, relay: true });
	assert.deepEqual(await health({ "X-Relay-Key": "nope" }), { ok: true, relay: false });
});

const feedback = { kind: "feedback", work: { id: "k7m2qx", title: "Сайт для Диляры Солей" }, message: "Нравится первый экран, но шрифт мелковат", consent: true };

test("feedback on a preview: message required, name and contact optional", async () => {
	assert.equal((await post(feedback)).status, 200);
	const { body } = sent[0];
	assert.equal(body.subject, "Отзыв на превью: Сайт для Диляры Солей");
	assert.match(body.text, /Превью: ivanbogush\.ru\/works\/k7m2qx/);
	assert.match(body.text, /Отзыв:\nНравится первый экран/);
	assert.ok(!/Имя:|Контакт:/.test(body.text), "empty name and contact rows are left out");
	assert.equal(body.reply_to, undefined);
});

// ─── the leads bot ───

const LEADS = { LEADS_URL: "https://form.example/bot/event", LEADS_KEY: "L".repeat(64) };
const toBot = () => sent.filter((s) => s.url === LEADS.LEADS_URL);

/** Posts like the runtime would, and waits for what the Worker hands on after answering. */
async function postAndSettle(body, env) {
	const pending = [];
	const res = await worker.fetch(
		new Request("https://w.example/api/form", {
			method: "POST",
			headers: { "Content-Type": "application/json", Origin: ORIGIN, "CF-Connecting-IP": "1.2.3.4" },
			body: JSON.stringify(body),
		}),
		env,
		{ waitUntil: (p) => pending.push(p) },
	);
	await Promise.all(pending);
	return res;
}

test("first click goes to the bot only, with the visitor's address", async () => {
	const res = await postAndSettle({ kind: "event", event: "click", work: { id: "dilyara-soley", title: "Концепция сайта для Диляры Солей" } }, { ...baseEnv, ...LEADS });
	assert.equal(res.status, 200);
	assert.equal(sent.length, 1, "no email");
	const [call] = toBot();
	assert.equal(call.headers["X-Leads-Key"], LEADS.LEADS_KEY);
	assert.deepEqual(call.body, { type: "click", ip: "1.2.3.4", work: { id: "dilyara-soley", title: "Концепция сайта для Диляры Солей" } });
});

test("legacy «Показать» event is still forwarded", async () => {
	const res = await postAndSettle({ kind: "event", event: "show", work: { id: "dilyara-soley", title: "Концепция сайта для Диляры Солей" } }, { ...baseEnv, ...LEADS });
	assert.equal(res.status, 200);
	const [call] = toBot();
	assert.deepEqual(call.body, { type: "show", ip: "1.2.3.4", work: { id: "dilyara-soley", title: "Концепция сайта для Диляры Солей" } });
});

test("a bad event is refused and nothing is sent", async () => {
	const env = { ...baseEnv, ...LEADS };
	assert.equal((await postAndSettle({ kind: "event", event: "hack", work: { id: "dilyara-soley" } }, env)).status, 400);
	assert.equal((await postAndSettle({ kind: "event", event: "show", work: { id: "../x" } }, env)).status, 400);
	assert.equal((await postAndSettle({ kind: "event", event: "show", work: { id: "-dilyara" } }, env)).status, 400);
	assert.equal(sent.length, 0);
});

test("messages go to the bot too, marked whether the email went", async () => {
	const env = { ...baseEnv, ...LEADS };
	assert.equal((await postAndSettle(feedback, env)).status, 200);
	const fb = toBot()[0].body;
	assert.equal(fb.type, "feedback");
	assert.deepEqual(fb.work, feedback.work);
	assert.equal(fb.message, feedback.message);
	assert.equal(fb.mailed, true);

	sent = [];
	resendStatus = 500; // the bot's answer is faked with the same status, and it doesn't matter: nothing waits on it
	assert.equal((await postAndSettle(good, env)).status, 502);
	const enq = toBot()[0].body;
	assert.equal(enq.type, "enquiry");
	assert.equal(enq.name, "Анна");
	assert.equal(enq.mailed, false);
});

test("without a Resend key the message still reaches the bot", async () => {
	const { RESEND_API_KEY, ...noKey } = baseEnv;
	assert.equal((await postAndSettle(good, { ...noKey, ...LEADS })).status, 503);
	assert.equal(toBot()[0].body.mailed, false);
});

test("nothing goes to the bot without LEADS_URL and LEADS_KEY", async () => {
	await postAndSettle(good, { ...baseEnv, LEADS_URL: LEADS.LEADS_URL });
	await postAndSettle({ kind: "event", event: "show", work: { id: "dilyara-soley" } }, baseEnv);
	assert.equal(toBot().length, 0);
});

test("an unreachable bot never breaks the form", async () => {
	const real = globalThis.fetch;
	globalThis.fetch = async (url, init) => {
		if (url === LEADS.LEADS_URL) throw new TypeError("connection refused");
		return real(url, init);
	};
	assert.equal((await postAndSettle(good, { ...baseEnv, ...LEADS })).status, 200);
	assert.equal((await postAndSettle({ kind: "event", event: "click", work: { id: "dilyara-soley" } }, { ...baseEnv, ...LEADS })).status, 200);
});

test("feedback is refused without a message, consent or a valid work id", async () => {
	assert.equal((await post({ ...feedback, message: " " })).status, 400);
	assert.equal((await post({ ...feedback, consent: false })).status, 400);
	assert.equal((await post({ ...feedback, work: { id: "../../x" } })).status, 400);
	assert.equal((await post({ ...feedback, work: undefined })).status, 400);
	assert.equal(sent.length, 0);
});

/* The English pages are real addresses now; an old ?lang=en link is sent there, and nothing else moves. */
test("?lang=en is sent to the English page, ?lang=ru back to the Russian one", async () => {
	const get = (path) =>
		worker.fetch(new Request(`https://w.example${path}`, { method: "GET" }), { ...baseEnv, ASSETS: { fetch: async () => new Response("page") } });

	const toEn = await get("/?lang=en");
	assert.equal(toEn.status, 301);
	assert.equal(new URL(toEn.headers.get("location")).pathname, "/en/");

	const toRu = await get("/en/services/?lang=ru");
	assert.equal(toRu.status, 301);
	assert.equal(new URL(toRu.headers.get("location")).pathname, "/services/");

	// a private preview keeps its parameter: there is no English version of it
	const stays = await get("/works/sample/?lang=en");
	assert.equal(stays.status, 200);
});

test("every answer carries the security headers", async () => {
	const res = await worker.fetch(new Request("https://w.example/robots.txt", { method: "GET" }), {
		...baseEnv,
		ASSETS: { fetch: async () => new Response("User-agent: *") },
	});
	assert.equal(res.headers.get("X-Content-Type-Options"), "nosniff");
	assert.equal(res.headers.get("Referrer-Policy"), "strict-origin-when-cross-origin");
	assert.match(res.headers.get("Strict-Transport-Security"), /max-age=31536000/);
});
