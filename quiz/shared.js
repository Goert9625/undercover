"use strict";
/* ============================================================
   Gemeinsame Bausteine für Quiz und Promi Quiz
   - Helfer (Escaping, Speicher, Toast, Bilder verkleinern)
   - Verbindung Spielleitung <-> Handys (WebRTC über PeerJS, kein eigener Server)
   - gemeinsame Anzeigen (Verbindungsstatus, QR-Code, Rangliste, Siegertreppchen)
   ============================================================ */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const plural = (n, one, many) => n + " " + (n === 1 ? one : many);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ls = {
  get(k, d = null) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
};
function toast(msg) {
  let t = document.getElementById("toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 2400);
}
function download(name, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  a.download = name.replace(/[^\wäöüÄÖÜß .-]+/g, "").trim().replace(/\s+/g, "-");
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch (e) {
    const ta = document.createElement("textarea"); ta.value = text; ta.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (e2) {} ta.remove(); return ok;
  }
}

/* ---------- IndexedDB: ein Objektspeicher "sets" pro App ---------- */
function makeStore(dbName) {
  let db = null;
  const open = () => db ? Promise.resolve(db) : new Promise((res, rej) => {
    const r = indexedDB.open(dbName, 1);
    r.onupgradeneeded = () => r.result.createObjectStore("sets", { keyPath: "id" });
    r.onsuccess = () => { db = r.result; res(db); };
    r.onerror = () => rej(r.error);
  });
  const tx = async (mode, fn) => {
    const d = await open();
    return new Promise((res, rej) => {
      const t = d.transaction("sets", mode), out = fn(t.objectStore("sets"));
      t.oncomplete = () => res(out && out.result !== undefined ? out.result : out);
      t.onerror = () => rej(t.error);
    });
  };
  return {
    all: () => tx("readonly", st => st.getAll()),
    put: set => { set.updated = Date.now(); return tx("readwrite", st => st.put(set)); },
    del: id => tx("readwrite", st => st.delete(id)),
  };
}

/* ---------- Bilder verkleinern (als data-URL, damit sie übers Netz geschickt werden können) ---------- */
async function compressImage(file, max = 1280) {
  let bmp;
  try { bmp = await createImageBitmap(file); }
  catch (e) { return new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(file); }); }
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const cv = document.createElement("canvas");
  cv.width = Math.round(bmp.width * s); cv.height = Math.round(bmp.height * s);
  const cx = cv.getContext("2d");
  cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height);
  cx.drawImage(bmp, 0, 0, cv.width, cv.height);
  return cv.toDataURL("image/jpeg", 0.82);
}

/* ============================================================
   Verbindung
   Die Spielleitung meldet sich unter "<prefix><Raumcode>" beim PeerJS-Vermittlungsdienst an.
   Die Handys verbinden sich direkt mit ihr; alle Nachrichten laufen danach Gerät zu Gerät.
   ============================================================ */
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => { let c = ""; for (let i = 0; i < 4; i++) c += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]; return c; };
const PEER_KEY = "bsq.peer"; // eigener Vermittlungsserver (Einstellungen), gilt für beide Quiz-Seiten
// Eigener PeerJS-Server: über die Einstellungen (wird dann in den Einladungslink geschrieben) oder ?peer=host:port.
// Ohne Angabe wird der kostenlose öffentliche PeerJS-Server genutzt.
const peerSetting = () => new URLSearchParams(location.search).get("peer") || ls.get(PEER_KEY, "") || "";
function joinLink(code) {
  const own = ls.get(PEER_KEY, ""), sp = new URLSearchParams(location.search);
  sp.delete("beamer");
  if (own && !sp.get("peer")) sp.set("peer", own);
  const q = sp.toString();
  return location.origin + location.pathname + (q ? "?" + q.replace(/%3A/gi, ":").replace(/%2F/gi, "/") : "") + "#" + code;
}
const NET = { peer: null, status: "", error: "", conn: null, rt: 0, retry: 0 };

