/* =====================================================================
   RÉSEAU — couche commune aux pages du jeu.
   - Mode LOCAL  : le Mac fait serveur (serveur.py), API /api/...
   - Mode EN LIGNE : site hébergé sur GitHub Pages ; les scores transitent
     par ntfy.sh (service gratuit, sans compte) ; la présentation et la vue
     présentateur se synchronisent dans le même navigateur.
   Le mode en ligne est activé par en-ligne.js (window.EN_LIGNE = {sujet}).
   ===================================================================== */
(function () {
  "use strict";
  const EL = window.EN_LIGNE && window.EN_LIGNE.sujet ? window.EN_LIGNE : null;
  const NTFY = "https://ntfy.sh/";
  const PROFILS = ["soc", "admin", "crypto", "pentest", "csirt"], EPREUVES = PROFILS.concat("niveau");

  /* ---------- filtre des pseudos (mêmes règles que serveur.py) ---------- */
  const PARTOUT = ["putain", "salope", "salaud", "connard", "connasse", "encule", "batard", "merde", "niquer", "niktamer", "tapette", "couille", "chatte", "porn", "hitler", "nazi", "negre", "bougnoul", "fuck", "bitch"];
  const MOT = ["pute", "con", "conne", "nique", "ntm", "fdp", "pd", "bite", "zizi", "cul", "sexe", "pede", "gouine", "shit", "kuma", "matako", "malaya"];
  const norm = s => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e").replace(/4/g, "a").replace(/@/g, "a").replace(/\$/g, "s");
  function nettoyerPseudo(p) {
    p = String(p || "").replace(/[^\p{L}\p{N}_\-. ]/gu, "").trim().slice(0, 14);
    if (!p) return null;
    const n = norm(p), compact = n.replace(/[\s_\-.]/g, "");
    const mots = new Set(n.split(/[\s_\-.]+|(?<=[a-z])(?=\d)|(?<=\d)(?=[a-z])/));
    if (PARTOUT.some(m => compact.includes(m)) || MOT.some(m => mots.has(m))) return null;
    return p;
  }

  /* ---------- calcul du classement (même logique que serveur.py) ---------- */
  function calculer(parties, masques) {
    const meilleurs = {};
    for (const p of parties) {
      if (masques.has(p.pseudo)) continue;
      const k = p.pseudo.toLowerCase();
      if (!meilleurs[k] || p.score > meilleurs[k].score) meilleurs[k] = p;
    }
    const liste = Object.values(meilleurs);
    const tri = liste.slice().sort((a, b) => b.score - a.score || a.duree - b.duree);
    const profils = {}; PROFILS.forEach(k => profils[k] = 0);
    liste.forEach(p => profils[p.profil] = (profils[p.profil] || 0) + 1);
    const avecRes = liste.filter(p => p.res);
    const reussite = {};
    EPREUVES.forEach(k => reussite[k] = avecRes.length ? Math.round(100 * avecRes.reduce((s, p) => s + (+p.res[k] || 0), 0) / avecRes.length) : null);
    const niveaux = { decouverte: 0, initie: 0, confirme: 0 };
    liste.forEach(p => { const n = p.niveau || 0; niveaux[n >= 4 ? "confirme" : n >= 2 ? "initie" : "decouverte"]++; });
    return {
      top: tri.slice(0, 10), tousLesMeilleurs: tri.map(p => ({ pseudo: p.pseudo })), joueurs: liste.length, parties: parties.length,
      profils, reussite, niveaux, niveauMoyen: liste.length ? Math.round(10 * liste.reduce((s, p) => s + (p.niveau || 0), 0) / liste.length) / 10 : null,
      recents: parties.filter(p => !masques.has(p.pseudo)).slice(-6).reverse(), ips: [], wifi: null,
    };
  }

  /* ---------- nombre d'élèves présents (réglé dans la vue présentateur) ---------- */
  const canal = "BroadcastChannel" in window ? new BroadcastChannel("mission-cyber-976") : null;
  const lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  let postes = +(lire("mc-postes") || 0);
  const ecouteursPostes = [];
  function setPostes(n) { postes = Math.max(0, +n || 0); ecrire("mc-postes", postes); if (canal) canal.postMessage({ postes }); ecouteursPostes.forEach(f => f()); }

  /* ---------- abonnement aux scores ---------- */
  let dernier = null; const abonnes = [];
  function diffuser(D) {
    dernier = D;
    D.postes = postes || D.postesConfig || 0;
    abonnes.forEach(cb => { try { cb(D); } catch (e) { console.error(e); } });
  }
  ecouteursPostes.push(() => dernier && diffuser(dernier));

  // --- en ligne : ntfy.sh (SSE = une seule connexion, historique 12 h + direct)
  let parties = [], masques = new Set(); const vus = new Set(); let es = null, tempo = null, enLigneOk = null;
  function traiter(m) {
    if (!m || vus.has(m._id)) return; vus.add(m._id);
    if (m.t === "reset") { parties = []; masques = new Set(); }
    else if (m.t === "masquer") masques.add(m.pseudo);
    else if (m.t === "score" && m.pseudo) parties.push(m);
  }
  function demarrerSSE() {
    if (es) return;
    es = new EventSource(NTFY + encodeURIComponent(EL.sujet) + "/sse?since=12h");
    es.onopen = () => { enLigneOk = true; };
    es.onerror = () => { enLigneOk = false; diffuser(Object.assign(calculer(parties, masques), { url: urlJeu(), horsLigne: true })); };
    es.onmessage = ev => {
      try { const env = JSON.parse(ev.data); if (env.event && env.event !== "message") return; const m = JSON.parse(env.message); m._id = env.id; traiter(m); } catch (e) { return; }
      clearTimeout(tempo); tempo = setTimeout(() => diffuser(Object.assign(calculer(parties, masques), { url: urlJeu() })), 250);
    };
    diffuser(Object.assign(calculer(parties, masques), { url: urlJeu() }));
  }
  async function publier(obj) {
    const r = await fetch(NTFY + encodeURIComponent(EL.sujet), { method: "POST", body: JSON.stringify(obj) });
    if (!r.ok) throw new Error("ntfy " + r.status);
    return true;
  }

  // --- local : serveur.py
  let poll = null;
  function demarrerPoll() {
    if (poll) return;
    const f = () => fetch("api/scores", { cache: "no-store" }).then(r => r.json()).then(D => { D.postesConfig = D.postes; diffuser(D); }).catch(() => dernier && diffuser(Object.assign(dernier, { horsLigne: true })));
    f(); poll = setInterval(f, 3000);
  }

  function urlJeu() { return new URL("index.html", location.href).href.replace(/index\.html$/, ""); }

  /* ---------- diapos : synchronisation présentation <-> présentateur ---------- */
  const ecouteursDiapo = [];
  let diapoLocalPause = 0;
  if (canal) canal.onmessage = e => {
    const d = e.data || {};
    if (typeof d.n === "number") ecouteursDiapo.forEach(cb => cb(d.n, (Date.now() - d.t) / 1000));
    if (typeof d.postes === "number") { postes = d.postes; ecouteursPostes.forEach(f => f()); }
  };
  addEventListener("storage", e => { if (e.key === "mc-diapo" && e.newValue) { try { const d = JSON.parse(e.newValue); ecouteursDiapo.forEach(cb => cb(d.n, (Date.now() - d.t) / 1000)); } catch (x) { } } });

  window.RESEAU = {
    enLigne: !!EL,
    nettoyerPseudo,
    urlJeu: () => (EL ? urlJeu() : (dernier && dernier.url) || ""),
    etat: () => (EL ? enLigneOk : dernier ? !dernier.horsLigne : null),

    envoyerScore(obj) {
      if (!EL) return fetch("api/score", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(obj) }).then(r => r.json());
      const p = nettoyerPseudo(obj.pseudo);
      if (!p) return Promise.resolve({ ok: false, pseudoRefuse: true });
      const h = new Date();
      return publier(Object.assign({}, obj, { t: "score", pseudo: p, heure: h.toTimeString().slice(0, 8) })).then(() => ({ ok: true, enLigne: true }));
    },
    abonner(cb) { abonnes.push(cb); if (dernier) cb(dernier); EL ? demarrerSSE() : demarrerPoll(); },
    reset() {
      if (!EL) return fetch("api/reset", { method: "POST" }).then(r => r.json());
      return publier({ t: "reset" }).then(() => ({ ok: true }));
    },
    masquer(pseudo) {
      if (!EL) return fetch("api/hide", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pseudo }) });
      return publier({ t: "masquer", pseudo });
    },
    setPostes, getPostes: () => postes,

    envoyerDiapo(n) {
      diapoLocalPause = Date.now() + 1500;
      const d = { n, t: Date.now() };
      if (canal) canal.postMessage(d);
      ecrire("mc-diapo", JSON.stringify(d));
      if (!EL) fetch("api/diapo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ n }) }).catch(() => { });
    },
    ecouterDiapo(cb) {
      ecouteursDiapo.push(cb);
      try { const d = JSON.parse(lire("mc-diapo") || "null"); if (d) cb(d.n, (Date.now() - d.t) / 1000); } catch (e) { }
      if (!EL) setInterval(() => {
        if (Date.now() < diapoLocalPause) return;
        fetch("api/diapo", { cache: "no-store" }).then(r => r.json()).then(r => { if (r.maj) cb(r.n, r.depuis || 0); }).catch(() => { });
      }, 700);
    },

    /* QR code : en ligne -> généré dans le navigateur ; local -> image du serveur */
    qr(el, texte) {
      if (!el) return;
      if (!EL) { el.innerHTML = `<img src="qr-jeu.png" alt="" style="width:100%;height:100%;image-rendering:pixelated;background:#fff;padding:6%">`; return; }
      const dessiner = () => { el.innerHTML = ""; new window.QRCode(el, { text: texte, width: 512, height: 512, correctLevel: window.QRCode.CorrectLevel.M }); el.querySelectorAll("img,canvas").forEach(i => Object.assign(i.style, { width: "100%", height: "100%" })); el.style.overflow = "hidden"; };
      if (window.QRCode) return dessiner();
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
      s.onload = dessiner; s.onerror = () => { el.innerHTML = ""; };
      document.head.appendChild(s);
    },
  };
})();
