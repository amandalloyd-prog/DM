// Makes the claude.ai-artifact version of the app run as a published artifact.
// 1. window.storage  -> saves in this person's private space in the artifact's db
//    (follows them across devices), falling back to localStorage.
// 2. fetch("https://api.anthropic.com/v1/messages") -> the artifact's built-in
//    Claude access (claude.use("sample")), so no API key is needed.

const LS_PREFIX = "cyl:";
const withTimeout = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(() => r(null), ms))]);

let backendPromise = null;
function backend() {
  if (!backendPromise) {
    backendPromise = (async () => {
      try {
        if (!window.claude || !window.claude.use) return null;
        const [db, user] = await withTimeout(
          Promise.all([window.claude.use("db"), window.claude.use("user")]), 15000
        ) || [];
        if (!db || !user) return null;
        const id = await user.id();
        if (!id) return null;
        return { db, base: `data/users/${id}/` };
      } catch (e) {
        return null;
      }
    })();
  }
  return backendPromise;
}

const docId = (key) => key.replace(/[^A-Za-z0-9_-]/g, "_");

function lsGet(key) {
  try { return localStorage.getItem(LS_PREFIX + key); } catch (e) { return null; }
}
function lsSet(key, value) {
  try { localStorage.setItem(LS_PREFIX + key, value); } catch (e) { /* storage unavailable */ }
}
function lsDel(key) {
  try { localStorage.removeItem(LS_PREFIX + key); } catch (e) { /* storage unavailable */ }
}

// Writes are queued per key so only one write per document is in flight.
const pending = {};
const queued = {};
function flush(key) {
  if (pending[key] || !(key in queued)) return;
  const value = queued[key];
  delete queued[key];
  pending[key] = (async () => {
    const b = await backend();
    if (b) {
      try {
        const ref = b.db.doc(b.base + docId(key));
        if (value === null) await ref.delete();
        else await ref.set({ value, savedAt: Date.now() });
      } catch (e) { /* kept in localStorage anyway */ }
    }
  })().finally(() => { delete pending[key]; flush(key); });
}

window.storage = {
  async get(key) {
    const b = await backend();
    if (b) {
      try {
        const snap = await withTimeout(b.db.doc(b.base + docId(key)).get(), 10000);
        if (snap && snap.exists) {
          const v = snap.data().value;
          lsSet(key, v);
          return { key, value: v };
        }
        if (snap && !(snap.metadata && snap.metadata.fromCache)) {
          // Nothing in the account yet: an older browser-only save, if any, is moved up.
          const local = lsGet(key);
          if (local) { queued[key] = local; flush(key); return { key, value: local }; }
          throw new Error("not found");
        }
      } catch (e) {
        if (e && e.message === "not found") throw e;
      }
    }
    const local = lsGet(key);
    if (local == null) throw new Error("not found");
    return { key, value: local };
  },
  async set(key, value) {
    lsSet(key, value);
    queued[key] = value;
    flush(key);
    return { key, value };
  },
  async delete(key) {
    lsDel(key);
    queued[key] = null;
    flush(key);
    return { key, deleted: true };
  },
};

const realFetch = window.fetch.bind(window);
let samplePromise = null;
const getSample = () => {
  if (!samplePromise) {
    samplePromise = window.claude && window.claude.use ? window.claude.use("sample") : Promise.resolve(null);
  }
  return samplePromise;
};

const jsonResponse = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });

window.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : input && input.url;
  if (!url || !url.startsWith("https://api.anthropic.com/v1/messages")) return realFetch(input, init);
  try {
    const sample = await getSample();
    if (!sample) {
      return jsonResponse({ type: "error", error: { message: "Claude isn't available here. Open this page on claude.ai while signed in." } }, 503);
    }
    const body = JSON.parse((init && init.body) || "{}");
    const msgs = (body.messages || []).map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: typeof m.content === "string" ? m.content
        : (m.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n"),
    }));
    if (body.system && msgs.length) {
      msgs[0] = { ...msgs[0], content: `<instructions>\n${body.system}\n</instructions>\n\n${msgs[0].content}` };
    }
    const res = await sample(msgs, { cache: false });
    return jsonResponse({ content: [{ type: "text", text: res.text || "" }], stop_reason: res.truncated ? "max_tokens" : "end_turn" });
  } catch (e) {
    const msg = e && e.code === "rate_limited" ? "Claude is busy right now (rate limited). Wait a moment and try again."
      : (e && e.message) || "Claude couldn't answer.";
    return jsonResponse({ type: "error", error: { message: msg } }, 500);
  }
};

// 3. Transcript download: the app clicks an <a download> with a blob: URL, which
//    the artifact frame blocks. Hand the file to the artifact's downloads instead.
const blobsByUrl = new Map();
const realCreate = URL.createObjectURL.bind(URL);
URL.createObjectURL = (obj) => {
  const u = realCreate(obj);
  if (obj instanceof Blob) {
    blobsByUrl.set(u, obj);
    setTimeout(() => blobsByUrl.delete(u), 60000);
  }
  return u;
};
const realClick = HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click = function () {
  if (!this.download || !/^blob:/.test(this.href) || !window.claude || !window.claude.use) {
    return realClick.call(this);
  }
  const filename = this.download;
  const blob = blobsByUrl.get(this.href);
  if (!blob) return realClick.call(this);
  (async () => {
    try {
      const downloads = await window.claude.use("downloads");
      if (downloads) await downloads.save({ filename, data: await blob.text() });
    } catch (e) { /* viewer declined or downloads unavailable */ }
  })();
};
