/* =====================================================================
   PRÉSENTATION « CS Cybersécurité » — 30 minutes avec le jeu Mission Cyber
   Chaque diapo : titre, min (durée prévue), notes (pour toi), live (données
   du jeu en direct), html(D, C) -> contenu. D = scores en direct, C = config.
   Tu peux modifier les textes ici (avec TextEdit), sans toucher au reste.
   ===================================================================== */
(function () {
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const EP = { soc: ["🎣", "Arnaque ou pas ?"], admin: ["🔑", "Crack-o-mètre"], crypto: ["🔐", "Message codé"], pentest: ["🕵️", "Trouve le flag"], csirt: ["🚨", "Alerte intrusion"], niveau: ["📊", "Test de niveau"] };
  const PR = { soc: ["🛡️", "Analyste SOC", "Surveille les alertes et repère les attaques"], admin: ["🌐", "Admin systèmes & réseaux", "Construit et protège les réseaux"], crypto: ["🔐", "Cryptographie", "Protège les données par le chiffrement"], pentest: ["🕵️", "Pentester", "Attaque (avec autorisation) pour trouver les failles"], csirt: ["🚨", "Réponse à incident", "Les « pompiers » de la cyber"] };
  const LECONS = {
    soc: "Un code reçu par SMS ne se donne JAMAIS. Message urgent + lien + argent = arnaque.",
    admin: "Un mot de passe long (une phrase de 4 mots) et différent pour chaque compte.",
    crypto: "Encoder (Base64) n'est pas chiffrer : tout le monde peut décoder du Base64.",
    pentest: "Ne jamais laisser de mot de passe dans le code. Et on ne teste que ce qu'on a le droit de tester.",
    csirt: "Rançongiciel : isoler, alerter, analyser, restaurer. Et ne jamais payer.",
    niveau: "Adresse IP, routeur, HTTPS, ping, masque /24 : les bases qu'on approfondit en formation.",
  };
  const barre = (lab, val, max, coul, suffixe) => `<div class="bar"><span class="bl">${lab}</span><div class="bt"><i style="width:${max ? Math.round(val / max * 100) : 0}%;background:${coul}"></i></div><b>${val == null ? "–" : val}${suffixe || ""}</b></div>`;
  const vide = D => !D || !D.joueurs;
  const adresse = D => { const u = (window.RESEAU && RESEAU.urlJeu()) || (D && D.url) || ""; return u.replace(/^https?:\/\//, "").replace(/\/$/, ""); };
  const urlComplete = D => (window.RESEAU && RESEAU.urlJeu()) || (D && D.url) || "";
  const attente = `<p class="mut center" style="margin-top:6em">⏳ Les résultats s'afficheront dès que les élèves auront terminé la mission.</p>`;

  window.DIAPOS = [
    {
      titre: "Accueil", min: 1,
      notes: `• Te présenter (nom, rôle au LPO de Dembeni).
• Accroche : « Aujourd'hui vous n'allez pas juste écouter une présentation : dans 2 minutes, le réseau de ce lycée va être attaqué… et c'est vous qui allez le sauver. »
• Veyon : écrans élèves VERROUILLÉS pour l'instant (attention sur toi).`,
      html: (D, C) => `<div class="centre"><div class="alerte">⚠️ ALERTE : LE RÉSEAU DU LYCÉE EST ATTAQUÉ</div>
        <h1 class="glitch">MISSION<br>CYBER 976</h1>
        <p class="grand">Découvrez le <b class="lagon">${esc(C.formation)}</b><br>${esc(C.lycee)}</p></div>`,
    },
    {
      titre: "Consignes de la mission", min: 2,
      notes: `• Veyon : sélectionner tous les postes → « Ouvrir un site web » → coller l'adresse (bouton « Copier » dans la vue présentateur).
• Veyon : DÉVERROUILLER les écrans.
• Élèves en plus des 15 postes : ils scannent le QR code avec leur téléphone (4G ou ton partage de connexion).
• Régler le nombre d'élèves présents dans la vue présentateur (case « Élèves présents »).
• Insister : un pseudo d'agent, PAS leur vrai nom (« c'est le réflexe n°1 en cyber »).
• Annoncer : « À la fin, chacun obtient un grade d'agent (de Recrue à Légendaire) et un certificat. Les 3 meilleurs monteront sur le podium du tableau d'honneur ! »
• Passer à la diapo suivante quand tout le monde a commencé.`,
      html: (D, C) => `<h2>🎯 Votre mission</h2>
        <div class="deux"><ol class="etapes">
          <li>Le site s'ouvre sur votre poste <span class="mut">(sinon tapez l'adresse)</span> · 📱 pas de poste ? <b>scannez le QR code</b></li>
          <li>Choisissez un <b>pseudo d'agent</b> : <u>pas votre vrai nom</u> 🕶️</li>
          <li><b>5 épreuves</b> + <b>1 épreuve bonus</b> pour évaluer votre niveau</li>
          <li>À la fin : votre <b>profil métier</b>, votre <b>niveau</b> et votre <b>certificat d'agent</b> 🎖️</li>
          <li>Restez sur la page de résultats ✋</li></ol>
          <div class="cadre center"><p class="mut" style="margin:0">Adresse du jeu</p><div class="url">${esc(adresse(D) || "…")}</div>
          <div class="qrbox" id="qrjeu"></div>
          <p class="grand" style="margin:.2em 0 0">⏱️ ${esc(C.dureeMission || 12)} minutes</p></div></div>`,
      apres: (el, D) => { const u = urlComplete(D); if (u && window.RESEAU) RESEAU.qr(el.querySelector("#qrjeu"), u); },
    },
    {
      titre: "Mission en cours (jeu)", min: 12, live: true, chrono: true,
      notes: `• Circuler dans la salle. L'épreuve 4 (Trouve le flag) bloque souvent : « Avez-vous regardé le code source ? »
• Suivre ici le nombre d'élèves qui ont terminé.
• À 2 min de la fin, l'annoncer à voix haute.
• Quand le chrono est fini OU que presque tout le monde a terminé → Veyon : VERROUILLER les écrans → diapo suivante.`,
      html: (D, C, reste) => {
        const fini = D ? D.joueurs : 0, postes = (D && D.postes) || 0;
        const mm = Math.max(0, Math.floor(reste / 60)), ss = Math.max(0, Math.floor(reste % 60));
        return `<h2>🛡️ Mission en cours…</h2><div class="deux">
          <div class="center"><div class="chrono ${reste <= 120 ? "rouge" : ""}">${mm}:${String(ss).padStart(2, "0")}</div>
            <p class="grand">✅ <b class="jaune">${fini}</b>${postes ? " / " + postes : ""} agent${fini > 1 ? "s ont" : " a"} terminé</p>
            ${postes ? `<div class="bt grosse"><i style="width:${Math.min(100, Math.round(fini / postes * 100))}%;background:var(--vert)"></i></div>` : ""}
            <p class="mut" style="margin-top:1em">Adresse : <b class="mono">${esc(adresse(D))}</b></p></div>
          <div><h3>🏆 Top 5 en direct</h3><ol class="top">${(D && D.top.length ? D.top.slice(0, 5).map(p => `<li><span>${esc(p.pseudo)}</span><b>${p.score}</b></li>`).join("") : `<li class="mut">En attente des premiers agents…</li>`)}</ol></div></div>`;
      },
    },
    {
      titre: "Podium", min: 1.5, live: true,
      notes: `• Applaudir le podium : c'est la récompense, leurs pseudos au tableau d'honneur devant toute la classe.
• Demander qui a obtenu le grade 💎 Légendaire ou 🥇 Élite (main levée).
• Demander au n°1 : « Qu'est-ce qui t'a aidé ? Qu'est-ce qui était le plus dur ? »`,
      html: D => {
        if (vide(D)) return `<h2>🏆 Le podium</h2>` + attente;
        const t = D.top, pl = (i, h, m) => t[i] ? `<div class="marche" style="height:${h}em"><div class="med">${m}</div><div class="ps">${esc(t[i].pseudo)}</div><div class="sc">${t[i].score} pts</div></div>` : `<div class="marche vide" style="height:${h}em"></div>`;
        return `<h2>🏆 Le podium</h2><div class="podium">${pl(1, 12, "🥈")}${pl(0, 15, "🥇")}${pl(2, 10, "🥉")}</div>
          <p class="center mut" style="margin:0">${D.joueurs} agents ont sauvé le réseau du lycée aujourd'hui</p>`;
      },
    },
    {
      titre: "Vous venez de faire 5 métiers", min: 2, live: true,
      notes: `• « Chaque épreuve, c'est un vrai métier de la cybersécurité. »
• Main levée : « Qui est sorti Pentester ? Analyste SOC ? … »
• Expliquer chaque métier en UNE phrase (la phrase affichée).
• Faire le lien : « Le CS Cybersécurité vous donne les bases de tous ces métiers. »`,
      html: D => {
        const tot = D ? Object.values(D.profils).reduce((a, b) => a + b, 0) : 0;
        return `<h2>💼 Vous venez de faire le travail de 5 métiers</h2><div class="metiers">${Object.keys(PR).map(k => `<div class="met"><div class="em">${PR[k][0]}</div><b>${PR[k][1]}</b><p>${PR[k][2]}</p><div class="nb">${D ? D.profils[k] : 0}<span> élève${D && D.profils[k] > 1 ? "s" : ""}</span></div><div class="bt"><i style="width:${tot ? Math.round((D.profils[k] || 0) / tot * 100) : 0}%;background:var(--violet)"></i></div></div>`).join("")}</div>`;
      },
    },
    {
      titre: "Débrief : ce qui vous a piégés", min: 2, live: true,
      notes: `• Lire les taux de réussite. S'attarder sur l'épreuve la MOINS réussie (encadré jaune) et expliquer la leçon.
• Question à la classe : « Qui a déjà reçu un faux SMS Colissimo ou CAF ? » → faire réagir.
• Message clé : la cyber, c'est d'abord des bons réflexes.`,
      html: D => {
        if (vide(D)) return `<h2>🔍 Débrief</h2>` + attente;
        const r = D.reussite, ks = Object.keys(EP).filter(k => r[k] != null);
        const pire = ks.slice().sort((a, b) => r[a] - r[b])[0];
        return `<h2>🔍 Débrief : taux de réussite de la classe</h2><div class="deux"><div>${ks.map(k => barre(EP[k][0] + " " + EP[k][1], r[k], 100, r[k] >= 70 ? "var(--vert)" : r[k] >= 40 ? "var(--jaune)" : "var(--rouge)", "%")).join("")}</div>
          <div class="cadre jaunebord"><p class="mut">⚠️ L'épreuve la plus difficile</p><h3>${EP[pire][0]} ${EP[pire][1]} : ${r[pire]}%</h3><p class="grand">${LECONS[pire]}</p></div></div>`;
      },
    },
    {
      titre: "Le niveau de la classe", min: 1, live: true,
      notes: `• Rassurer : « Quel que soit votre niveau, la formation reprend les bases réseau dès septembre (période Fondations). »
• Bac pro CIEL / STI2D SIN / spé NSI : « vous avez déjà des bases, on les valorise ».
• Les questions du test (IP, routeur, HTTPS, ping, /24) sont exactement ce qu'on travaille au 1er trimestre.`,
      html: D => {
        if (vide(D)) return `<h2>📊 Le niveau de la classe</h2>` + attente;
        const n = D.niveaux, t = n.decouverte + n.initie + n.confirme || 1;
        return `<h2>📊 Le niveau de la classe</h2><div class="deux">
          <div>${barre("🌱 Découverte (0-1/5)", n.decouverte, t, "var(--lagon)")}${barre("⚡ Initié·e (2-3/5)", n.initie, t, "var(--jaune)")}${barre("🚀 Confirmé·e (4-5/5)", n.confirme, t, "var(--vert)")}</div>
          <div class="cadre center"><p class="mut">Moyenne de la classe</p><div class="chrono">${D.niveauMoyen}<span style="font-size:.4em">/5</span></div><p class="grand">Tous les niveaux sont les bienvenus :<br><b class="lagon">on part des bases !</b></p></div></div>`;
      },
    },
    {
      titre: "Pourquoi la cybersécurité ?", min: 1,
      notes: `• Citer UNE actualité récente que tu as choisie avant la séance (rançongiciel dans un hôpital, une mairie, une entreprise…).
• « Les objets connectés sont partout : chaque appareil connecté est une porte d'entrée possible. »
• « Les entreprises et les administrations ont besoin de techniciens formés, y compris à Mayotte. »`,
      html: () => `<h2>🌍 Pourquoi la cybersécurité ?</h2><div class="cartes">
        <div class="carte"><div class="em">🏥</div><b>Tout le monde est visé</b><p>Hôpitaux, mairies, entreprises, lycées… les cyberattaques touchent tous les secteurs.</p></div>
        <div class="carte"><div class="em">📡</div><b>Tout est connecté</b><p>Téléphones, caméras, machines industrielles, véhicules : chaque objet connecté doit être protégé.</p></div>
        <div class="carte"><div class="em">🇫🇷</div><b>Un enjeu national</b><p>Protéger les données et les infrastructures, c'est un enjeu de souveraineté.</p></div>
        <div class="carte"><div class="em">👷</div><b>Des métiers qui recrutent</b><p>Les entreprises cherchent des techniciennes et techniciens formés.</p></div></div>`,
    },
    {
      titre: "La formation CS Cybersécurité", min: 1.5,
      notes: `• Certificat de spécialisation : diplôme de NIVEAU 4, en 1 an après le bac.
• Forte alternance école / entreprise : 16 semaines de stage en entreprise (PFMP), en 3 périodes. Le reste de la formation se passe en salle D207.
• Deux blocs : Réseaux (installer, exploiter, maintenir, coder) et Cybersécurité (analyser, auditer, gérer les incidents, communiquer en français et en anglais).`,
      html: C => "",
    },
    {
      titre: "L'année 2026-2027", min: 1.5,
      notes: `• Dérouler l'année avec les VRAIES dates : 4 périodes de cours en salle D207, 3 stages en entreprise (16 semaines au total).
• Insister sur le concret : TP sur de vrais équipements, Wireshark, Packet Tracer, câblage Cisco, scripts Bash/PowerShell, supervision.
• Les stages commencent dès novembre : ils découvrent le métier très vite, puis reviennent en cours avec de l'expérience.
• Fin d'année : cybersécurité (attaques, audit, incidents) et examens E1/E2.`,
      html: () => `<h2>🗓️ Ton année 2026-2027</h2><div class="frise f7">
        <div class="per"><span class="mois">1 sept. → 7 nov.</span><b>🧱 Les bases</b><p>Monde de la cyber, réseaux, sécurisation, communication pro</p><span class="outils">Salle D207</span></div>
        <div class="per stage"><span class="mois">9 nov. → 12 déc.</span><b>🏢 Stage 1</b><p>5 semaines en entreprise</p><span class="outils">PFMP 1</span></div>
        <div class="per"><span class="mois">11 → 16 janv.</span><b>🛠️ Infra</b><p>Installer une infrastructure réseau</p><span class="outils">Salle D207</span></div>
        <div class="per stage"><span class="mois">18 janv. → 20 fév.</span><b>🏢 Stage 2</b><p>5 semaines en entreprise</p><span class="outils">PFMP 2</span></div>
        <div class="per"><span class="mois">8 → 20 mars</span><b>💻 Scripts</b><p>Automatiser avec Bash et PowerShell</p><span class="outils">Salle D207</span></div>
        <div class="per stage"><span class="mois">22 mars → 1er mai</span><b>🏢 Stage 3</b><p>6 semaines en entreprise</p><span class="outils">PFMP 3</span></div>
        <div class="per"><span class="mois">17 mai → 3 juil.</span><b>🛡️ Cyber & examens</b><p>Supervision, attaques, audit, incidents, examens E1/E2</p><span class="outils">Salle D207</span></div></div>
        <p class="center grand" style="margin-top:.6em">🏫 Cours en <b class="lagon">salle D207</b> · 🏢 <b class="jaune">16 semaines</b> de stage en entreprise</p>`,
    },
    {
      titre: "Et après ?", min: 1.5,
      notes: `• Deux possibilités après le CS : travailler tout de suite OU poursuivre ses études.
• Emplois accessibles dès la sortie (référentiel) : intégrateur de solutions de sécurité, opérateur en cybersécurité, technicien de maintenance informatique, installateur de réseaux.
• Poursuites : BTS CIEL, BTS SIO (SISR / SLAM), BUT R&T parcours Cybersécurité, BUT Informatique.`,
      html: () => `<h2>🚀 Et après le CS ?</h2><div class="deux">
        <div class="cadre"><h3>💼 Travailler tout de suite</h3><ul class="liste"><li>Intégrateur·rice de solutions de sécurité</li><li>Opérateur·rice en cybersécurité</li><li>Technicien·ne de maintenance informatique</li><li>Installateur·rice de réseaux informatiques</li></ul><p class="mut">Puis, avec l'expérience : analyste en cybersécurité, évaluateur·rice de la sécurité…</p></div>
        <div class="cadre"><h3>📚 Poursuivre ses études</h3><ul class="liste"><li><b>BTS CIEL</b> option A (Informatique et réseaux) ou B (Électronique et réseaux)</li><li><b>BTS SIO</b> option SISR ou SLAM</li><li><b>BUT R&T</b> parcours Cybersécurité</li><li><b>BUT Informatique</b> (applications sécurisées)</li></ul></div></div>`,
    },
    {
      titre: "Qui peut candidater ?", min: 1,
      notes: `• Condition : avoir obtenu le bac.
• Bacs les plus adaptés : bac pro CIEL (la voie la plus directe), MELEC, STI2D option SIN (ou EE / ITEC), bac général spé NSI ou SI.
• Le profil compte autant que le bac : curiosité, rigueur, envie de comprendre comment ça marche.
• Préciser les modalités de candidature de cette année (à vérifier avant la séance).`,
      html: C => `<h2>✅ Qui peut candidater ?</h2><div class="deux">
        <div><p class="grand">Condition : <b class="lagon">${esc(C.admission)}</b></p><div class="chips">
          <span class="chip top">Bac pro CIEL <small>la voie la plus directe</small></span><span class="chip">Bac pro MELEC</span><span class="chip">Bac STI2D option SIN <small>(ou EE / ITEC)</small></span><span class="chip">Bac général spé NSI</span><span class="chip">Bac général spé SI</span></div>
          <h3 style="margin-top:1.2em">🧠 Le bon profil</h3><p class="grand">Curieux · rigoureux · envie de comprendre comment ça marche · goût pour les énigmes</p></div>
        <div class="cadre center"><div class="em" style="font-size:3em">📝</div><h3>Comment candidater ?</h3><p class="grand">${esc(C.candidature)}</p></div></div>`,
    },
    {
      titre: "Questions & réflexes", min: 2, live: true,
      notes: `• Rappeler les 3 réflexes cyber.
• Ouvrir les questions.
• Féliciter une dernière fois le podium et rappeler de garder la capture de leur certificat.
• Fin : remercier, distribuer les flyers.`,
      html: (D, C) => `<div class="deux"><div><h2>🧠 3 réflexes à retenir</h2><ol class="etapes">
          <li>Un code reçu par SMS ne se donne <b>jamais</b>, à personne.</li>
          <li>Un mot de passe <b>long</b> et <b>différent</b> pour chaque compte.</li>
          <li>Message urgent + lien + argent = <b>arnaque</b>.</li></ol></div>
        <div class="center" style="align-self:center"><div style="font-size:5em">❓</div><h1 style="font-size:3.2em">Des questions ?</h1>
          <p class="grand lagon">${esc(C.formation)} · ${esc(C.lycee)}</p>${D && D.joueurs ? `<p class="mut">Merci aux ${D.joueurs} agents qui ont sauvé le réseau ! 🛡️</p>` : ""}</div></div>`,
    },
  ];

  /* diapo « La formation » (définie à part pour lire la config) */
  window.DIAPOS[8].html = (D, C) => `<h2>🛡️ Le ${esc(C.formation)}</h2><div class="deux">
    <div><div class="chips" style="margin-bottom:1em"><span class="chip top">🎓 Diplôme de niveau 4</span><span class="chip top">⏱️ ${esc(C.duree)}</span><span class="chip top">📍 ${esc(C.lycee)}</span><span class="chip top">🏢 16 semaines en entreprise</span><span class="chip top">🏫 Cours en salle D207</span></div>
      <p class="grand">Former des <b>techniciennes et techniciens</b> capables d'<b>installer, exploiter et sécuriser</b> les réseaux informatiques, de participer aux <b>audits</b> et de <b>gérer les incidents</b>.</p></div>
    <div><div class="cadre bloc"><b>Bloc 1 · 🌐 Réseaux informatiques</b><p>Installer · exploiter · maintenir un réseau · coder</p></div>
      <div class="cadre bloc"><b>Bloc 2 · 🛡️ Cybersécurité</b><p>Analyser · auditer · gérer les incidents · communiquer en français et en anglais</p></div></div></div>`;
})();
