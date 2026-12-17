(async () => {
const $ = id => document.getElementById(id);
const FIELDS = {
  profile:["name","headline","badge","quote","corestack","whatsapp","codingSince","availability","cgpa","gradYear","contactNote","intro","about","email","phone","location","photo","github","linkedin","leetcode","resume"],
  stats:["value","label"], skills:["title","items"], experience:["title","org","date","text","link","linkLabel"],
  projects:["title","tags","text","live","code","image","link","linkLabel"], achievements:["title","org","date","image","link","linkLabel"],
  certificates:["title","org","date","image","link"], activities:["title","text","image"], education:["title","org","date","text"]
};
const LONG = ["intro","about","text","items"], UPLOAD = ["photo","resume","image"];
let data = structuredClone(window.DEFAULT_CONTENT), tab = "profile", dirty = false;
const db = await window.getDb();
const say = t => $("status").textContent = t;
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const changed = () => { dirty = true; say("Unsaved changes"); };
window.onbeforeunload = e => { if (dirty) e.preventDefault(); };

function field(obj, key) {
  const wrap = el("label", key), input = el(LONG.includes(key) ? "textarea" : "input");
  if (LONG.includes(key)) input.rows = 3;
  input.value = obj[key] || "";
  input.oninput = () => { obj[key] = input.value; changed(); };
  wrap.append(input);
  if (db && UPLOAD.includes(key)) {
    const file = el("input"); file.type = "file"; file.accept = key === "resume" ? "application/pdf" : "image/jpeg,image/png,image/webp";
    file.onchange = async () => {
      const f = file.files[0]; if (!f) return;
      say("Uploading...");
      const path = Date.now() + "-" + f.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const { error } = await db.storage.from("portfolio").upload(path, f);
      if (error) return say("Upload failed: " + error.message);
      obj[key] = input.value = db.storage.from("portfolio").getPublicUrl(path).data.publicUrl; changed();
    };
    wrap.append(file);
  }
  return wrap;
}
function button(text, fn) { const b = el("button", text); b.type = "button"; b.onclick = fn; return b; }

async function show() {
  $("tabs").replaceChildren(...Object.keys(FIELDS).concat(db ? "messages" : []).map(k => { const b = button(k, () => { tab = k; show(); }); if (k === tab) b.className = "primary"; return b; }));
  const box = $("editor"); box.replaceChildren();
  if (tab === "messages") {
    const { data: rows, error } = await db.from("messages").select("*").order("created_at", { ascending: false });
    if (error) return say(error.message);
    if (!rows.length) box.append(el("p", "No messages yet.", "muted"));
    for (const m of rows) {
      const card = el("div", "", "card item");
      card.append(el("h3", m.name), el("div", m.email + " · " + new Date(m.created_at).toLocaleString(), "meta"), el("p", m.message), el("div", m.phone || "", "meta"), button("Delete", async () => { if (confirm("Delete this message?")) { await db.from("messages").delete().eq("id", m.id); show(); } }));
      box.append(card);
    }
    return;
  }
  if (tab === "profile") { const card = el("div", "", "card"); FIELDS.profile.forEach(k => card.append(field(data.profile, k))); box.append(card); return; }
  const list = data[tab] ||= [];
  list.forEach((item, i) => {
    const card = el("div", "", "card item"); FIELDS[tab].forEach(k => card.append(field(item, k)));
    const hide = el("label"), tick = el("input"); tick.type = "checkbox"; tick.checked = !!item.hidden;
    tick.onchange = () => { item.hidden = tick.checked; changed(); };
    hide.append(tick, "Hidden"); 
    const row = el("div", "", "row");
    const move = d => { const j = i + d; if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; changed(); show(); };
    row.append(button("Move up", () => move(-1)), button("Move down", () => move(1)), button("Delete", () => { if (confirm("Delete this entry?")) { list.splice(i, 1); changed(); show(); } }));
    card.append(hide, row); box.append(card);
  });
  box.append(button("Add entry", () => { list.push({}); changed(); show(); }));
}

async function open() {
  $("login").hidden = true; $("panel").hidden = false;
  if (db) {
    const { data: row, error } = await db.from("site_content").select("data").eq("id", 1).maybeSingle();
    if (error) { $("save").disabled = true; return say("Couldn't load content: " + error.message); }
    if (row && row.data && row.data.profile) data = { ...row.data, profile: { ...data.profile, ...row.data.profile } };
  }
  show();
}

$("save").onclick = async () => {
  say("Saving...");
  const { data: rows, error } = await db.from("site_content").upsert({ id: 1, data, updated_at: new Date().toISOString() }).select();
  if (error || !rows.length) return say("Not saved: " + (error ? error.message : "this account is not an admin"));
  dirty = false; say("Saved. The site is updated.");
};
$("download").onclick = () => {
  const a = el("a"); a.href = URL.createObjectURL(new Blob(["window.DEFAULT_CONTENT = " + JSON.stringify(data, null, 1) + ";\n"], { type: "text/javascript" })); a.download = "content.js"; a.click(); dirty = false;
};
$("logout").onclick = async () => { if (db) await db.auth.signOut(); location.reload(); };
$("login").onsubmit = async e => {
  e.preventDefault(); say("Signing in...");
  const { error } = await db.auth.signInWithPassword({ email: $("email").value, password: $("pass").value });
  if (error) return say(error.message);
  const { data: ok } = await db.rpc("is_admin");
  if (!ok) { await db.auth.signOut(); return say("This account is not an admin."); }
  say(""); open();
};

if (!db) { $("save").disabled = true; $("logout").hidden = true; await open(); say("Supabase is not connected. You can edit and download content.js, but Save is off."); }
else {
  const { data: s } = await db.auth.getSession();
  if (s.session && (await db.rpc("is_admin")).data) open(); else $("login").hidden = false;
}
})();