function parsePeer(v) {
  // "server.de", "server.de:9000", "https://server.de/myapp", "127.0.0.1:9000"
  v = String(v || "").trim(); if (!v) return null;
  const m = v.match(/^(?:(https?):\/\/)?([^/:]+)(?::(\d+))?(\/.*)?$/i); if (!m) return null;
  const host = m[2], local = /^(localhost|127\.|192\.168\.|10\.)/.test(host);
  const secure = m[1] ? m[1].toLowerCase() === "https" : location.protocol === "https:" && !local;
  return { host, port: +m[3] || (m[1] || !local ? (secure ? 443 : 80) : 9000), path: m[4] || "/", secure };
}
function peerOptions() {
  const o = parsePeer(peerSetting());
  return o ? { ...o, debug: 0 } : { debug: 0 };
}
function send(conn, m) { try { if (conn && conn.open) conn.send(m); } catch (e) {} }
function netFail(msg) { NET.status = "err"; NET.error = msg; }

/* Spielleitung: o = { prefix, code(), renew() -> true wenn ein neuer Code vergeben wurde, onMsg(conn, m), onDrop(conn), render() } */
function hostOpen(o) {
  if (typeof Peer === "undefined") { netFail("Netzwerk-Baustein konnte nicht geladen werden."); o.render(); return; }
  if (NET.peer) try { NET.peer.destroy(); } catch (e) {}
  NET.status = "wait"; NET.error = "";
  const peer = new Peer(o.prefix + o.code(), peerOptions());
  NET.peer = peer;
  peer.on("open", () => { NET.status = "ok"; NET.error = ""; o.render(); });
  peer.on("connection", conn => {
    conn.on("data", m => o.onMsg(conn, m));
    conn.on("close", () => o.onDrop(conn));
    conn.on("error", () => o.onDrop(conn));
  });
  peer.on("disconnected", () => {
    if (NET.peer !== peer) return;
    NET.status = "wait"; o.render();
    setTimeout(() => { try { if (!peer.destroyed) peer.reconnect(); } catch (e) {} }, 1500);
  });
  peer.on("error", e => {
    if (NET.peer !== peer) return;
    if (e.type === "peer-unavailable") return;
    if (e.type === "unavailable-id") {
      // Code noch belegt (z. B. direkt nach Neuladen): neuen Code nehmen, falls erlaubt, sonst kurz warten
      if (o.renew()) return hostOpen(o);
      NET.status = "wait"; o.render();
      setTimeout(() => { if (NET.peer === peer) hostOpen(o); }, 3000);
      return;
    }
    netFail(["network", "server-error", "socket-error", "socket-closed"].includes(e.type)
      ? "Keine Verbindung zum Vermittlungsdienst. Internet prüfen – es wird automatisch erneut versucht."
      : "Verbindungsfehler (" + (e.type || e.message) + ").");
    o.render();
    if (e.type !== "browser-incompatible") setTimeout(() => { if (NET.peer === peer && NET.status === "err") hostOpen(o); }, 5000);
  });
}
function hostClose() {
  const p = NET.peer; NET.peer = null;
  setTimeout(() => { try { p && p.destroy(); } catch (e) {} }, 400);
}

