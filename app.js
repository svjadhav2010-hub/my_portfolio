(async () => {
const $ = id => document.getElementById(id), root = document.documentElement;
let db = null, data = window.DEFAULT_CONTENT;

// Build elements with textContent so saved text can never run as code.
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const safe = u => /^(https?:\/\/|mailto:|assets\/)/i.test(u || "") ? u : "";
const link = (label, url, cls) => { if (!safe(url)) return null; const a = el("a", label, cls); a.href = url; if (!url.startsWith("mailto:")) { a.target = "_blank"; a.rel = "noopener"; } return a; };
const add = (parent, ...kids) => { parent.append(...kids.filter(Boolean)); return parent; };

const ICONS = {javascript:"javascript-plain",typescript:"typescript-plain","c++":"cplusplus-plain",java:"java-plain",python:"python-plain","react.js":"react-original",react:"react-original","next.js":"nextjs-plain",html5:"html5-plain",css3:"css3-plain","tailwind css":"tailwindcss-original",bootstrap:"bootstrap-plain","node.js":"nodejs-plain",node:"nodejs-plain","express.js":"express-original",express:"express-original",mongodb:"mongodb-plain",mysql:"mysql-original",postgresql:"postgresql-plain",git:"git-plain",github:"github-original",postman:"postman-plain",vercel:"vercel-original",aws:"amazonwebservices-plain-wordmark"};
const chips = items => add(el("div", "", "chips"), ...String(items || "").split(",").map(t => t.trim()).filter(Boolean).map(t => { const chip = el("span"), icon = ICONS[t.toLowerCase()]; if (icon) chip.append(el("i", "", "devicon-" + icon + " colored")); chip.append(t); return chip; }));
const trophy = () => { const s = el("span"); s.innerHTML = '<svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 4 3 4M17 6h3c0 3-1 4-3 4M12 14v4M8 20h8"/></svg>'; return s.firstChild; };
const PATHS = { phone: "M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2", mail: "M3 6h18v12H3zM3 7l9 7 9-7", pin: "M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11zM12 8a2 2 0 1 0 .01 0" };
const icon = name => { const s = el("span", "", "ico"); s.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="X"/></svg>'; s.querySelector("path").setAttribute("d", PATHS[name]); return s; };
function computed() {
  const shown = k => (data[k] || []).filter(x => !x.hidden), p = data.profile, since = Number(p.codingSince);
  return { projects: shown("projects").length, certificates: shown("certificates").length,
    internships: shown("experience").filter(x => /intern/i.test(x.title || "")).length,
    years: since ? Math.max(1, new Date().getFullYear() - since) + "+" : "", cgpa: p.cgpa || "", gradYear: p.gradYear || "" };
}
const tel = p => "tel:" + p.replace(/[^+\d]/g, "");

// Show the first six cards; a button reveals the rest.
const CAP = 6, WORDS = { projects: "projects", achievements: "achievements", certificates: "certificates" };
function capList(key) {
  const list = $(key + "List"), cards = [...list.children], extra = cards.length - CAP;
  list.parentElement.querySelector(".more")?.remove();
  if (extra <= 0) return;
  const btn = el("button", "", "btn outline more"); btn.type = "button"; btn.setAttribute("aria-controls", list.id);
  const set = open => { cards.slice(CAP).forEach(c => c.hidden = !open); btn.setAttribute("aria-expanded", open); btn.textContent = open ? "Show fewer \u2191" : "Show " + extra + " more " + WORDS[key] + " (" + cards.length + " total) \u2193"; };
  btn.onclick = () => { const open = btn.getAttribute("aria-expanded") !== "true"; set(open); if (!open) $(key).scrollIntoView({ behavior: "smooth" }); };
  set(false); list.after(btn);
}
function render() {
  const p = data.profile, n = computed();
  const fill = v => String(v || "").replace(/\{(\w+)\}/g, (m, k) => k in n ? n[k] : m);
  $("internCount").textContent = n.internships; $("years").textContent = n.years;
  $("contactNote").textContent = p.contactNote || "";
  for (const [id, key] of [["name","name"],["headline","headline"],["intro","intro"],["aboutText","about"],["badge","badge"],["role2","headline"],["quote","quote"],["quoteName","name"]]) $(id).textContent = p[key] || "";
  $("availability").textContent = fill(p.availability); $("availability").hidden = !p.availability;
  $("first").textContent = p.name.split(" ")[0];
  $("photo").hidden = !safe(p.photo); if (safe(p.photo)) { $("photo").src = p.photo; $("photo").alt = p.name; }
  $("resumeTop").replaceChildren(); add($("resumeTop"), link("Resume", p.resume, "btn primary"));
  const hire = el("a", "Hire me", "btn outline"); hire.href = "#contact";
  $("actions").replaceChildren(); add($("actions"), link("Resume", p.resume, "btn primary"), hire);
  const social = (label, url, icon, text) => { const a = link(text || "", url); if (!a) return null; a.setAttribute("aria-label", label); a.title = label; if (icon) a.append(el("i", "", icon)); return a; };
  $("socials").replaceChildren(); add($("socials"), social("LeetCode", p.leetcode, "", "LC"), social("GitHub", p.github, "devicon-github-original"), social("LinkedIn", p.linkedin, "devicon-linkedin-plain"), social("Email", p.email && "mailto:" + p.email, "", "@"));
  $("core").replaceChildren(...chips(p.corestack).children);
  $("contactCards").replaceChildren(...[["phone", "Have a question?", p.phone, p.phone && tel(p.phone)], ["mail", "Write email", p.email, p.email && "mailto:" + p.email], ["pin", "Location", p.location]].filter(c => c[2]).map(([i, label, value, url]) => {
    const box = el(url ? "a" : "div", "", "info"); if (url) box.href = url;
    return add(box, icon(i), add(el("span"), el("small", label), el("b", value)));
  }));
  const wa = String(p.whatsapp || "").replace(/\D/g, "");
  $("chat").hidden = !wa; if (wa) $("chat").href = "https://wa.me/" + wa + "?text=" + encodeURIComponent("Hi " + p.name.split(" ")[0] + ", I saw your portfolio.");
  const parts = p.name.trim().split(/\s+/);
  $("sign1").textContent = parts[0]; $("sign2").textContent = parts.slice(1).join(" ");
  $("reach").replaceChildren(...[["mail", "Send your message to my inbox.", p.email, "mailto:" + p.email], ["phone", "Let's talk!", p.phone, p.phone && tel(p.phone)]].filter(c => c[2]).map(([i, label, value, url]) => { const a = el("a"); a.href = url; return add(a, icon(i), add(el("span"), el("small", label), el("b", value))); }));
    // long email addresses wrap before the @, not in the middle of a word
    document.querySelectorAll(".info b, .reach b").forEach(b => { const at = b.textContent.indexOf("@"); if (at > 0) b.replaceChildren(b.textContent.slice(0, at), el("wbr"), b.textContent.slice(at)); });
  $("foot").textContent = "© " + new Date().getFullYear() + " " + p.name + ". All rights reserved.";
  const shown = k => (data[k] || []).filter(x => !x.hidden);
  $("stats").replaceChildren(...shown("stats").map(s => add(el("div"), el("b", fill(s.value)), el("span", s.label))));
  for (const key of ["experience","skills","projects","achievements","certificates","activities","education"]) {
    const items = shown(key);
    $(key).hidden = !items.length;
    $(key + "List").replaceChildren(...items.map(x => {
      const card = el("article", "", key === "skills" ? "card skill" : "card");
      if (safe(x.image)) { const img = el("img", "", "shot"); img.src = x.image; img.alt = x.title; img.loading = "lazy"; card.append(img); }
      const row = add(el("div", "", "row"), link("Live demo", x.live, "btn primary"), link("GitHub", x.code, "btn"), link(x.linkLabel || "View credential", x.link, "btn"), key === "certificates" ? link("View certificate", x.image, "btn") : null);
      const body = key === "achievements" ? el("div") : card;
      add(body, el("h3", x.title), (x.org || x.date) && el("div", [x.org, x.date].filter(Boolean).join(" · "), "meta"), x.items && chips(x.items), x.text && el("p", fill(x.text), "muted"), x.tags && chips(x.tags), row.childElementCount ? row : null);
      if (key === "achievements") card.append(trophy(), body);
      return card;
    }));
    if (["projects","achievements","certificates"].includes(key)) capList(key);
  }
}

try { const t = localStorage.getItem("theme"); if (t) root.dataset.theme = t; } catch (e) {}
$("theme").onclick = () => { const dark = root.dataset.theme !== "light"; root.dataset.theme = dark ? "light" : "dark"; try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {} };
$("menu").onclick = () => $("menu").setAttribute("aria-expanded", $("nav").classList.toggle("open"));
$("nav").onclick = () => $("nav").classList.remove("open");
$("form").onsubmit = async e => {
  e.preventDefault();
  if ($("website").value) return;
  const name = $("cname").value, email = $("cemail").value, message = $("cmsg").value, phone = $("cphone").value;
  if (db) {
    $("status").textContent = "Sending...";
    const { error } = await db.from("messages").insert({ name, email, phone, message });
    if (!error) { $("form").reset(); $("status").textContent = "Message sent. Thank you."; }
    else $("status").textContent = (/message_limit/.test(error.message) ? "Too many messages right now. Please email " : "Couldn't send. Please email ") + data.profile.email;
  } else {
    location.href = "mailto:" + data.profile.email + "?subject=" + encodeURIComponent("Portfolio message from " + name) + "&body=" + encodeURIComponent(message + "\n\n" + [email, phone].filter(Boolean).join(" · "));
    $("status").textContent = "If no email app opened, write to " + data.profile.email;
  }
};

render();
db = await window.getDb();
if (db) {
  const { data: row } = await db.from("site_content").select("data").eq("id", 1).maybeSingle();
  if (row && row.data && row.data.profile) { data = { ...row.data, profile: { ...data.profile, ...row.data.profile } }; render(); }
}
})();