/* Mitspieler: o = { prefix, code, hello() -> erste Nachricht, onMsg(m), active() -> false wenn beendet, render() } */
function clientOpen(o) {
  if (!o.active()) return;
  if (typeof Peer === "undefined") { netFail("Netzwerk-Baustein konnte nicht geladen werden."); o.render(); return; }
  NET.status = "wait"; NET.error = ""; o.render();
  const retry = ms => {
    if (!o.active()) return;
    if (NET.status === "ok") { NET.status = "wait"; o.render(); }
    clearTimeout(NET.rt);
    NET.rt = setTimeout(() => clientOpen(o), ms || Math.min(8000, 1000 + 1000 * NET.retry++));
  };
  const connect = () => {
    const conn = NET.peer.connect(o.prefix + o.code, { reliable: true });
    NET.conn = conn;
    const t = setTimeout(() => { if (!conn.open && NET.conn === conn) { try { conn.close(); } catch (e) {} retry(); } }, 9000);
    conn.on("open", () => { clearTimeout(t); NET.retry = 0; NET.status = "ok"; NET.error = ""; conn.send(o.hello()); o.render(); });
    conn.on("data", m => { if (NET.conn === conn) o.onMsg(m); });
    conn.on("close", () => { if (NET.conn === conn) retry(); });
    conn.on("error", () => { if (NET.conn === conn) retry(); });
  };
  if (NET.peer && !NET.peer.destroyed && NET.peer.open) return connect();
  if (NET.peer) try { NET.peer.destroy(); } catch (e) {}
  const peer = new Peer(peerOptions());
  NET.peer = peer;
  peer.on("open", () => { if (NET.peer === peer) connect(); });
  peer.on("disconnected", () => { setTimeout(() => { try { if (!peer.destroyed) peer.reconnect(); } catch (e) {} }, 1500); });
  peer.on("error", e => {
    if (NET.peer !== peer || !o.active()) return;
    netFail(e.type === "peer-unavailable"
      ? "Raum " + o.code + " nicht gefunden. Code prüfen – oder die Spielleitung hat den Raum noch nicht geöffnet."
      : "Keine Verbindung (" + e.type + "). Es wird erneut versucht …");
    o.render(); retry(4000);
  });
}
function clientSend(m) { send(NET.conn, m); }
function clientClose() {
  clearTimeout(NET.rt);
  const c = NET.conn, p = NET.peer; NET.conn = null; NET.peer = null;
  try { c && c.close(); } catch (e) {}
  try { p && p.destroy(); } catch (e) {}
}

/* ---------- gemeinsame Anzeigen ---------- */
function netBadge() {
  const cls = NET.status === "ok" ? "ok" : NET.status === "err" ? "err" : "";
  const txt = NET.status === "ok" ? "verbunden" : NET.status === "err" ? "keine Verbindung" : "verbinde …";
  return `<span class="net ${cls}"><i></i>${txt}</span>`;
}
function errBox() { return NET.status === "err" && NET.error ? `<div class="notice err">${esc(NET.error)}</div>` : ""; }
function qrSvg(text) {
  try { const q = qrcode(0, "M"); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }
  catch (e) { return ""; }
}
/* list: [{name, score, rank, last}] */
function boardHtml(list, meName) {
  if (!list.length) return `<div class="muted">Noch keine Spieler.</div>`;
  return `<ol class="board">${list.map(x => `<li class="${meName && x.name === meName ? "me" : ""}"><span class="rk">${x.rank}</span><span class="nm">${esc(x.name)}</span><span class="pt">${x.score}${x.last ? `<span class="plus">${x.last > 0 ? "+" : ""}${x.last}</span>` : ""}</span></li>`).join("")}</ol>`;
}
function podiumHtml(list) {
  const [a, b, c] = list;
  const col = (x, cls, place) => x ? `<div class="${cls}"><b>${esc(x.name)}</b><span class="muted">${x.score} Punkte</span><div class="blk">${place}</div></div>` : `<div class="${cls}"></div>`;
  return `<div class="podium">${col(b, "p2", 2)}${col(a, "p1", 1)}${col(c, "p3", 3)}</div>`;
}
function rankList(entries) {
  // entries: [{..., score}] -> sortiert, mit gleichem Rang bei Gleichstand
  const list = [...entries].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  let rank = 0, prev = null;
  list.forEach((x, i) => { if (x.score !== prev) { rank = i + 1; prev = x.score; } x.rank = rank; });
  return list;
}

/* ---------- Bildschirm wach halten ---------- */
let _wake = null;
async function keepAwake() { try { if ("wakeLock" in navigator && document.visibilityState === "visible") _wake = await navigator.wakeLock.request("screen"); } catch (e) {} }
document.addEventListener("click", keepAwake, { once: true });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") keepAwake(); });
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
