// =====================================================================
//   HANDY – Samsung / One UI, Dunkelmodus (alles HTML, keine Bilder nötig)
// =====================================================================
const KONTAKTE = {
  Jonas: { farbe: '#e8833a', name: 'Jonas' },
  Lena: { farbe: '#e0558e', name: 'Lena 🌻' },
  Tim: { farbe: '#22a39a', name: 'Tim' },
  Mia: { farbe: '#9b6ad8', name: 'Mia' },
  Lynn: { farbe: '#3d4a66', name: 'Lynn', info: 'Seminar Gesprächsführung' },
  Ben: { farbe: '#4f8ad6', name: 'Ben' },
  Mama: { farbe: '#c0a062', name: 'Mama' },
  Paul: { farbe: '#7cb342', name: 'Paul', info: 'Lerngruppe Schuldrecht' },
  'paul.b': { farbe: '#7cb342', name: 'Paul', insta: true },   // PROBE neid: derselbe Paul, aber als Direktnachricht in Instagram
};
// PROBE lynnhandy, lenahandy, miahandy: wie die Leute auf den anderen Handys heißen (die Hauptfigur hat im Spiel keinen Namen)
const BESITZER = {
  Er: { klasse: 'von-ihm', namen: {} },   // PROBE freitag: sein eigenes Handy, eine Woche später (leere Chats)
  Lynn: { klasse: 'von-lynn', namen: { Stift: { farbe: '#5d7fa8', name: 'Stift 🖊️', info: 'Seminar Gesprächsführung' }, Lena: { name: 'Lena 🎂' } } },
  Lena: { klasse: 'von-lena', namen: { Jurist: { farbe: '#5d7fa8', name: 'Jurist 📚', info: 'wohnt mit Sophie' } } },
  Jonas: { klasse: 'von-jonas', namen: { Anwalt: { farbe: '#5d7fa8', name: 'Anwalt ⚖️', info: 'seit der Fünften' }, Lena: { name: 'Lena 🎂' } } },
  Mia: { klasse: 'von-mia', namen: { Jurist: { farbe: '#5d7fa8', name: 'Jura-Typ' }, Jule: { farbe: '#d2734b', name: 'Jule' }, Hannah: { farbe: '#4aa08c', name: 'Hannah' }, Lena: { name: 'Lena 🎂' } } },
};
const GRUPPENFARBE = { Mara: '#f48fb1', Paul: '#9ccc65', Sophie: '#4dd0e1', Max: '#ff8a65', Leo: '#ba68c8', Jonas: '#f5a623', Lena: '#ff6b9a', Tim: '#35c9b0', Mia: '#b48cff', Ben: '#6fb3ff', Lynn: '#ffd166' };

// V8.8 (C15): Instagram wie die echte App (Dunkelmodus): Kopf mit Logo, Story-Ringe, Posts, Aktionszeile, untere Leiste
const IG = {"herz": "<svg viewBox=\"0 0 24 24\" class=\"igi\"><path d=\"M12 20.3s-7.6-4.6-9.1-9.3C1.8 7.6 4 4.6 7.2 4.6c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.2 0 5.4 3 4.3 6.4-1.5 4.7-9.1 9.3-9.1 9.3z\"/></svg>", "sprech": "<svg viewBox=\"0 0 24 24\" class=\"igi\"><path d=\"M20.6 16.9A9.2 9.2 0 1 0 17 20.4L21.5 21.5z\"/></svg>", "senden": "<svg viewBox=\"0 0 24 24\" class=\"igi\"><path d=\"M21.6 2.6 10.3 13.9M21.6 2.6 14.4 21.4l-4.1-7.5-7.6-4.1z\"/></svg>", "merken": "<svg viewBox=\"0 0 24 24\" class=\"igi\"><path d=\"M19 21.5 12 15.3l-7 6.2V3.2h14z\"/></svg>", "home": "<svg viewBox=\"0 0 24 24\" class=\"igi voll\"><path d=\"M3.5 10.6 12 3.2l8.5 7.4V21h-6v-6.2h-5V21h-6z\"/></svg>", "reels": "<svg viewBox=\"0 0 24 24\" class=\"igi\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><path d=\"M3 8.5h18M8.5 3l3 5.5M14 3l3 5.5\"/><path d=\"M10 12.3v5.2l4.6-2.6z\" class=\"f\"/></svg>", "suche": "<svg viewBox=\"0 0 24 24\" class=\"igi\"><circle cx=\"10.5\" cy=\"10.5\" r=\"7\"/><path d=\"M15.6 15.6 21 21\"/></svg>", "plus": "<svg viewBox=\"0 0 24 24\" class=\"igi\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><path d=\"M12 7.5v9M7.5 12h9\"/></svg>", "punkte": "<svg viewBox=\"0 0 24 24\" class=\"igi voll klein\"><circle cx=\"5\" cy=\"12\" r=\"1.7\"/><circle cx=\"12\" cy=\"12\" r=\"1.7\"/><circle cx=\"19\" cy=\"12\" r=\"1.7\"/></svg>"};
const IG_KOPF = `<div class="ig-kopf"><span class="ig-logo">Instagram</span><span class="ig-kic">${IG.plus}${IG.herz}<span class="ig-dm">${IG.senden}<i>2</i></span></span></div>`;
const IG_NAV = `<div class="ig-nav">${IG.home}${IG.reels}${IG.senden}${IG.suche}<span class="ig-ich"></span></div>`;
// Feed nach Uhrzeit: nur, was es zu dem Zeitpunkt schon gibt (Minuten ab Freitag 0:00), neueste oben
const IG_FEED = [['tim_k97', 'HAUS_WEIT', 1080, 'gleich geht’s los 🏠'], ['lena.xo', 'TREPPE_HELL', 1150, 'treppenhaus ist bereit 😂'], ['x.mia.x', 'HAUS', 1250, 'lenas haus, wir kommen 🪩'], ['tim_k97', 'N32c', 1305, 'vorglühen 🍻'], ['jonas.k', 'B12A', 1305, 'BIRTHDAY GIRL 🎂'], ['lena.xo', 'N13', 1320, 'meine lieblingsmenschen ❤️'], ['x.mia.x', 'N35M1', 1325, 'party nr. 3 🪩'],
  ['nightcrew', 'N32a', 1350, 'friday mood'], ['x.mia.x', 'N32d', 1367, 'HAPPY BDAY LENAAA'], ['lena.xo', 'TORTE', 1372, 'die torte 😭🎂'], ['tim_k97', 'FEUER', 1420, 'ich sag nix 🧯'],
  ['x.mia.x', 'TIM_FEIER_4', 1470, 'nummer 4 🫶'], ['lena.xo', 'A1', 1480, 'noch nicht müde'], ['tim_k97', 'TIM_FEIER_1', 1500, 'afterparty 🔥']];
// Philip 29.11.: fremde Insta-Beiträge zwischen den Party-Bildern (zum Durchscrollen, damit nicht immer dieselben Bilder kommen)
// [Name, Farbe, gesponsert, Bild-HTML, Text, Likes, Seitenverhältnis (sonst 4/5)]
// Philip 29.11. nachts: seine Bilder dazu (Fisch als Video), Fußball/Katze/FOMO-Wort raus; je 2 von seinen, 1 eigener
const IG_ZUFALL = [
  ['curiosidades_fantasticas', '#e0702a', 0, `<video src="vid/IG_FISCH.mp4" poster="img/IG_FISCH.webp" muted autoplay loop playsinline></video>`, 'er schaut direkt in deine seele 🐟👁️', 48213, '4/5'],
  ['zirbelnews', '#c4361d', 0, `<img src="img/IG_ZIRBEL.webp" alt="">`, 'Gregoritsch, der Trashtalk-König 😭 #bundesliga', 21877],
  ['ki.alltag', '#4b6cff', 1, `<div class="zp zp-ki"><div class="zp-ki-t">Ich hab die KI gefragt …</div><div class="zp-bl ich">soll ich heute lernen oder auf die party?</div><div class="zp-bl ki">Klingt, als wüsstest du die Antwort schon. 🙂</div><div class="zp-bl ich">das ist keine antwort</div><div class="zp-bl ki zp-tippt"><i></i><i></i><i></i></div></div>`, 'KI als Lebensberatung? 🤖 Teil 3 morgen', 4182],
  ['bild811', '#5b5b66', 0, `<img src="img/IG_POVELTERN.webp" alt="">`, 'jedes. mal. 😭 #pov #eltern', 133402],
  ['jura.memes', '#8a5a2b', 0, `<div class="zp zp-jura"><div class="zp-jura-a">Prof: „Das ist nicht examensrelevant.“</div><div class="zp-jura-b">Das Examen:</div><div class="zp-jura-e">👁️👄👁️</div><div class="zp-jura-p">§</div></div>`, '§ 119 sagt hallo 🙃 #jura #examen', 2207],
  ['hazymeme', '#8b6cff', 0, `<img src="img/IG_BANANE.webp" alt="">`, 'er war so motiviert 💀', 254310],
  ['nordwind.store', '#c9b9a3', 1, `<img src="img/IG_JACKE.webp" alt="">`, 'Bis zu 45 % auf Winterjacken ❄️ Nur noch dieses Wochenende.', 1094],
  ['news.kompakt', '#d4282f', 0, `<div class="zp zp-news"><div class="zp-news-c">STUDIE</div><div class="zp-news-t">Junge Erwachsene entsperren ihr Handy über 80-mal am Tag</div><div class="zp-news-q">Im Schnitt alle 12 Minuten. Am häufigsten: ohne Grund.</div><div class="zp-news-l">news.kompakt</div></div>`, 'Wie oft schaust du drauf? 📱 Schreib’s in die Kommentare', 6034],
  ['herrenmode.fails', '#2f8f3a', 0, `<img src="img/IG_ANZUG.webp" alt="">`, 'outfit für die nächste hochzeit: gefunden 💚', 7731],
  ['beste.tweets', '#1d9bf0', 0, `<img src="img/IG_PIERS.webp" alt="">`, 'platz 40 ist trotzdem platz 40 😭', 39120],
  ['mealprep.max', '#3aa17e', 0, `<div class="zp zp-essen"><div class="zp-essen-t">5-Minuten-Bowl</div><div class="zp-essen-e">🥑 🍳 🍚 🌶️</div><div class="zp-essen-l"><span>Reis von gestern</span><span>2 Eier</span><span>½ Avocado</span><span>Chili-Crunch</span></div><div class="zp-essen-p">32 g Protein</div></div>`, 'faulste bowl der welt, schmeckt trotzdem 🔥', 1288],
  ['zdfinfo', '#fa7d19', 0, `<img src="img/IG_CRUSH.webp" alt="">`, 'Woran du erkennst, ob dein Crush auf dich steht 💛 Die Wissenschaft hat Antworten.', 5208],
  ['promi.radar', '#d6336c', 0, `<img src="img/IG_RAAB.webp" alt="">`, 'Raab macht einfach, was er will 🐴', 26554],
  ['reisefieber.de', '#ff7a45', 1, `<div class="zp zp-reise"><div class="zp-reise-s"></div><div class="zp-reise-o">LISSABON</div><div class="zp-reise-p">ab 39 €</div><div class="zp-reise-d">✈️ Fr – So · nur dieses Wochenende</div></div>`, 'wer kommt mit? 🇵🇹 #wochenendtrip', 742],
  ['wallstreetoasis', '#0b2a4a', 0, `<img src="img/IG_FRISUR.webp" alt="">`, 'where do you land? 💇‍♂️', 61930],
  ['echte.hausmannskost', '#9a6a3a', 0, `<img src="img/IG_LEBERKAESE.webp" alt="">`, 'Schneckenleberkäse 🐌 sowas Feines! Echte Hausmannskost.', 3317, '4/3'],
  ['memes.ohne.kontext', '#111', 0, `<div class="zp zp-pov"><div class="zp-pov-t">POV: du sagst „nur noch eine Folge“</div><div class="zp-pov-u">03:12</div><div class="zp-pov-e">🫠</div></div>`, 'jeden. einzelnen. abend.', 28155],
  ['lea.trainiert', '#c2489a', 0, `<div class="zp zp-fit"><div class="zp-fit-d">DAY 47 / 75</div><div class="zp-fit-e">💪</div><div class="zp-fit-l"><span>✅ kein Zucker</span><span>✅ 10.000 Schritte</span><span>❌ kein Handy vorm Schlafen</span></div></div>`, 'einer von drei ist doch gut oder 😅', 977],
];
const Handy = (() => {
  const el = document.getElementById('handy');
  const $ = s => el.querySelector(s);
  const $$ = s => el.querySelectorAll(s);
  // V8.5: Inhalt der Bereicherungsrecht-Zusammenfassung (nur Stichworte, wird schnell durchgescrollt)
  const PDF_INHALT = [
    ['§ 812 I 1 Alt. 1 BGB – Leistungskondiktion', ['I. Etwas erlangt', 'II. Durch Leistung', 'III. Ohne Rechtsgrund', 'IV. Kein Ausschluss (§§ 814, 817 S. 2)']],
    ['§ 812 I 1 Alt. 2 BGB – Nichtleistungskondiktion', ['Eingriffskondiktion', 'Vorrang der Leistungsbeziehung', 'Subsidiarität']],
    ['§ 816 BGB – Verfügung eines Nichtberechtigten', ['§ 816 I 1: entgeltlich', '§ 816 I 2: unentgeltlich', '§ 816 II: Leistung an Nichtberechtigten']],
    ['§ 818 III BGB – Entreicherung', ['Wegfall der Bereicherung', 'Verschärfte Haftung, §§ 818 IV, 819']],
    ['Saldotheorie / Zweikondiktionenlehre', ['Gegenseitige Verträge', 'Ausnahmen: Minderjährige, arglistige Täuschung']],
    ['Mehrpersonenverhältnisse', ['Anweisungsfälle', 'Doppelmangel', 'Durchgriffskondiktion', 'Empfängerhorizont']],
    ['§ 817 S. 2 BGB – Kondiktionssperre', ['Gesetzes-/Sittenverstoß', 'Analoge Anwendung auf § 812']],
    ['§ 822 BGB – Unentgeltliche Weitergabe', ['Herausgabe durch Dritten', 'Voraussetzung: Entreicherung des Erstempfängers']],
  ];
  const chats = {}; // name -> [{von,text,zeit,typ,haken,bild}]
  const storyArchiv = {};
  const storyListe = {}, storyGesehen = new Set();   // Philip 29.11.: alle Storys pro Person (zum Durchklicken), gesehene Ringe werden grau   // Patrick 27.11.: zuletzt gezeigte Story pro Person (Antippen der Insta-Meldung beim Nachschauen)
  const meta = {};  // name -> {vorschau, zeit, ungelesen, n}
  let sonst = [];   // V8.9: ungelesene Meldungen anderer Apps (Instagram, Wohlbefinden …) für Zahl am Handy-Knopf
  let zaehler = 0, warteAuf = null;
  // Tage: 0 = Freitag (Spielbeginn). Datumstrenner und Zeiten in der Liste hängen vom heutigen Spieltag ab.
  const WTAG = { '-3': 'Dienstag', '-2': 'Mittwoch', '-1': 'Donnerstag', 0: 'Freitag', 1: 'Samstag', 2: 'Sonntag', 3: 'Montag' };
  const TAG_AUS_TEXT = { Gestern: -1, Mittwoch: -2, Dienstag: -3, Donnerstag: -1, Heute: 0 };
  function heute() { try { return Math.floor(Spiel.V.uhr / 1440); } catch (e) { return 0; } }
  function tagLabel(i) { const d = heute() - i; return d <= 0 ? 'Heute' : d === 1 ? 'Gestern' : (WTAG[i] || ''); }
  function merke(n, vorschau, zeit, ungelesen, tagIdx) { const m = meta[n] || (meta[n] = { ungelesen: 0 }); m.vorschau = vorschau; m.zeit = zeit; m.tagIdx = tagIdx == null ? heute() : tagIdx; m.tagText = null; m.n = ++zaehler; if (ungelesen) m.ungelesen += ungelesen; }
  // V8.9 (Patrick 24.11.): echte App-Zeichen, damit jede Meldung echt aussieht (Formen: Simple Icons, CC0; Outlook/Google Fotos nachgezeichnet)
  const APPICON = { Kalender: ['#fff', '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3.5" fill="#fff" stroke="#4285f4" stroke-width="2"/><path d="M3 8.500h18" stroke="#4285f4" stroke-width="2.500"/><path d="M8 13h3M13.500 13h3M8 17h3" stroke="#5f6b7a" stroke-width="2"/></svg>', 'svgi gross'], Nebelreich: Serie.ICON, WhatsApp: ['#25d366', '<svg viewBox="0 0 24 24" fill="#fff"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>', 'svgi'], Instagram: ['radial-gradient(circle farthest-corner at 28% 100%,#fcdf8f 0%,#fbd377 10%,#fa8e37 22%,#f73344 35%,transparent 65%),linear-gradient(145deg,#3051f1 10%,#c92bb7 70%)', '<svg viewBox="0 0 24 24" fill="#fff"><path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/></svg>', 'svgi'], Kleinanzeigen: ['#b5e941', '<svg viewBox="0 0 24 24" fill="#1d4b00"><path d="M17.064 24c-3.234 0-4.816-2.245-5.137-2.71-.955.935-2.396 2.71-4.991 2.71-2.998 0-5.524-2.254-5.524-5.908V5.907C1.412 2.245 3.942 0 6.936 0c2.993 0 5.524 2.385 5.524 5.852a5.512 5.512 0 0 1 1.842-.314c3.083 0 5.524 2.515 5.524 5.538 0 .848-.161 1.602-.513 2.324a5.539 5.539 0 0 1 3.275 5.062c0 3.053-2.478 5.538-5.524 5.538zm-3.802-4.048c.795 1.383 2.132 2.202 3.802 2.202a3.692 3.692 0 0 0 3.683-3.692 3.689 3.689 0 0 0-2.518-3.505l-4.967 4.995zM6.936 1.846c-1.832 0-3.683 1.256-3.683 4.061v12.185c0 2.806 1.85 4.062 3.683 4.062 1.456 0 2.26-.736 3.557-2.037l.575-.576c-.297-.886-.45-1.869-.45-2.926V5.908c0-2.806-1.849-4.062-3.682-4.062zm5.524 6.031v8.738c0 .495.042.966.12 1.409l4.003-4.013c1.163-1.165 1.402-2.016 1.402-2.934 0-1.962-1.573-3.692-3.683-3.692-.657 0-1.285.169-1.842.493z"/></svg>', 'svgi'], Outlook: ['linear-gradient(135deg,#28a8ea,#0f6cbd)', '<svg viewBox="0 0 24 24"><path d="M9 6.5h11.2c.7 0 1.3.6 1.3 1.3v8.4c0 .7-.6 1.3-1.3 1.3H9z" fill="#fff" fill-opacity=".55"/><path d="M9.5 8l6 4.6L21 8" fill="none" stroke="#fff" stroke-width="1.3"/><rect x="2.5" y="4.5" width="10.5" height="15" rx="1.6" fill="#0a4f9e"/><ellipse cx="7.75" cy="12" rx="2.6" ry="3.4" fill="none" stroke="#fff" stroke-width="1.9"/></svg>', 'svgi gross'], Galerie: ['#fff', '<svg viewBox="0 0 24 24"><path d="M12 12V2a5 5 0 0 1 0 10z" fill="#EA4335"/><path d="M12 12h10a5 5 0 0 1-10 0z" fill="#4285F4"/><path d="M12 12v10a5 5 0 0 1 0-10z" fill="#34A853"/><path d="M12 12H2a5 5 0 0 1 10 0z" fill="#FBBC04"/></svg>', 'svgi gross'], Wetter: ['#f0a030', '☀'], System: ['#607d8b', '⚙'], Livestream: ['#8e44ad', '▶'], YouNow: ['#2fd171', '▶'], Telefon: ['#2e7d32', '✆'], Wohlbefinden: ['#2e9e5b', '♥'] };
  const APPNAME = { Galerie: 'Google Fotos', Outlook: 'Outlook', System: 'Einstellungen', Wohlbefinden: 'Digitales Wohlbefinden', Telefon: 'Telefon' };   // V8.9: App-Name oben in der Karte (wie Android)
  // V8.9 (Patrick 26.11.): Homescreen wie ein echtes Android-Handy (One UI). Apps wachsen beim Öffnen aus ihrem Symbol, beim Wechseln schrumpft die alte zurück.
  // App-Zeichen: Formen aus Simple Icons (CC0), Uhr/Kamera/Einstellungen/Notizen/Kalender nachgezeichnet.
  const SI = (d, f) => `<svg viewBox="0 0 24 24"><path fill="${f}" d="${d}"/></svg>`;
  const HOMEAPPS = [
    ['moodle', 'Moodle', '#f98012', SI('M12 0C5.3726 0 0 5.3726 0 12s5.3726 12 12 12 12-5.3726 12-12S18.6274 0 12 0Zm1.1348 5.7402.0351.123-2.7363 1.9903c.3694.2606.7968.609 1.0078.8438l.0762.1035c-1.2878 2.2571-3.737 3.0557-6.3164 2.1816l.0195-.1601h-.002c-.0784-.5679-.0962-1.0524-.0585-1.463-.7507-.003-1.5298-.0402-2.2832-.0663l-.5157.0175c-.0994.8449-.0351 2.135-.0254 2.3223.3492 1.2819.2977 2.2907.295 3.5293-.4134-1.0028-.8995-2.097-.416-3.4668l-.0098-.3183c-.0007-.0143-.0683-1.1532.037-2.0625l-.4081.0136-.0371-.1191C5.7922 6.8402 8.5032 6.218 13.1348 5.7402Zm1.623 2.5137c1.2202 0 2.1885.2691 2.9043.8066.8138.601 1.2207 1.4866 1.2207 2.6582v5.6856h-2.7344v-5.3691c0-1.1225-.4634-1.6836-1.3906-1.6836-.9278 0-1.3906.561-1.3906 1.6836v5.3691h-2.7344v-5.3691c0-.5183-.0986-.9144-.293-1.1934.6172-.435 1.1534-1.0124 1.5723-1.7246.0297.029.0597.0574.0879.0879.5044-.6349 1.4233-.9512 2.7578-.9512zm-9.6094 3.2344c.932.3 1.8614.393 2.7364.287a3.5455 3.5455 0 0 0-.0098.2599v5.3691H5.1426v-5.6855c0-.0787.0022-.1544.0058-.2305z', '#fff'), 'voll'],
    ['spotify', 'Spotify', '#121212', SI('M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z', '#1ed760')],
    ['galerie', 'Fotos', '#fff', null],
    ['kalender', 'Kalender', '#fff', '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3" fill="#fff" stroke="#4285f4" stroke-width="1.6"/><path d="M3 8h18" stroke="#4285f4" stroke-width="1.6"/><text class="hk-tag" x="12" y="18.2" text-anchor="middle" font-size="9" font-weight="700" fill="#1a73e8" font-family="system-ui">11</text></svg>'],
    ['youtube', 'YouTube', '#fff', SI('M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z', '#ff0000')],
    ['instagram', 'Instagram', null, null],
    ['snapchat', 'Snapchat', '#fffc00', SI('M12.206.793c.99 0 4.347.276 5.93 3.821.529 1.193.403 3.219.299 4.847l-.003.06c-.012.18-.022.345-.03.51.075.045.203.09.401.09.3-.016.659-.12 1.033-.301.165-.088.344-.104.464-.104.182 0 .359.029.509.09.45.149.734.479.734.838.015.449-.39.839-1.213 1.168-.089.029-.209.075-.344.119-.45.135-1.139.36-1.333.81-.09.224-.061.524.12.868l.015.015c.06.136 1.526 3.475 4.791 4.014.255.044.435.27.42.509 0 .075-.015.149-.045.225-.24.569-1.273.988-3.146 1.271-.059.091-.12.375-.164.57-.029.179-.074.36-.134.553-.076.271-.27.405-.555.405h-.03c-.135 0-.313-.031-.538-.074-.36-.075-.765-.135-1.273-.135-.3 0-.599.015-.913.074-.6.104-1.123.464-1.723.884-.853.599-1.826 1.288-3.294 1.288-.06 0-.119-.015-.18-.015h-.149c-1.468 0-2.427-.675-3.279-1.288-.599-.42-1.107-.779-1.707-.884-.314-.045-.629-.074-.928-.074-.54 0-.958.089-1.272.149-.211.043-.391.074-.54.074-.374 0-.523-.224-.583-.42-.061-.192-.09-.389-.135-.567-.046-.181-.105-.494-.166-.57-1.918-.222-2.95-.642-3.189-1.226-.031-.063-.052-.15-.055-.225-.015-.243.165-.465.42-.509 3.264-.54 4.73-3.879 4.791-4.02l.016-.029c.18-.345.224-.645.119-.869-.195-.434-.884-.658-1.332-.809-.121-.029-.24-.074-.346-.119-1.107-.435-1.257-.93-1.197-1.273.09-.479.674-.793 1.168-.793.146 0 .27.029.383.074.42.194.789.3 1.104.3.234 0 .384-.06.465-.105l-.046-.569c-.098-1.626-.225-3.651.307-4.837C7.392 1.077 10.739.807 11.727.807l.419-.015h.06z', '#fff').replace('<path', '<path stroke="#000" stroke-width=".7"')],
    ['netflix', 'Netflix', '#000', SI('m5.398 0 8.348 23.602c2.346.059 4.856.398 4.856.398L10.113 0H5.398zm8.489 0v9.172l4.715 13.33V0h-4.715zM5.398 1.5V24c1.873-.225 2.81-.312 4.715-.398V14.83L5.398 1.5z', '#e50914')],
    ['uhr', 'Uhr', '#fff', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#1c2a44"/><path d="M12 5.5V12l4 2.5" stroke="#fff" stroke-width="1.8" stroke-linecap="round" fill="none"/><circle cx="12" cy="12" r="1.2" fill="#ff6d4a"/></svg>', 'voll'],
    ['einstellungen', 'Einstellungen', '#5f6b7a', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7" fill="none" stroke="#fff" stroke-width="3.4" stroke-dasharray="2.2 1.47"/><circle cx="12" cy="12" r="5.2" fill="none" stroke="#fff" stroke-width="2"/></svg>'],
    ['notizen', 'Notizen', '#f2683c', '<svg viewBox="0 0 24 24"><path d="M6 17.5 15.8 7.7l1.9 1.9L7.9 19.4H6z" fill="#fff"/><path d="M16.6 6.9l1.1-1.1a1 1 0 0 1 1.4 0l.5.5a1 1 0 0 1 0 1.4l-1.1 1.1z" fill="#fff"/></svg>'],
    ['playstore', 'Play Store', '#fff', '<svg viewBox="0 0 24 24"><defs><linearGradient id="hpg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#00c3ff"/><stop offset=".45" stop-color="#00e676"/><stop offset=".7" stop-color="#ffd400"/><stop offset="1" stop-color="#ff3a44"/></linearGradient></defs><path transform="translate(3.2 2.6) scale(.76)" fill="url(#hpg)" d="M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z"/></svg>'],
  ];
  const HOMEDOCK = [
    ['telefon', 'Telefon', '#2e9e5b', '<svg viewBox="0 0 24 24"><path fill="#fff" transform="translate(3.5 3.5) scale(.71)" d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>'],
    ['whatsapp', 'WhatsApp', null, null],
    ['chrome', 'Chrome', '#fff', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="#fff"/><path d="M12 12 3.8 7.25A9.5 9.5 0 0 1 20.2 7.25z" fill="#db4437"/><path d="M12 12 20.2 7.25A9.5 9.5 0 0 1 12 21.5z" fill="#f4c20d"/><path d="M12 12 12 21.5A9.5 9.5 0 0 1 3.8 7.25z" fill="#0f9d58"/><circle cx="12" cy="12" r="4.4" fill="#fff"/><circle cx="12" cy="12" r="3.4" fill="#4285f4"/></svg>', 'voll'],
    ['kamera', 'Kamera', '#e9ebee', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6.6" fill="#2a2d33"/><circle cx="12" cy="12" r="4.2" fill="#3e4d66"/><circle cx="10.6" cy="10.6" r="1.1" fill="#9fb4d6"/></svg>'],
  ];
  function homeIcon([id, label, bg, svg, art]) {
    if (id === 'instagram' || id === 'whatsapp') { const ic = APPICON[id === 'instagram' ? 'Instagram' : 'WhatsApp']; bg = ic[0]; svg = ic[1]; }
    if (id === 'galerie') svg = APPICON.Galerie[1];
    return `<div class="hm-app" data-h="${id}"><span class="hm-ic${art ? ' ' + art : ''}" style="background:${bg}">${svg}<em class="hm-badge"></em></span><small>${label}</small></div>`;
  }
  const HOME_HTML = `<div class="app" data-app="home"><div class="hm-wall"></div>
      <div class="hm-widget"><b class="hm-uhr">21:07</b><span class="hm-datum">Fr., 11. Januar</span><span class="hm-wetter">☁ 3°</span></div>
      <div class="hm-raster">${HOMEAPPS.map(homeIcon).join('')}</div>
      <div class="hm-suche"><svg viewBox="0 0 24 24"><path fill="#4285f4" d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z"/></svg><span></span><svg viewBox="0 0 24 24" class="hm-mik"><path fill="#9aa6b8" d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5.3-3a5.3 5.3 0 0 1-10.6 0H5a7 7 0 0 0 6 6.9V21h2v-3.1a7 7 0 0 0 6-6.9z"/></svg></div>
      <div class="hm-dock">${HOMEDOCK.map(homeIcon).join('')}</div>
    </div>`;
  // welches Symbol zu welcher Ansicht gehört (für die Öffnen-Animation)
  const APPFAMILIE = { liste: 'whatsapp', chat: 'whatsapp', pdf: 'whatsapp', video: 'whatsapp', feed: 'instagram', karussell: 'instagram', story: 'instagram', live: 'instagram', notizen: 'notizen' };
  const istGruppe = n => n === 'gruppe' || !!(meta[n] && meta[n].gruppe);
  function vorschauVon(m) { const t = m.typ === 'foto' ? '📷 Foto' : m.typ === 'video' ? '🎥 Video' : m.typ === 'sprachi' ? '🎤 Sprachnachricht (0:' + String(m.dauer).padStart(2, '0') + ')' : m.typ === 'umfrage' ? '📊 ' + m.text : String(m.text).replace(/^↪ [^:]+: .+? ⏎ /, ''); return (m.von === 'Ich' ? (istGruppe(aktChat) ? '✓✓ Du: ' : '✓✓ ') : (istGruppe(aktChat) ? m.von + ': ' : '')) + t; }
  let gruppe = { name: 'Gruppe', mitglieder: 'Jonas, Lena, Tim' };
  let offen = false, app = null, aktChat = null, notifs = [], callTimer = null, klingelt = false, hGen = 0, tippKnoten = null;
  const warteZ = (f, r) => { if (!Spiel.schnell) return warte(r); Spiel._debug && Spiel._debug.vzPlus((r - f) / 1000); return warte(f); };
  // W09 (28.11., Patrick: „Nachrichtenton bei jeder Nachricht“): hat er das Handy schon in der Hand, vibriert/klingelt es nicht bei jeder neuen Meldung.
  //   Nur wenn das Handy weg ist (zu oder runtergenommen), meldet es sich. Vom Skript gewollte Töne (@ton bzzz) bleiben. Prüfung: t_rueckfall.py Regel W09.
  // W09 (Philip 28.11. abends): wie bei WhatsApp – Sperrbildschirm, Chatliste, andere Apps (Insta …) und Banner aus einer
  // anderen Unterhaltung → Meldeton; im offenen Chat derselben Person → kein Ton (dort kommt auch kein Banner); Handy stumm → nie.
  const meldeBzzz = o => { if (el.classList.contains('handy-stumm')) return 0; const inHand = offen && !el.classList.contains('weg');
    if (inHand && app === 'chat' && !$('.hhinweis.an')) return 0; return Spiel.bzzz(Object.assign({ entprellen: true }, inHand ? { leise: true } : {}, o)); };
  const warte = ms => {
    const g = hGen;
    Spiel._debug && Spiel._debug.vzPlus(ms / 1000);
    const w = Spiel.spielWarte(ms * (Spiel.schnell && !Spiel.flug ? .15 : 1));
    return (!eil.an || Spiel.schnell ? w : eil.flott ? Promise.resolve() : Promise.race([w, new Promise(r => { eil.los = r; })]))
      .then(() => { if (g !== hGen && Spiel.ABBRUCH) throw Spiel.ABBRUCH; });
  };
  // PROBE eilig: Läuft ein Chat von selbst, holt ein Tipp die nächste Nachricht sofort. Nur die Pausen vor einer Nachricht fallen weg, danach bleibt immer eine kleine.
  // Nicht zwischen ihm und Lynn (auch nicht auf ihrem oder Jonas’ Handy), nicht bei @schreibt und nicht, bis eine eigene Nachricht gelesen ist: Da gehört das Warten zur Geschichte.
  const WARTEN = /^(Lynn|Stift|Anwalt)/;
  const eil = { an: false, flott: false, los: null, aus: 0 };
  function eilAn() { eil.flott = false; eil.los = null; eil.an = !Spiel.schnell && app === 'chat' && !WARTEN.test(aktChat) && Probe.an('eilig'); if (eil.an) { clearTimeout(eil.aus); $('.c-runter').classList.add('da'); } }
  function eilAus() { if (!eil.an) return; eil.an = eil.flott = false; eil.los = null; clearTimeout(eil.aus); eil.aus = setTimeout(() => $('.c-runter').classList.remove('da', 'druck'), 1900); }
  // gemessene Abstände zwischen zwei Anschlägen (WhatsApp-Aufnahme), Sekunden
  const TAKT = [.33, .26, .23, .15, .19, .10, .18, .35, .18, .16, .11, .18, .22, .18, .14, .10, .13, .13, .15, .17, .14, .24, .22, .22, .14, .16, .12, .14, .16, .20, .27];

  el.innerHTML = `
  <div class="geraet"><div class="screen">
    <div class="status"><span class="szeit">21:07</span><span class="sicons"><span class="s-stumm">🔕</span><svg class="s-wlan" viewBox="0 0 24 20"><path d="M12 17.5l2.2-2.6a3.2 3.2 0 0 0-4.4 0z M5.6 10.3l1.7 2a7.2 7.2 0 0 1 9.4 0l1.7-2a9.8 9.8 0 0 0-12.8 0z M2 6.1l1.7 2a12.6 12.6 0 0 1 16.6 0l1.7-2A15.3 15.3 0 0 0 2 6.1z" fill="#fff"/><text x="19.5" y="19" font-size="7.5" font-weight="700" fill="#fff" font-family="system-ui">6</text></svg><span class="s-netz"><i></i><i></i><i></i><i class="schwach"></i></span><span class="akku"><b>34</b></span></span></div>
    <div class="app" data-app="sperr">
      <div class="wall"></div>
      <div class="sp-oben"><div class="sp-uhr">21:07</div><div class="sp-datum">Fr., 11. Januar</div><div class="sp-zuletzt"></div></div>
      <div class="sp-notifs"></div>
      <div class="sp-stumm">🔕</div>
    </div>
    ${HOME_HTML}
    <div class="app" data-app="chat">
      <div class="c-kopf"><span class="zur"><svg viewBox="0 0 24 24" class="ico"><path d="M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z"/></svg></span><span class="av"></span><div class="c-name"><b></b><small></small></div><span class="c-ic"><svg viewBox="0 0 24 24" class="ico"><path d="M15 8.5V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1.5l5.2 3.4c.5.3 1.8.1 1.8-.9V6c0-1-1.3-1.2-1.8-.9z"/></svg><svg viewBox="0 0 24 24" class="ico"><path d="M19.9 15.4l-3.2-.4a1.7 1.7 0 0 0-1.4.5l-2.3 2.3a14 14 0 0 1-6.8-6.8L8.5 8.7a1.7 1.7 0 0 0 .5-1.4l-.4-3.2A1.7 1.7 0 0 0 6.9 2.6H4.6c-1 0-1.8.8-1.7 1.8A17.4 17.4 0 0 0 19.6 21c1 .1 1.8-.7 1.8-1.7v-2.2a1.7 1.7 0 0 0-1.5-1.7z"/></svg><svg viewBox="0 0 24 24" class="ico"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg></span></div>
      <div class="c-msgs"></div><div class="c-runter"><svg viewBox="0 0 24 24"><path d="M6 6l6 6 6-6M6 12l6 6 6-6"/></svg></div>
      <div class="c-eingabe"><div class="pille"><span class="smi"><svg viewBox="0 0 24 24" class="ico o"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r=".9" class="f"/><circle cx="15" cy="10" r=".9" class="f"/><path d="M8.3 14.2a4.4 4.4 0 0 0 7.4 0"/></svg></span><div class="feld"><span class="plh">Nachricht</span><span class="txt"></span><i class="cursor"></i></div><span class="clip"><svg viewBox="0 0 24 24" class="ico o"><path d="M16.5 7.5 9 15a2.1 2.1 0 0 1-3-3l7.8-7.8a3.6 3.6 0 0 1 5.1 5.1l-8.2 8.2a5.1 5.1 0 0 1-7.2-7.2L11 2.8" transform="rotate(45 12 12)"/></svg></span><span class="cam"><svg viewBox="0 0 24 24" class="ico o"><path d="M4 7.5h3l1.6-2.2h6.8L17 7.5h3a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.4"/></svg></span></div><div class="mic"><svg viewBox="0 0 24 24" class="ico mi"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5.3-3a5.3 5.3 0 0 1-10.6 0H5a7 7 0 0 0 6 6.9V21h2v-2.1a7 7 0 0 0 6-6.9z"/></svg></div></div>
      <div class="tastatur"></div>
      <div class="c-menue"><div>Gruppeninfo</div><div>Gruppenmedien</div><div>Suchen</div><div class="stummpunkt">Benachr. stummschalten</div><div>Selbstlöschende Nachrichten</div><div>Chatdesign</div><div class="mehr">Mehr <span>›</span></div></div>
      <div class="c-dialog"><div class="cd-box"><b>Benachrichtigungen zu Nachrichten stummschalten</b><p>Andere Mitglieder sehen nicht, dass du diesen Chat stummgeschaltet hast. Du wirst weiterhin benachrichtigt, wenn jemand dich erwähnt.</p>
        <div class="cd-opt" data-o="8"><i></i>8 Stunden</div><div class="cd-opt" data-o="w"><i></i>1 Woche</div><div class="cd-opt an" data-o="immer"><i></i>Immer</div>
        <div class="cd-knoepfe"><span>Abbrechen</span><span class="ok">OK</span></div></div></div>
    </div>
    <div class="app" data-app="liste">
      <div class="l-kopf"><b>WhatsApp</b><span class="l-kic"><svg viewBox="0 0 24 24" class="ico o"><path d="M4 7.5h3l1.6-2.2h6.8L17 7.5h3a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.4"/></svg><svg viewBox="0 0 24 24" class="ico"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg></span></div>
      <div class="l-suche"><svg viewBox="0 0 24 24" class="ico o lupe"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20"/></svg><span class="l-st">Meta AI fragen oder suchen</span></div>
      <div class="l-chips"><span class="an">Alle</span><span>Ungelesen <em class="l-unz"></em></span><span>Archiviert ›</span><span>Favoriten</span><span class="l-filter"><svg viewBox="0 0 24 24" class="ico o"><path d="M4 7h16M7 12h10M10 17h4"/></svg></span></div>
      <div class="l-zeilen"></div>
      <div class="l-meta"></div>
      <div class="l-fab"><svg viewBox="0 0 24 24" class="ico"><path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4V6a2 2 0 0 1 1-2z"/><path d="M12 7.5v6M9 10.5h6" stroke="#0b141a" stroke-width="2" fill="none" stroke-linecap="round"/></svg></div>
      <div class="l-nav"><span class="an"><i><svg viewBox="0 0 24 24" class="ico"><path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4V6a2 2 0 0 1 1-2z"/></svg><em class="l-nbadge"></em></i>Chats</span><span><i><svg viewBox="0 0 24 24" class="ico o"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3"/></svg><em class="l-punkt"></em></i>Aktuelles</span><span><i><svg viewBox="0 0 24 24" class="ico o"><circle cx="12" cy="9" r="3"/><circle cx="5.5" cy="11" r="2.2"/><circle cx="18.5" cy="11" r="2.2"/><path d="M6.5 19a5.5 5.5 0 0 1 11 0M1.5 18a4 4 0 0 1 4-3.5M22.5 18a4 4 0 0 0-4-3.5"/></svg></i>Communitys</span><span><i><svg viewBox="0 0 24 24" class="ico o"><path d="M19.9 15.4l-3.2-.4a1.7 1.7 0 0 0-1.4.5l-2.3 2.3a14 14 0 0 1-6.8-6.8L8.5 8.7a1.7 1.7 0 0 0 .5-1.4l-.4-3.2A1.7 1.7 0 0 0 6.9 2.6H4.6c-1 0-1.8.8-1.7 1.8A17.4 17.4 0 0 0 19.6 21c1 .1 1.8-.7 1.8-1.7v-2.2a1.7 1.7 0 0 0-1.5-1.7z"/></svg></i>Anrufe</span></div>
    </div>
    <div class="app" data-app="anruf">
      <div class="a-bg"></div>
      <div class="a-info"><div class="a-name">Jonas</div><div class="a-sub">Eingehender Anruf</div><div class="a-av"></div></div>
      <div class="a-knoepfe"><div class="a-gruen"><svg viewBox="0 0 24 24" width="58" height="58" fill="#fff"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg></div><div class="a-rot"><svg viewBox="0 0 24 24" width="64" height="64" fill="#fff"><path d="M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.7.28-.28 0-.53-.11-.71-.29L.29 13.08c-.18-.17-.29-.42-.29-.7 0-.28.11-.53.29-.71C3.34 8.78 7.46 7 12 7s8.66 1.78 11.71 4.67c.18.18.29.43.29.71 0 .28-.11.53-.29.71l-2.48 2.48c-.18.18-.43.29-.71.29-.27 0-.52-.11-.7-.28-.79-.74-1.69-1.36-2.67-1.85-.33-.16-.56-.5-.56-.9v-3.1C15.15 9.25 13.6 9 12 9z"/></svg></div></div>
    </div>
    <div class="app" data-app="story">
      <div class="st-balken"><i></i></div>
      <div class="st-kopf"><span class="av"></span><b class="st-name"></b><span class="st-zeit">26 Min.</span><span class="st-dots">⋮</span><div class="st-musik">♫ Originalton</div></div>
      <div class="st-bild"></div>
      <div class="st-fuss"><div class="st-pille">Nachricht senden</div><span>♡</span><span>➤</span></div>
      <div class="st-views"><span>👁</span> <b>0</b></div>
    </div>
    <div class="app" data-app="notizen">
      <div class="n-kopf">‹ &nbsp;Notizen</div>
      <div class="n-titel">Lernplan <span class="n-tag">Samstag</span><i class="cursor"></i></div>
      <div class="n-liste"><div>☐ 9:00 Schuldrecht AT</div><div>☐ 10:00 BGB AT</div><div>☐ 14:00 Fälle 1–5</div></div>
    </div>
    <div class="app" data-app="feed">${IG_KOPF}<div class="ig-fenster"><div class="f-rolle"></div></div>${IG_NAV}</div>
    <div class="app" data-app="live"><div class="lv-bild"></div><div class="lv-kopf"><span class="av" style="background:#e0558e">l</span><b>lena.xo</b><span class="lv-rot">LIVE</span><span class="lv-z">👁 <b>23</b></span></div><div class="lv-k"></div><div class="lv-feld">Kommentieren …</div></div>
    <div class="app" data-app="karussell">${IG_KOPF}<div class="ig-fenster"><div class="ka-post"><div class="ig-pk"><span class="ig-av" style="--c:#6a5acd"><b>s</b></span><div class="ig-pn"><b>studygram.de</b><small>Gesponsert</small></div>${IG.punkte}</div>
      <div class="ka-fenster"><div class="ka-band"><div class="ka-seite a"><span class="ka-chip">STUDY TIPPS 📚</span><div class="ka-titel">5 Lerntipps, die <mark>WIRKLICH</mark> funktionieren</div><span class="ka-handle">@studygram.de</span><span class="ka-swipe">swipe →</span><i class="ka-deko d1"></i><i class="ka-deko d2"></i></div><div class="ka-seite b"><span class="ka-nr">01</span><div class="ka-txt"><mark>Handy weglegen.</mark></div><span class="ka-sticker">📵</span><span class="ka-handle">@studygram.de</span></div><div class="ka-seite c"><span class="ka-nr">02</span><div class="ka-txt"><mark>Pausen bewusst einplanen.</mark></div><span class="ka-sticker">⏰</span><span class="ka-handle">@studygram.de</span></div></div><span class="ka-zahl">1/5</span></div>
      <div class="ig-ak"><span>${IG.herz}${IG.sprech}${IG.senden}</span><div class="ka-punkte"><i class="an"></i><i></i><i></i><i></i><i></i></div>${IG.merken}</div>
      <div class="ig-tx"><b>Gefällt 2.318 Mal</b></div><div class="ig-tx"><b>studygram.de</b> Speichern für die Prüfungsphase 📌</div></div></div>${IG_NAV}</div>
    <div class="app" data-app="pdf"><div class="pdf-kopf"><span>←</span><b class="pdf-name"></b><span>⋮</span></div><div class="pdf-fenster"><div class="pdf-rolle"></div></div><div class="pdf-seite">1 / 34</div></div>
    ${Serie.html}
    ${Balken.html}
    <div class="app" data-app="wecker"><div class="w-oben"><div class="w-label">⏰ Wecker</div><div class="w-uhr">06:30</div><div class="w-datum">Mo., 14. Januar</div></div><div class="w-knoepfe"><div class="w-schl">Schlummern</div><div class="w-stopp"><span>✕</span></div></div></div>
    <div class="app" data-app="video"><div class="v-bild"></div><div class="v-balken"><i></i></div><div class="v-ton">🔊</div></div>
    <div class="hhinweis"><span class="h-ic"></span><div><b></b><div class="h-x"></div></div></div>
    <div class="stummtoast">🔕 Stumm</div>
    <div class="displayaus"></div>
    <div class="akkuleer"><svg class="al-ich" viewBox="0 0 540 1024" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="alg" x1="0" x2="1" y1="0" y2=".25"><stop offset="0" stop-color="#10151f"/><stop offset=".62" stop-color="#171e2c"/><stop offset="1" stop-color="#232b3b"/></linearGradient></defs><path d="M0 1024V872C26 792 118 762 196 730c30-13 38-36 36-78-34-28-56-70-60-118-10-4-18-20-18-42s6-34 14-36c-10-66 8-116 48-138 34-24 92-26 126 0 42 20 58 74 46 138 8 2 14 16 14 36s-8 38-18 42c-4 48-26 90-60 118-2 42 6 65 36 78 78 32 170 62 180 142v152z"/></svg><svg class="al-akku" viewBox="0 0 120 60"><rect x="3" y="3" width="104" height="54" rx="13"/><path d="M111 22v16" class="al-pol"/><rect x="11" y="11" width="12" height="38" rx="5" class="al-rest"/><path d="M62 12 46 33h12l-3 16 17-22H59z" class="al-blitz"/></svg></div>
  </div></div>`;

  // ---------- Tastatur ----------
  const reihen = ['1234567890', 'qwertzuiopü', 'asdfghjklöä', '⇧yxcvbnm⌫'];
  const tast = $('.tastatur');
  tast.innerHTML = `<div class="vorschlag"><span class="vz">‹</span><span class="vw"></span><span class="vp">···</span></div>` +
    reihen.map(r => `<div class="reihe">${[...r].map(k => `<span class="k${k === '⇧' || k === '⌫' ? ' gross' : ''}" data-k="${k}">${k}</span>`).join('')}</div>`).join('') +
    `<div class="reihe"><span class="k gross" data-k="!#1">!#1</span><span class="k" data-k="🌐">🌐</span><span class="k" data-k=",">,</span><span class="k leer" data-k=" ">Deutsch</span><span class="k" data-k=".">.</span><span class="k gross" data-k="↵">↵</span></div>`;
  function taste(z) {
    let k = z.toLowerCase();
    if (k === ' ') k = ' ';
    else if (!tast.querySelector(`[data-k="${CSS.escape(k)}"]`)) k = /[?!:;'’"„“()–-]/.test(z) ? '!#1' : null;
    if (!k) return;
    const t = tast.querySelector(`[data-k="${CSS.escape(k)}"]`); if (!t) return;
    t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop');
    if (z !== z.toLowerCase() && /\p{L}/u.test(z)) { const s = tast.querySelector('[data-k="⇧"]'); s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); }
  }

  function uhrText() { return Spiel.uhrText(); }
  function aktualisiereZeit() {
    $('.szeit').textContent = uhrText(); $('.sp-uhr').textContent = uhrText(); if (Spiel.akku) el.querySelectorAll('.akku b').forEach(b => b.textContent = Spiel.akku()); $('.sp-datum').textContent = Spiel.datumText(); const hu = $('.hm-uhr'); if (hu) { hu.textContent = uhrText(); const d = Spiel.datumText(); $('.hm-datum').textContent = d; const tg = d.match(/\d+/); el.querySelectorAll('.hk-tag').forEach(x => x.textContent = tg ? tg[0] : ''); }
  }
  // V8.9 (Patrick 26.11.): App-Öffnen wie im Bildschirmvideo: Homescreen, Symbol antippen, App wächst mit runden Ecken heraus;
  // beim Wechsel in eine andere App schrumpft die alte zuerst in ihr Symbol zurück. Läuft nebenher; gibt die Dauer in ms zurück.
  let uebergang = [], frischAuf = true;
  function homeZahlen() {
    const wa = Object.keys(meta).reduce((a, n) => a + (meta[n].stumm || !meta[n].vorschau ? 0 : (meta[n].ungelesen || 0)), 0);
    const ig = sonst.filter(x => x.app === 'Instagram').length;
    const setze = (id, z) => { const b = el.querySelector(`[data-h=${id}] .hm-badge`); if (b) { b.textContent = z > 99 ? '99+' : z; b.style.display = z ? 'block' : 'none'; } };
    setze('whatsapp', wa); setze('instagram', ig);
    el.querySelectorAll('.hm-app:not([data-h=whatsapp]):not([data-h=instagram]) .hm-badge').forEach(b => b.style.display = 'none');
  }
  function zielVon(appEl, fam) {
    const sc = $('.screen'), ic = el.querySelector(`[data-h=${fam}] .hm-ic`); if (!ic) return false;
    const r = sc.getBoundingClientRect(), q = ic.getBoundingClientRect(); if (!r.width || !q.width) return false;
    const k = sc.offsetWidth / r.width, W = sc.offsetWidth, H = sc.offsetHeight, s = q.width / r.width;
    appEl.style.setProperty('--dx', ((q.left + q.width / 2 - r.left - r.width / 2) * k) + 'px');
    appEl.style.setProperty('--dy', ((q.top + q.height / 2 - r.top - r.height / 2) * k) + 'px');
    appEl.style.setProperty('--s', s); appEl.style.setProperty('--ci', ((H - W) / 2) + 'px'); appEl.style.setProperty('--cr', (W * .27) + 'px');
    return true;
  }
  // Kopie des App-Symbols, die über dem wachsenden/schrumpfenden Fenster liegt (wie bei Android)
  function flugSymbol(fam, zurueck) {
    const ic = el.querySelector(`[data-h=${fam}] .hm-ic`), sc = $('.screen'); if (!ic) return;
    const r = sc.getBoundingClientRect(), q = ic.getBoundingClientRect(), k = sc.offsetWidth / r.width;
    const f = ic.cloneNode(true); f.classList.add('flug-ic'); if (zurueck) f.classList.add('zurueck'); f.querySelector('.hm-badge') && f.querySelector('.hm-badge').remove();
    Object.assign(f.style, { left: (q.left - r.left) * k + 'px', top: (q.top - r.top) * k + 'px', width: q.width * k + 'px', height: q.height * k + 'px' });
    sc.appendChild(f); uebergang.push(setTimeout(() => f.remove(), 450));
  }
  function appUebergang(name, alt, famAlt) {
    const fam = APPFAMILIE[name];
    const home = $('[data-app=home]'), neu = $(`[data-app=${name}]`), altEl = alt && $(`[data-app=${alt}]`);
    const T = (f, ms) => uebergang.push(setTimeout(f, ms));
    homeZahlen(); aktualisiereZeit();
    home.classList.add('drunter'); neu.classList.add('wartet');
    let t = el.classList.contains('aufwachen') ? 280 : 0;
    if (famAlt && altEl && zielVon(altEl, famAlt)) { altEl.classList.add('schrumpft'); flugSymbol(famAlt, true); T(() => altEl.classList.remove('schrumpft'), 330); t += 400; }
    else { t += 60; }   // 30.11. (Philip): kein Home-Einzoomen mehr vor dem Öffnen – das war die erste Zoom-Bewegung, danach die zweite (App wächst) = Ruckeln
    const tipp = el.querySelector(`[data-h=${fam}]`);
    T(() => tipp && tipp.classList.add('tipp'), Math.max(0, t - 60));
    T(() => { tipp && tipp.classList.remove('tipp'); neu.classList.remove('wartet'); if (zielVon(neu, fam)) { neu.classList.add('waechst'); home.classList.add('weiter'); flugSymbol(fam); } }, t);
    T(() => { neu.classList.remove('waechst'); home.classList.remove('drunter', 'kommt', 'weiter'); }, t + 300);
    return t + 300;
  }
  let direktVonSperr = false;
  function zeige(name) {
    if (name === 'home') Handy.feedVor();
    el.querySelectorAll('.flug-ic').forEach(f => f.remove());
    const alt = app, famAlt = frischAuf ? null : APPFAMILIE[alt]; frischAuf = false; uebergang.forEach(clearTimeout); uebergang = [];
    el.querySelectorAll('.app').forEach(a => a.classList.remove('wartet', 'waechst', 'schrumpft', 'drunter', 'kommt', 'weiter')); el.querySelectorAll('.hm-app.tipp').forEach(a => a.classList.remove('tipp'));
    const direkt = direktVonSperr && (alt === 'sperr' || alt === 'story' || name === 'story'); direktVonSperr = false;   // Philip 29.11.: Meldung angetippt → App direkt, ohne Homescreen-Animation
    const mitAnim = !direkt && APPFAMILIE[name] && APPFAMILIE[name] !== famAlt && offen && (!Spiel.schnell || window.__animTest) && !el.classList.contains('weg');   // __animTest: Rückfall-Prüfung (W01) im Schnelldurchlauf
    el.querySelectorAll('.app').forEach(a => a.classList.toggle('an', a.dataset.app === name)); app = name;
    const dauer = mitAnim ? appUebergang(name, alt, famAlt) : 0;
    el.classList.toggle('dunkelstatus', name === 'story' || name === 'video');
    aktualisiereZeit(); displayFarbe(); Glas.sog(offen && app); if (offen) Schein.wach();   // PROBE sog, schein
    return dauer;
  }
  // V8.9 (Patrick 24.11., Animation 2): das Handylicht im Raum nimmt die Farbe dessen an, was gerade auf dem Display ist
  const APPFARBE = { home: [120, 130, 200], chat: [205, 225, 205], liste: [232, 238, 240], sperr: [120, 160, 255], anruf: [90, 170, 120], wecker: [150, 170, 255], notizen: [245, 238, 205], pdf: [240, 240, 240] };
  const farbCanvas = document.createElement('canvas'); farbCanvas.width = farbCanvas.height = 8;
  function setzeLicht(r, g, b) { [el].forEach(h => { if (!h) return; h.style.setProperty('--hr', r); h.style.setProperty('--hg', g); h.style.setProperty('--hb', b); }); }
  function displayFarbe() {
    clearTimeout(displayFarbe.t);
    displayFarbe.t = setTimeout(() => {
      const a = el.querySelector('.app.an'); const img = a && a.querySelector('img'); const f = APPFARBE[app] || [110, 165, 255];
      if (!img || ['chat', 'liste', 'sperr'].includes(app)) { setzeLicht(...f); return; }
      const nimm = () => { try { const c = farbCanvas.getContext('2d', { willReadFrequently: true }); c.drawImage(img, 0, 0, 8, 8); const d = c.getImageData(0, 0, 8, 8).data; let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } const n = d.length / 4; r /= n; g /= n; b /= n;
        // Display-Licht ist hell: Farbe behalten, aber auf Leuchtkraft anheben (sonst wird ein dunkles Bild zu grauem Licht)
        const m = Math.max(r, g, b, 1), k = Math.min(255 / m, 2.2); setzeLicht(Math.round(r * k * .85 + 30), Math.round(g * k * .85 + 30), Math.round(b * k * .85 + 30)); } catch (e) { setzeLicht(...f); } };
      if (img.complete && img.naturalWidth) nimm(); else img.addEventListener('load', nimm, { once: true });
    }, 60);
  }
  function avatar(n, gross) {
    if (istGruppe(n)) return `<span class="av gr">👥</span>`;
    let h = 0; for (const c of String(n)) h = (h * 31 + c.charCodeAt(0)) % 360;
    const k = KONTAKTE[n] || { farbe: `hsl(${h},38%,42%)` }; return `<span class="av" style="background:${k.farbe}">${((k.insta && k.name) || n || '?')[0]}</span>`;
  }
  // PROBE handyzeit: wie lange das Handy im Spiel zu sehen war (Uhr steht, wenn das Spiel im Hintergrund ist)
  const hzeit = { ms: 0, seit: null, an(j) { const t = Spiel.sichtZeit(); if (this.seit !== null) this.ms += t - this.seit; this.seit = j ? t : null; }, stand() { return this.ms + (this.seit === null ? 0 : Spiel.sichtZeit() - this.seit); } };
  function oeffne() {
    if (!offen) Nachbild.auf();
    hzeit.an(true); if (!offen) { offen = true; frischAuf = true; el.classList.add('an', 'aufwachen'); document.getElementById('buehne').classList.add('handyoffen');
      // Display geht an, kurz nachdem das Handy in der Hand ist (nicht schon unterwegs)
      clearTimeout(el.tw); void el.offsetWidth; el.tw = setTimeout(() => el.classList.remove('aufwachen'), Spiel.schnell ? 0 : 260); }
    el.classList.remove('weg'); $('.displayaus').classList.remove('an');
  }

  // ---------- Chatliste (WhatsApp-Übersicht) ----------
  function renderListe(ziel) {
    const namen = Object.keys(meta).filter(n => !(KONTAKTE[n] || {}).insta && meta[n].vorschau !== undefined && (meta[n].vorschau || n === ziel)).sort((a, b) => (meta[b].pin ? 1 : 0) - (meta[a].pin ? 1 : 0) || meta[b].n - meta[a].n);
    const unz = namen.filter(n => meta[n].ungelesen && !meta[n].stumm).length; const ue = $('.l-unz'); if (ue) ue.textContent = unz || ''; const nb = $('.l-nbadge'); if (nb) { nb.textContent = unz || ''; nb.style.display = unz ? '' : 'none'; }
    const vorschauHTML = v => { v = esc(v || ''); return v.startsWith('✓✓ ') ? `<svg viewBox="0 0 18 12" class="hk-blau"><path d="M1 6.5 4.5 10 11 2.5M7 10l.6.6L14 2.5" fill="none" stroke="${v.startsWith('✓✓ Du: ') ? '#8696a0' : '#53bdeb'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>${v.slice(3)}` : v; };   // V8.8 (C16)
    $('.l-zeilen').innerHTML = namen.map(n => { const m = meta[n]; const titel = anzeige(n);
      return `<div class="l-zeile${n === ziel ? ' ziel' : ''}" data-n="${n}">${avatar(n)}<div class="l-mitte"><b>${esc(titel)}</b><span>${vorschauHTML(m.vorschau)}</span></div><div class="l-rechts"><small class="${m.ungelesen && !m.stumm ? 'neu' : ''}">${m.tagText ? m.tagText : m.tagIdx != null && m.tagIdx < heute() ? tagLabel(m.tagIdx) : (m.zeit || '')}</small><div class="l-sym">${m.stumm ? '<u class="st">🔕</u>' : ''}${m.pin ? '<u>📌</u>' : ''}${m.ungelesen ? `<i${m.stumm ? ' class="grau"' : ''}>${m.ungelesen}</i>` : ''}</div></div></div>`; }).join('');
  }
  function chatKey(titel) {
    if (titel === gruppe.name) return 'gruppe'; if (KONTAKTE[titel]) return titel;
    const k = Object.keys(KONTAKTE).find(n => KONTAKTE[n].name === titel); if (k) return k;
    if (meta[titel] || chats[titel]) return titel;   // V8.8 (G3): z. B. Lerngruppe
    return null;
  }
  const anzeige = n => n === 'gruppe' ? gruppe.name : (KONTAKTE[n] && KONTAKTE[n].name) || n;
  // V8.8 (G3/G65): eine Benachrichtigung landet auch als Nachricht im Chat (Gruppen: „Name: Text“ trennen)
  function speichere(k, text, zeit) {
    if (!k || !text || /^\d+ neue Nachrichten$/.test(text) || /^([^:]{1,20}:\s)?📊 /.test(text)) return;   // Umfragen baut die Umfrage selbst
    const g = istGruppe(k) && text.match(/^([^:]{1,20}):\s(.*)$/); const von = g ? g[1] : k, txt = g ? g[2] : text;
    const l = chatListe(k); const h = heute();
    if (l.some(m => m.von === von && m.text === txt && m.tagIdx === h)) return;
    l.push({ von, text: txt, zeit: zeit || uhrText(), tagIdx: h, vorab: true });
  }

  // ---------- Chat ----------
  function chatListe(n) { return chats[n] || (chats[n] = []); }
  function renderChat() {
    const n = aktChat, liste = chatListe(n), box = $('.c-msgs'); box.innerHTML = '';
    let vorher = null, tag = null;
    if (!liste.length && !(KONTAKTE[n] || {}).insta) box.insertAdjacentHTML('beforeend', '<div class="c-system">🔒 Nachrichten und Anrufe sind Ende-zu-Ende-verschlüsselt. Niemand außerhalb dieses Chats kann sie lesen.</div>');
    liste.forEach(m => { const t = tagVon(m); if (t !== tag) { box.insertAdjacentHTML('beforeend', `<div class="c-tag"><span>${esc(t)}</span></div>`); tag = t; vorher = null; } box.appendChild(bubble(m, vorher)); vorher = m; });
    box.querySelectorAll('.blase').forEach(b => b.style.animation = 'none');   // ⚑5 (Philip 29.11.): beim Öffnen/Neuaufbau nicht alle Blasen einblenden – sah aus, als zoomt der Chat kurz raus
    box.scrollTop = box.scrollHeight;
  }
  const tagVon = m => m.tagText || tagLabel(m.tagIdx == null ? 0 : m.tagIdx);
  function bubble(m, vorher) {
    const d = document.createElement('div');
    const ich = m.von === 'Ich'; const reihe = vorher && vorher.von === m.von;
    d.className = 'msg ' + (ich ? 'ich' : 'du') + (reihe ? ' folge' : '') + (istGruppe(aktChat) && !ich ? ' gr' : '');
    let kopf = '';
    if (istGruppe(aktChat) && !ich && !reihe) kopf = `<div class="absender" style="color:${GRUPPENFARBE[m.von] || '#aaa'}">${m.von}</div>`;
    let inhalt = '', davor = '';
    if (m.typ === 'foto' || m.typ === 'video') inhalt = `<div class="mfoto">${m.klotz ? `<img class="klotz" src="${m.klotz}" alt="" draggable="false"><svg class="mladen" viewBox="0 0 40 40"><circle cx="20" cy="20" r="15.9155"/><circle class="ml-l" cx="20" cy="20" r="15.9155" pathLength="100"/><path d="M20 12.5v13M14.5 20.5l5.5 5.5 5.5-5.5"/></svg>` : Spiel.bildHTML(m.bild, true)}${m.typ === 'video' ? '<div class="play">▶</div><div class="vdauer">0:12</div>' : ''}</div>`;
    else if (m.typ === 'sprachi') inhalt = Sprachi.html(m, avatar(m.von));   // PROBE sprachi
    else if (Probe.an('sprachi') && /^🎤 Sprachnachricht \(\d+:\d\d\)$/.test(m.text)) { const d0 = m.text.match(/(\d+):(\d\d)/); inhalt = Sprachi.html({ von: m.von, dauer: +d0[1] * 60 + +d0[2] }, avatar(m.von)); }   // PROBE sprachi: sieht aus wie eine, noch nicht heruntergeladen
    else if (/^📄 .+\.pdf \(\d+ Seiten\)$/.test(m.text)) { const d0 = m.text.match(/^📄 (.+\.pdf) \((\d+) Seiten\)$/); inhalt = `<div class="mdoc"><span class="md-ic"><i>PDF</i></span><div><b>${esc(d0[1]).replace(/_/g, '_&#8203;')}</b><small>${d0[2]} Seiten • 2,1 MB • PDF</small></div></div>`; }   // V9.1 (A21): wie bei WhatsApp
    else if (/^↪ Story: \S+ ⏎ /.test(m.text)) { const q = m.text.match(/^↪ Story: (\S+) ⏎ (.+)$/); d.classList.add('mitstory'); davor = `<div class="mstory"><small>Hat auf deine Story geantwortet</small><div>${Spiel.bildHTML(q[1], true)}</div></div>`; inhalt = `<span class="mt">${esc(q[2])}</span>`; }   // PROBE neid
    else if (/^↪ [^:]+: .+ ⏎ /.test(m.text)) { const q = m.text.match(/^↪ ([^:]+): (.+?) ⏎ (.+)$/); inhalt = `<div class="mzitat" style="border-color:${GRUPPENFARBE[q[1]] || '#53bdeb'}"><b style="color:${GRUPPENFARBE[q[1]] || '#53bdeb'}">${esc(q[1])}</b><span>${esc(q[2])}</span></div><span class="mt">${esc(q[3])}</span>`; }   // V9.1 (B3): Antwort mit Zitat
    else inhalt = `<span class="mt">${esc(m.text)}</span>`;
    const haken = ich ? `<span class="hk ${m.haken || 'grau1'}">${m.haken === 'grau1' ? '✓' : '✓✓'}</span>` : '';
    d.innerHTML = (istGruppe(aktChat) && !ich && !reihe ? avatar(m.von) : (istGruppe(aktChat) && !ich ? '<span class="av leer"></span>' : '')) + davor +
      `<div class="blase${m.typ === 'foto' || m.typ === 'video' ? ' mitfoto' : ''}">${kopf}${inhalt}<span class="mz">${m.zeit}${haken}</span>${Sprachi.pille(m)}</div>`;
    if (m.reakt && m.reakt.length) d.classList.add('hatreakt');   // PROBE reaktion
    m.el = d; return d;
  }
  function anhaengen(m) {
    if (m.tagIdx == null) m.tagIdx = heute();
    const liste = chatListe(aktChat); const vorher = liste[liste.length - 1]; liste.push(m); merke(aktChat, vorschauVon(m), m.zeit);
    const box0 = $('.c-msgs'); if (box0.querySelector('.c-system')) box0.querySelector('.c-system').remove();
    if (!vorher || tagLabel(vorher.tagIdx == null ? 0 : vorher.tagIdx) !== tagLabel(m.tagIdx)) box0.insertAdjacentHTML('beforeend', '<div class="c-tag"><span>' + tagLabel(m.tagIdx) + '</span></div>');
    // V8.5: nach einem neuen Datumstrenner wieder mit Name/Avatar anfangen (Gruppen)
    const neuerTag = vorher && tagLabel(vorher.tagIdx == null ? 0 : vorher.tagIdx) !== tagLabel(m.tagIdx);
    const box = $('.c-msgs'); box.appendChild(bubble(m, neuerTag ? null : vorher)); box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
    return m;
  }
  function esc(s) { return String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }
  let onlineBei = null;   // PROBE lynnhandy: bei wem gerade „online“ unter dem Namen steht
  function setzeKopf() {
    const n = aktChat; const kopf = $('.c-kopf');
    kopf.querySelector('.av').outerHTML = avatar(n);
    kopf.querySelector('b').textContent = anzeige(n);
    kopf.querySelector('small').textContent = n === 'gruppe' ? gruppe.mitglieder : istGruppe(n) ? 'tippe hier für Gruppeninfo' : (KONTAKTE[n] || {}).insta ? n : (onlineBei === n ? 'online' : '');
    kopf.classList.toggle('gr', istGruppe(n)); $('[data-app=chat]').classList.toggle('dm', !!(KONTAKTE[n] || {}).insta);
    $('[data-app=chat]').classList.toggle('chatstumm', !!(meta[n] && meta[n].stumm));   // V8.8 (G2): 🔕 nur am stummen Chat
  }
  function eingabe(txt, beimLoeschen) {
    const f = $('.c-eingabe'); f.querySelector('.txt').textContent = txt; f.classList.toggle('voll', txt.length > 0);
    const feld = f.querySelector('.feld'); feld.scrollTop = feld.scrollHeight;
    const w = beimLoeschen ? '' : txt.split(/\s/).pop(); const vw = $('.vw'); if (vw) vw.textContent = w ? (w.length > 12 ? w.slice(0, 11) + '…' : w) : '';  // V8.6: beim Löschen kein Wortvorschlag (sah aus, als käme Text zurück)
    const b = $('.c-msgs'); if (b) b.scrollTop = b.scrollHeight;
  }
  function tastatur(an) { $('[data-app=chat]').classList.toggle('tippt', an); const b = $('.c-msgs'); setTimeout(() => b.scrollTop = b.scrollHeight, 260); }

  async function tippe(text) {
    tastatur(true); await warte(450);
    let s = ''; const zeichen = Array.from(text); const A = Ton.anschlaege;
    if (Spiel.schnell || A.length < 8) {
      for (const z of zeichen) { s += z; taste(z); eingabe(s); Ton.spiele('tipp'); let d = TAKT[Math.floor(Math.random() * TAKT.length)] * 1000; if (/[ .,!?]/.test(z)) d += 60; await warte(d); }
    } else {
      // Abschnitte der echten Aufnahme: jeder Anschlag = ein Zeichen, Pausen kommen aus der Aufnahme
      const g = hGen; let i = 0;
      while (i < zeichen.length) {
        if (g !== hGen && Spiel.ABBRUCH) throw Spiel.ABBRUCH;
        const k = Math.floor(Math.random() * (A.length - 8)); const n = Math.min(zeichen.length - i, A.length - k);
        const ab = Math.max(0, A[k] - .03); if (tippKnoten) { tippKnoten.stop(); tippKnoten = null; }
        tippKnoten = Ton.tippLauf(ab, A[k + n - 1] - ab + .16);
        const t0 = Spiel.sichtZeit();
        for (let j = 0; j < n; j++) {
          const soll = (A[k + j] - ab) * 1000; const ist = Spiel.sichtZeit() - t0;
          if (soll > ist) await Spiel.sichtWarte(soll - ist); else await Spiel.sichtbar();
          if (g !== hGen) { if (tippKnoten) { tippKnoten.stop(); tippKnoten = null; } if (Spiel.ABBRUCH) throw Spiel.ABBRUCH; return; }
          s += zeichen[i + j]; taste(zeichen[i + j]); eingabe(s);
        }
        i += n; if (i < zeichen.length) await warte(200);
      }
      tippKnoten = null;
    }
    await warte(800);
  }
  async function loesche() {
    let s = $('.c-eingabe .txt').textContent;
    const arr = Array.from(s);
    while (arr.length) { arr.pop(); eingabe(arr.join(''), true); taste('⌫'); Ton.spiele('tipp', { rate: .8, vol: .55 }); await warte(70); }
  }
  const werkzeug = () => ({ warte, tastatur, taste, eingabe, tast, chat: $('[data-app=chat]'), mic: $('.mic'), text: () => $('.c-eingabe .txt').textContent, ton: (n, o) => Ton.spiele(n, o) });   // PROBE selbst
  async function sende() {
    const txt = $('.c-eingabe .txt').textContent; if (!txt) return;
    const mic = $('.mic'); mic.classList.remove('pop'); void mic.offsetWidth; mic.classList.add('pop');
    eingabe(''); tastatur(false); Ton.spiele('senden');
    const m = anhaengen({ von: 'Ich', text: txt, zeit: uhrText(), haken: 'grau1' });
    m._t = setTimeout(() => setHaken(m, 'grau2'), Spiel.schnell ? 50 : 1100);
    return m;
  }
  function setHaken(m, h) {
    if (!m) { const l = chatListe(aktChat); for (let i = l.length - 1; i >= 0; i--) if (l[i].von === 'Ich') { m = l[i]; break; } }
    if (!m) return; clearTimeout(m._t); if (h === 'blau' && istGruppe(aktChat)) h = 'grau2';   // Patrick 26.11.: in Gruppen werden die Haken nicht blau (erst, wenn alle gelesen haben)
    m.haken = h; if (m.el) { const e = m.el.querySelector('.hk'); if (e) { e.className = 'hk ' + h; e.textContent = h === 'grau1' ? '✓' : '✓✓'; } }
  }
  async function schreibt(name, sek, nimmtAuf) {
    if (app === 'liste' && warteAuf) {
      const sp = $(`.l-zeile[data-n="${warteAuf}"] .l-mitte span`); if (!sp) { await warte(sek * 1000); return; }
      const alt = sp.textContent; sp.textContent = (warteAuf === 'gruppe' || (meta[warteAuf] && meta[warteAuf].gruppe)) ? name + ' schreibt …' : 'schreibt …'; sp.classList.add('gruen');
      await warte(sek * 1000); sp.textContent = alt; sp.classList.remove('gruen'); return;
    }
    const kopf = $('.c-kopf small'); const alt = kopf.textContent;
    const gr = istGruppe(aktChat);
    kopf.textContent = nimmtAuf ? 'nimmt Audio auf …' : gr ? name + ' schreibt …' : 'schreibt …'; kopf.classList.add('gruen');
    if (nimmtAuf) { await warte(sek * 1000); kopf.textContent = alt; kopf.classList.remove('gruen'); return; }   // PROBE sprachi: wie bei WhatsApp ohne Punkte im Verlauf
    const box = $('.c-msgs'); const d = document.createElement('div');
    d.className = 'msg du tippen' + (gr ? ' gr' : '');
    d.innerHTML = (gr ? avatar(name) : '') + '<div class="blase"><span class="punkte"><i></i><i></i><i></i></span></div>';
    box.appendChild(d); box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
    await warte(sek * 1000);
    d.remove(); kopf.textContent = alt; kopf.classList.remove('gruen');
  }

  return {
    get offen() { return offen; },
    get app() { return app; },
    offene(n) { return (meta[n] || {}).ungelesen || 0; },   // PROBE zwei: wie viele Nachrichten von dieser Person noch ungelesen sind
    online(n) { onlineBei = n || null; if (offen && app === 'chat') setzeKopf(); },
    // PROBE lynnhandy: Handy einer anderen Person – eigene Chats, eigener Hintergrund, eigene Kontaktnamen; ohne Angabe wieder seins
    fremd: () => /\bvon-(lynn|lena|jonas|mia)\b/.test(el.className),   // gerade das Handy von jemand anderem (nach dem Abspann)
    besitzer(wer) {
      const b = BESITZER[wer]; Object.values(BESITZER).forEach(x => { el.classList.toggle(x.klasse, x === b); Object.keys(x.namen).forEach(k => { if (KONTAKTE[k] && KONTAKTE[k].neu) delete KONTAKTE[k]; }); }); if (b) this.reset();
      KONTAKTE.Lena.name = 'Lena 🌻'; if (b) Object.entries(b.namen).forEach(([k, v]) => { if (KONTAKTE[k]) KONTAKTE[k].name = v.name; else KONTAKTE[k] = Object.assign({ neu: true }, v); });
    },
    setGruppe(name, mitgl) { gruppe = { name, mitglieder: mitgl }; },
    aktualisiereZeit,
    appIcon(name) { return APPICON[name] || APPICON.WhatsApp; },
    zu() {
      Suche.weg(); if (!Volumen.offen) Nachbild.knips();
      hzeit.an(false); Sprachi.halt(); offen = false; Glas.sog(null); if (tippKnoten) { tippKnoten.stop(); tippKnoten = null; }
      el.classList.remove('an', 'weg'); document.getElementById('buehne').classList.remove('handyoffen');
      Serie.zu(); $('.akkuleer').className = 'akkuleer'; notifs = []; $('.sp-notifs').innerHTML = ''; $('.hhinweis').classList.remove('an'); clearTimeout($('.hhinweis').t); tastatur(false); eingabe('');
      this.klingelAus(); $('.stummtoast').classList.remove('an'); this.fotozoomWeg();
      uebergang.forEach(clearTimeout); uebergang = []; el.querySelectorAll('.app').forEach(a => a.classList.remove('wartet', 'waechst', 'schrumpft', 'drunter', 'kommt', 'weiter'));
    },
    weg() { hzeit.an(false); Sprachi.halt(); Glas.sog(null); el.classList.add('weg'); document.getElementById('buehne').classList.remove('handyoffen'); },
    her() { if (offen) { hzeit.an(true); Glas.sog(app); } el.classList.remove('weg'); if (offen) { document.getElementById('buehne').classList.add('handyoffen'); Schein.wach(); } },
    sperr() { oeffne(); zeige('sperr'); this.sperrUngelesen(); },
    merkeNachricht(titel, text, zeit) { const k = chatKey(titel); if (k) speichere(k, text, zeit); return k; },
    benachrichtigung(appName, titel, text, zeit) {
      // V8.9 (Patrick 24.11.): Meldungen bleiben auf dem Sperrbildschirm stehen, bis man sie liest (Chat öffnen) oder selbst nachschaut
      const wa = appName === 'WhatsApp'; const k = wa ? chatKey(titel) : null; if (k) titel = anzeige(k);
      if (appName === 'Nebelreich') this.appGeoeffnet(appName);   // PROBE serie: die neue Meldung ersetzt die alte
      const sichtbar = offen && !el.classList.contains('weg');
      if (wa && k && meta[k] && meta[k].stumm) { speichere(k, text || '', zeit); if (!/^\d+ neue Nachrichten$/.test(text || '')) merke(k, text || '', zeit || uhrText(), 1); if (app === 'liste' && offen) renderListe(); return; }   // V8.8 (G2): stummer Chat – kein Banner, keine Karte
      if (sichtbar && ['video', 'anruf', 'story', 'live', 'pdf', 'feed', 'karussell', 'wecker', 'notizen', 'bonus', 'balken'].includes(app)) {   // V8.8 (G13): kein App-Wechsel, nur Banner oben
        if (k) { speichere(k, text || '', zeit); merke(k, text || '', zeit || uhrText(), 1); } else if (!wa) this.meldung(appName, titel, text, zeit);
        this.hinweis(appName, titel, text || ''); return;
      }
      if (sichtbar && (app === 'chat' || app === 'liste')) {
        if (k && k === aktChat && app === 'chat') return;
        if (k) { speichere(k, text || '', zeit); merke(k, text || '', zeit || uhrText(), 1); if (app === 'liste') renderListe(); } else if (!wa) this.meldung(appName, titel, text, zeit);
        this.hinweis(appName, titel, text || ''); return;
      }
      if (!offen || app !== 'sperr') { oeffne(); zeige('sperr'); }
      this.sperrUngelesen();   // was vorher kam und noch nicht gelesen ist, steht schon da
      if (k) { speichere(k, text || '', zeit); merke(k, text || '', zeit || uhrText(), 1); } else if (!wa) this.meldung(appName, titel, text, zeit, true);
      const box = $('.sp-notifs'); const schl = appName + '|' + titel; const z = zeit || uhrText();
      const da = [...box.children].find(c => c.dataset.k === schl);
      if (da) {   // gruppiert wie Android: neue Zeile in die vorhandene Karte, Karte nach oben
        const nts = da.querySelectorAll('.nt'); const letzt = nts[nts.length - 1];
        if (text && (!letzt || letzt.textContent !== text)) { const d2 = document.createElement('div'); d2.className = 'nt neu'; d2.textContent = text; da.querySelector('.ntx').appendChild(d2); if (nts.length >= 3) nts[0].remove(); }
        da.querySelector('.nzeit').textContent = z; if (!k) da._anz = (da._anz || 1) + 1; this._zahlKarte(da, k, da._anz);
        box.prepend(da); box.scrollTop = 0; da.classList.remove('stups'); void da.offsetWidth; da.classList.add('stups'); return;
      }
      const d = this._karte(appName, titel, text ? [text] : [], z, k);
      box.prepend(d); box.scrollTop = 0; notifs.push(d);
      while (box.children.length > 12) box.lastChild.remove();
    },
    karte(app, titel, text, zeit) { return this._karte(app, titel, [text], zeit, null, 1); }, istStumm: n => !!(meta[n] && meta[n].stumm),   // PROBE ueberlauf
    _karte(appName, titel, texte, zeit, k, anzahl) {
      const ic = APPICON[appName] || ['#555', '•']; const d = document.createElement('div'); d.className = 'nk'; d.dataset.k = appName + '|' + titel;
      // V8.9 (Patrick 25.11.): runder wie One UI – App-Zeichen als abgerundetes Quadrat, Uhrzeit oben neben dem App-Namen, Anzahl rechts
      d.innerHTML = `<span class="nic${ic[2] ? ' ' + ic[2] : ''}" style="background:${ic[0]}">${ic[1]}</span><div class="ntx"><div class="napp">${esc(APPNAME[appName] || appName)}<span class="npunkt"> · </span><span class="nzeit">${zeit}</span></div><div class="nkopf"><b>${esc(titel)}</b></div>${texte.map(t => `<div class="nt">${esc(t)}</div>`).join('')}${appName === 'Wohlbefinden' ? '<div class="nsub">Digitales Wohlbefinden · Wochenbericht</div>' : ''}</div><span class="nrechts"><em class="nz"></em><span class="npf">⌄</span></span>`;
      d._anz = anzahl || texte.length; this._zahlKarte(d, k, d._anz); return d;
    },
    _zahlKarte(d, k, anzahl) { const e = d.querySelector('.nz'); if (!e) return; const n = k && meta[k] ? meta[k].ungelesen || 0 : anzahl || 0; e.textContent = n > 1 ? n : ''; d.classList.toggle('mehr', n > 1); },
    // Tippen auf eine WhatsApp-Karte beim Selbst-Nachschauen: diesen Chat lesen
    chatVonKarte(karte) { const m = (karte.dataset.k || '').match(/^WhatsApp\|(.*)$/); return m ? chatKey(m[1]) : null; },
    sperrScroll(dy) { const b = $('.sp-notifs'); const sk = el.getBoundingClientRect().height / (el.offsetHeight || 1) || 1; b.scrollTop += dy / sk; },
    async wegwischen() { const n = $('.sp-notifs .nk'); if (n) { this._wegKarte(n); n.classList.add('wisch'); await warte(500); n.remove(); } },
    _wegKarte(n) { const [a, ...t] = (n.dataset.k || '').split('|'); if (a !== 'WhatsApp') this.appGeoeffnet(a, t.join('|')); },
    // Sperrbildschirm voll: er wischt eine weg, es kommen neue nach, er wischt schneller, bis alle weg sind
    async allesWegwischen(nachschub) {
      const neu = (nachschub || []).slice(); let tempo = 520;
      while (true) {
        const n = $('.sp-notifs .nk'); if (!n) break;
        this._wegKarte(n); n.classList.add('wisch'); Ton.spiele('whoosh_kurz', { vol: .18, rate: 1.6 }); await warteZ(60, tempo); n.remove();
        if (neu.length && Math.random() < .75) { const [a, t, x] = neu.shift(); this.benachrichtigung(a, t, x); meldeBzzz({ leise: true }); await warteZ(60, 220); }
        tempo = Math.max(170, tempo * .78);
      }
      await warteZ(60, 300);
    },
    async chat(name, fix) {
      warteAuf = null;
      const schonDa = offen && app === 'chat' && aktChat === name && !el.classList.contains('weg');
      // ⚑11/Philip 29.11.: vom Sperrbildschirm (Meldung angetippt) direkt in den Chat – nicht über Homescreen und Liste
      if (offen && app === 'sperr' && !schonDa) { fix = true; direktVonSperr = true; }
      oeffne(); $('.hhinweis').classList.remove('an');
      if (fix && !schonDa) { const z = $(`.l-zeile[data-n="${name}"]`); if (z) { z.classList.add('druck'); await warte(140); } }
      else if (!schonDa) {
        if (app === 'chat') { const z = $('.c-kopf .zur'); z.classList.add('druck'); await warte(180); z.classList.remove('druck'); }
        tastatur(false); renderListe(name); const ud = zeige('liste'); await warte(520 + ud);
        let zeile = $(`.l-zeile[data-n="${name}"]`);
        if (!zeile) {
          const s = $('.l-suche'); s.classList.add('aktiv'); s.textContent = '🔍  ';
          await warte(300);
          for (const ch of anzeige(name)) { s.textContent += ch; Ton.spiele('tipp', { vol: .5 }); await warte(150); }
          const info = (KONTAKTE[name] && KONTAKTE[name].info) || '';
          $('.l-zeilen').innerHTML = `<div class="l-treffer">Kontakte</div><div class="l-zeile" data-n="${name}">${avatar(name)}<div class="l-mitte"><b>${esc(anzeige(name))}</b><span>${esc(info)}</span></div></div>`;
          await warte(600); zeile = $(`.l-zeile[data-n="${name}"]`);
        }
        if (zeile) { zeile.classList.add('druck'); await warte(260); }
        const s2 = $('.l-suche'); s2.classList.remove('aktiv'); s2.innerHTML = '<svg viewBox="0 0 24 24" class="ico o lupe"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20"/></svg><span class="l-st">Meta AI fragen oder suchen</span>';
      }
      aktChat = name; if (meta[name]) meta[name].ungelesen = 0;
      zeige('chat'); setzeKopf(); renderChat(); eingabe(''); tastatur(false);
    },
    liste() { oeffne(); renderListe(); zeige('liste'); },
    // Patrick 27.11.: beim Selbst-Nachschauen – Homescreen, von dort WhatsApp oder Instagram öffnen; Insta-Meldung antippen = Story dieser Person (sonst Feed)
    home() { oeffne(); homeZahlen(); zeige('home'); },
    instaVonKarte(karte) { const m = (karte.dataset.k || '').match(/^Instagram\|(.*)$/); return m ? m[1] : null; },
    // Philip 29.11.: beim Selbst-Nachschauen eine Story über den Ring öffnen; rechts tippen = weiter, links = zurück (über alle Storys der Leiste)
    storySelbst(name) {
      const liste = []; (this._storyLeiste || Object.keys(storyListe)).forEach(n => (storyListe[n] || []).forEach((st, i) => liste.push([n, i])));
      const k = liste.findIndex(x => x[0] === name); if (k < 0) return; this._blaetterListe = liste; this._blaetterPos = k; this._zeigeBlaettern();
    },
    _zeigeBlaettern() { const [n, i] = this._blaetterListe[this._blaetterPos]; const st = storyListe[n][i]; this._selbstBlaettern = true; direktVonSperr = app === 'story'; this.story(n, st[0], 6, st[1], st[2], st[3]); this._selbstBlaettern = false; },
    storyBlaettern(rechts) {
      if (!this._blaetterListe) { if (rechts) this.feed(true); return; }
      this._blaetterPos += rechts ? 1 : -1;
      if (this._blaetterPos < 0) this._blaetterPos = 0;
      if (this._blaetterPos >= this._blaetterListe.length) { this._blaetterListe = null; this.feed(true); return; }
      this._zeigeBlaettern();
    },
    selbstInsta(titel) { const a = titel && storyArchiv[titel]; if (a) this.story(titel, a[0], 6, a[1], a[2], a[3]); else this.feed(true); },
    // V8.7: ungelesene Nachrichten in einem (stummen) Chat, ohne Ton und ohne Benachrichtigung
    ungelesen(n, zahl, vorschau) { const m = meta[n] || (meta[n] = { ungelesen: 0 }); m.ungelesen = zahl; m.vorschau = vorschau; m.zeit = uhrText(); m.tagIdx = heute(); m.n = ++zaehler; },
    // V8.6: Handy-Knopf – einen Chat nur ansehen (nichts schreiben). Zeigt den Verlauf bis jetzt; ungelesene Nachricht,
    // die bisher nur in der Liste stand, wird als letzte Blase gezeigt. Danach wird der Story-Chat wiederhergestellt.
    lesen(n) {
      if (this._lesenAlt === undefined) this._lesenAlt = aktChat;
      aktChat = n; setzeKopf(); tastatur(false);
      const box = $('.c-msgs'); box.innerHTML = ''; box.classList.add('sofort'); clearTimeout(this._sofortT); this._sofortT = setTimeout(() => box.classList.remove('sofort'), 400);   // V9.1 (A18): beim Nachschauen sofort da, keine Einblend-Animation
      const orig = chatListe(n); const m0 = meta[n];
      if (m0 && m0.ungelesen && m0.vorschau) {
        const letzte = orig[orig.length - 1]; const vtxt = m0.vorschau;
        if (!letzte || vorschauVon(letzte) !== vtxt) {
          const g = istGruppe(n) && vtxt.match(/^([^:]{1,20}):\s(.*)$/);
          orig.push({ von: g ? g[1] : n, text: g ? g[2] : vtxt, zeit: m0.zeit || '', tagIdx: m0.tagIdx });   // V8.9: bleibt im Chat, auch wenn man ihn später wieder öffnet
        }
      }
      // V8.9: gelesen = Zahl weg. Haken bleiben, wie die Story sie setzt (blau wird erst, wenn der andere liest)
      if (m0) m0.ungelesen = 0;
      const liste = orig.map(m => Object.assign({}, m));
      let vorher = null, tag = null;
      if (!liste.length) box.insertAdjacentHTML('beforeend', '<div class="c-system">🔒 Nachrichten und Anrufe sind Ende-zu-Ende-verschlüsselt. Niemand außerhalb dieses Chats kann sie lesen.</div>');
      liste.forEach(m => { const t = tagVon(m); if (t !== tag) { box.insertAdjacentHTML('beforeend', `<div class="c-tag"><span>${esc(t)}</span></div>`); tag = t; vorher = null; } box.appendChild(bubble(m, vorher)); vorher = m; });
      box.querySelectorAll('.blase').forEach(b => b.style.animation = 'none');   // 30.11. (Philip, Video): wenn nach 400 ms .sofort wegfällt, startete die Blasen-Animation neu → Blase verschwand und sprang nach vorne
      zeige('chat'); box.scrollTop = box.scrollHeight;
    },
    lesenZuListe() { renderListe(); zeige('liste'); },
    lesenZu() { if (this._lesenAlt !== undefined) { aktChat = this._lesenAlt; this._lesenAlt = undefined; if (aktChat) { setzeKopf(); renderChat(); } } },
    // Chat „vormerken“: in der Liste warten, bis jemand schreibt (bei neuen Chats direkt rein)
    async vorChat(name) {
      if (offen && app === 'chat' && aktChat === name && !el.classList.contains('weg')) return;
      // Philip 28.11. (⚑11): vom Homescreen immer erst die WhatsApp-Chatliste, dann der Chat – auch bei einem neuen Chat
      if (offen && app === 'sperr') { await warte(380); return this.chat(name, true); }   // Patrick 28.11.: Meldung am Sperrbildschirm antippen → direkt in den Chat, nicht erst Liste/Homescreen
      oeffne(); $('.hhinweis').classList.remove('an');
      if (app === 'chat') { const z = $('.c-kopf .zur'); z.classList.add('druck'); await warte(180); z.classList.remove('druck'); }
      tastatur(false); renderListe(); zeige('liste'); warteAuf = name; await warte(300);
    },
    async rein() { if (app === 'liste' && warteAuf) { await warteZ(20, 700 + Math.random() * 600); await this.chat(warteAuf, true); } },
    // Kernmoment: jemand tippt, hört auf, nichts kommt, tippt nochmal
    async zoegern(name) {
      await schreibt(name, 2.6); await warteZ(20, 3200); await schreibt(name, 1.4); await warteZ(20, 2600); await schreibt(name, 2.2);
    },
    // Umfrage im Gruppenchat (Pizza)
    async umfrage(frage, optionen) {
      await this.rein();
      const m = anhaengen({ von: 'Jonas', text: frage, zeit: uhrText(), typ: 'umfrage' });
      const d = document.createElement('div'); d.className = 'umfrage';
      d.innerHTML = `<b>${esc(frage)}</b>` + optionen.map((o, i) => `<div class="uo" data-i="${i}"><span class="ukreis"></span><span class="utext">${esc(o)}</span><span class="uzahl">0</span><div class="ubalken"><i></i></div><div class="uavs"></div></div>`).join('');
      const bl = m.el ? m.el.querySelector('.blase') : null; if (bl) { bl.innerHTML = ''; bl.appendChild(d); bl.classList.add('ublase'); }
      this._umfrage = { d, n: optionen.map(() => 0), avs: optionen.map(() => []) };
      $('.c-msgs').scrollTop = 1e6; await warteZ(20, 600);
    },
    async stimme(i, wer) {
      const u = this._umfrage; if (!u) return; u.n[i]++; if (wer) u.avs[i].push(wer);
      const ges = u.n.reduce((a, b) => a + b, 0);
      u.d.querySelectorAll('.uo').forEach((o, k) => { o.querySelector('.uzahl').textContent = u.n[k]; o.querySelector('.ubalken i').style.width = (u.n[k] / Math.max(ges, 1) * 100) + '%'; o.querySelector('.uavs').innerHTML = u.avs[k].map(n => avatar(n)).join(''); });
      if (wer === 'Ich') { const o = u.d.querySelectorAll('.uo')[i]; o.classList.add('meine'); Ton.spiele('tipp'); }
      else Ton.spiele('tipp', { vol: .35, rate: 1.4 });
      await warteZ(20, wer === 'Ich' ? 500 : 650 + Math.random() * 500);
    },
    // Lena ist live: wackeliges Partybild, Zuschauer, Kommentare laufen hoch
    async live(code, zuschauer) {
      const bild = await this._vor(code); oeffne(); zeige('live'); const l = $('[data-app=live]'); this.appGeoeffnet('Instagram', 'lena.xo');
      l.querySelector('.lv-bild').replaceChildren(...bild); l.querySelector('.lv-k').innerHTML = '';
      l.querySelector('.lv-z b').textContent = zuschauer; this._live = { z: +zuschauer };
      await warteZ(20, 900);
    },
    async liveDrehen(code) { const b = $('[data-app=live] .lv-bild'), bild = this._vor(code); b.classList.add('dreht'); Ton.spiele('whoosh_kurz', { vol: .25 }); await warteZ(60, 260); b.replaceChildren(...await bild); await warteZ(60, 40); b.classList.remove('dreht'); await warteZ(60, 500); },
    // V8.8 (7b B): Lena spricht ins Live – zwei Bilder wechseln wie beim Reden
    // W05 (Patrick 28.11., „Zu schnelle Mundbewegungen bei Lena, ganz langsam“): Mund wechselt alle 0,64 s (vorher 0,28 s) und blendet weich über
    LIVE_MUND_MS: 640,
    // B25 (Philip 28.11.): Live-Bild weich wechseln statt springen; danach SEK stehen lassen
    async liveBild(code, sek) {
      const el2 = $('[data-app=live] .lv-bild'); const [n] = await this._vor(code), alt = [...el2.children]; if (!n) return; n.style.opacity = '0'; n.style.transition = 'opacity .45s ease'; el2.appendChild(n); void n.offsetWidth; n.style.opacity = '1';
      await warteZ(20, 480); alt.forEach(x => x.remove()); n.dataset.code = code; if (sek) await warteZ(20, sek * 1000);
    },
    async liveSprich(a, b, sek) {
      { const e0 = $('[data-app=live] .lv-bild').firstElementChild; if (e0 && e0.dataset.code !== a && $('[data-app=live] .lv-bild').children.length === 1) await this.liveBild(a); }
      const el2 = $('[data-app=live] .lv-bild'); el2.replaceChildren(...await this._vor(a), ...await this._vor(b));
      const ob = el2.lastElementChild; if (ob) { ob.style.transition = 'opacity .24s ease'; ob.style.opacity = '0'; }
      const n = Math.max(2, Math.round((sek || 2) * 1000 / this.LIVE_MUND_MS));
      for (let i = 0; i < n; i++) { if (ob) ob.style.opacity = i % 2 ? '1' : '0'; await warteZ(20, this.LIVE_MUND_MS); }
      if (ob) ob.style.opacity = '1';
    },
    async liveKommentar(name, text) {
      const k = $('[data-app=live] .lv-k'); const d = document.createElement('div'); d.className = 'lvk'; d.innerHTML = `<b>${esc(name)}</b> ${esc(text)}`;
      k.appendChild(d); while (k.children.length > 6) k.firstChild.remove();
      if (this._live && Math.random() < .5) { this._live.z++; $('[data-app=live] .lv-z b').textContent = this._live.z; }
      await warteZ(20, 700 + Math.random() * 500);
    },
    async liveEingabe(text) { const f = $('[data-app=live] .lv-feld'); f.textContent = ''; for (const ch of text) { f.textContent += ch; Ton.spiele('tipp'); await warteZ(20, 110); } },
    async liveSenden() { const f = $('[data-app=live] .lv-feld'); const t = f.textContent; f.textContent = 'Kommentieren …'; Ton.spiele('senden'); await this.liveKommentar('ich', t); },
    async liveLoeschen() { const f = $('[data-app=live] .lv-feld'); while (f.textContent.length) { f.textContent = f.textContent.slice(0, -1); Ton.spiele('tipp', { rate: .8, vol: .5 }); await warteZ(20, 60); } f.textContent = 'Kommentieren …'; },
    async geier(von, vorschau, lang) {
      const n = warteAuf;
      await warteZ(20, 1100 + Math.random() * 1300);
      // manchmal kommt die Nachricht einfach, ohne dass man das Tippen gesehen hat
      if (Math.random() < .2) await warteZ(20, lang * 700);
      else if (lang > 2.5 && Math.random() < .35) { await schreibt(von, lang * .45); await warteZ(20, 1100 + Math.random() * 900); await schreibt(von, lang * .6); }
      else await schreibt(von, lang);
      merke(n, ((n === 'gruppe' || (meta[n] && meta[n].gruppe)) ? von + ': ' : '') + vorschau, uhrText(), 1); renderListe(); if (!(meta[n] && meta[n].stumm)) meldeBzzz();
      const z = $(`.l-zeile[data-n="${n}"]`); if (z) { z.classList.remove('neuda'); void z.offsetWidth; z.classList.add('neuda'); }
      await warteZ(20, 1300 + Math.random() * 1100); await this.chat(n, true);
    },
    // älterer Verlauf (vor Spielbeginn)
    alt(name, tag, zeit, von, text) {
      if (name === gruppe.name) name = 'gruppe';
      const g = von !== 'Ich' && von !== name && name !== 'gruppe';
      const m = meta[name] || (meta[name] = { ungelesen: 0 }); if (g) m.gruppe = true; if (name === 'Jonas') m.pin = true;
      // V8.8 (G14): unbekannte Tage (z. B. „12. Juli“, „02.12.“) bleiben so stehen, wie sie im Skript stehen
      const bek = TAG_AUS_TEXT[tag] != null; const ti = tag === 'Heute' ? heute() : bek ? TAG_AUS_TEXT[tag] : -30;   // Sonntagnacht 29.11.: „Heute“ = Tag der Spieluhr (freitags wie bisher 0)
      chatListe(name).push({ von, text, zeit, tag, tagIdx: ti, tagText: bek ? null : tag, haken: von === 'Ich' ? ((g || name === 'gruppe') ? 'grau2' : 'blau') : null });
      merke(name, (von === 'Ich' ? ((g || name === 'gruppe') ? '✓✓ Du: ' : '✓✓ ') : ((g || name === 'gruppe') ? von + ': ' : '')) + text, zeit, 0, ti); meta[name].tagText = bek ? null : tag;
    },
    dm(name) { direktVonSperr = true; oeffne(); $('.hhinweis').classList.remove('an'); this.appGeoeffnet('Instagram', name); warteAuf = null; aktChat = name; zeige('chat'); setzeKopf(); renderChat(); eingabe(''); tastatur(false); },   // PROBE neid
    gruppeOeffnen() { return this.chat('gruppe'); },
    async nachricht(von, text, sofort, nachBzzz) {
      let schonGewartet = false;
      if (nachBzzz) sofort = true;   // V8.9 / Philip 28.11. (⚑13): Handy hat gerade vibriert → die Nachricht ist schon da, wenn er reinschaut (kein Tippen, kein zweiter Ton)
      { const ziel = app === 'liste' && warteAuf ? warteAuf : app === 'chat' ? aktChat : von; const h = heute();
        const dup = chatListe(ziel).find(x => x.vorab && x.von === von && x.text === text && x.tagIdx === h); if (dup) { dup.vorab = false;   // V8.8 (G3): kam schon als Benachrichtigung – nicht doppelt
          if (app === 'liste' && warteAuf) await this.chat(warteAuf, true); else if (app !== 'chat') await this.chat(von); else renderChat();
          if (meta[aktChat]) meta[aktChat].ungelesen = 0; await warte(450); return; } }
      if (app === 'liste' && warteAuf && !sofort) { await this.geier(von, text, Math.min(4.5, 1.1 + text.length * .05)); schonGewartet = true; }
      if (app === 'liste' && warteAuf) { const n = warteAuf; merke(n, ((n === 'gruppe' || (meta[n] && meta[n].gruppe)) ? von + ': ' : '') + text, uhrText(), 1); renderListe(); if (!schonGewartet && !nachBzzz && !(meta[n] && meta[n].stumm)) meldeBzzz(); await warteZ(20, nachBzzz ? 650 : 1100 + Math.random() * 700); await this.chat(n, true); schonGewartet = true; }
      if (app !== 'chat') await this.chat(von);
      if (!sofort && !schonGewartet) {
        const offeneHaken = chatListe(aktChat).filter(x => x.von === 'Ich' && x.haken !== 'blau');
        if (offeneHaken.length) { await warteZ(20, 1200 + Math.random() * 1200); offeneHaken.forEach(x => setHaken(x, 'blau')); eilAn(); await warteZ(20, 900 + Math.random() * 700); }
        else { eilAn(); await warteZ(20, 800 + Math.random() * 900); }
        const lang = Math.min(4.5, 1.1 + text.length * .05);
        if (text.length > 18 && Math.random() < .35) { await schreibt(von, lang * .45); await warte(700 + Math.random() * 700); await schreibt(von, lang * .65); }
        else await schreibt(von, lang);
        eilAus();
      }
      const m = anhaengen({ von, text, zeit: uhrText() });
      /* Patrick 26.11. (A14): kein Mini-Ton mehr im offenen Chat */   // V8.8 (G2): offener Chat vibriert nicht
      // Antwort → eigene Nachrichten blau
      chatListe(aktChat).forEach(x => { if (x.von === 'Ich' && x.haken !== 'blau') setHaken(x, 'blau'); });
      
      await warte(450);
    },
    async ich(text, haken) { await this.rein(); if (app !== 'chat') return; anhaengen({ von: 'Ich', text, zeit: uhrText(), haken: haken || 'grau2' }); },
    async foto(code, von, typ = 'foto', klotz = '') { const da = this._vor(code); if (app === 'liste' && warteAuf) await this.geier(von, typ === 'video' ? '🎥 Video' : '📷 Foto', 1.3); else { if (app !== 'chat') await this.chat('gruppe'); eilAn(); await warte(400); await schreibt(von, 1.3); eilAus(); }
      // V8.8: der Platzhalter aus der Benachrichtigung („🎥 Video“) wird durch das echte Foto/Video ersetzt
      { const l = chatListe(aktChat); const i = l.findIndex(x => x.vorab && x.von === von && /^(📷|🎥)/.test(x.text)); if (i >= 0) { const alt = l.splice(i, 1)[0]; if (alt.el) alt.el.remove(); } }
      await da; anhaengen({ von, typ, bild: code, klotz, zeit: uhrText() });  await warte(500); },   // PROBE volumen: klotz = grob, noch nicht geladen
    geladen() { let neu = false; chatListe('gruppe').forEach(m => { if (m.klotz) { m.klotz = ''; neu = true; } }); return neu; },   // PROBE volumen: ab jetzt steht das Foto auch im Chat scharf da
    // PROBE sprachi: Sprachnachricht kommt an; fertig wird gerufen, wenn sie ganz gelaufen ist. Gibt die Nachricht zurück (lang = gehörte Sekunden)
    async sprachi(von, dauer, ton, fertig) { if (app !== 'chat') await this.chat(von); await warte(500); await schreibt(von, 3.2, true); const m = { von, typ: 'sprachi', text: '', dauer, ton, fertig, zeit: uhrText() }; anhaengen(m); await warte(400); return m; },
    eile() { if (!eil.los) return; eil.flott = true; const r = eil.los; eil.los = null; const k = $('.c-runter'); k.classList.remove('druck'); void k.offsetWidth; k.classList.add('druck'); r(); },   // PROBE eilig
    chatTipp(ziel) { return app === 'chat' && Sprachi.tipp(ziel, chatListe(aktChat)); },
    // PROBE reaktion: an der letzten Nachricht im offenen Chat (nr = vorletzte usw.)
    reaktion(paare, nr = 1) { if (app !== 'chat') return; const g = hGen, l = chatListe(aktChat); Sprachi.reagiere(l[l.length - nr], paare, () => g === hGen); },
    async fotozoom() {
      const f = [...el.querySelectorAll('.mfoto')].pop(); if (!f) return; const r = f.cloneNode(true); r.className = 'fotogross'; $('.screen').appendChild(r);
      // Zoom-Ziel aus der Bildliste (z. B. Lynn hinten in der Küche), damit der Ausschnitt im Hochformat auf ihr liegt
      const im = r.querySelector('img'); const m = im && (im.getAttribute('src') || '').match(/img\/([^./]+)\.webp/); const z = m && typeof BILDER !== 'undefined' && BILDER[m[1]] && BILDER[m[1]].zoom;
      if (z && r.firstElementChild) { const p = `${z[0] * 100}% ${z[1] * 100}%`; r.firstElementChild.style.objectPosition = p; r.firstElementChild.style.transformOrigin = p; }
      // Fokus ziehen: scharfe Fassung liegt deckungsgleich darüber und blendet während des Zooms ein
      const sch = z && BILDER[m[1]].scharf && BILDER[BILDER[m[1]].scharf];
      if (sch) { const s2 = document.createElement('img'); s2.className = 'fz-scharf'; s2.src = sch.datei; s2.alt = ''; s2.style.objectPosition = s2.style.transformOrigin = `${z[0] * 100}% ${z[1] * 100}%`; r.appendChild(s2); }
      await warte(30); r.classList.add('an'); await warte(1200); r.classList.add('zoom');
      if (sch) setTimeout(() => r.classList.add('fokus'), 1700);
    },
    // V8.9 (Patrick 24.11.): „214 neue Nachrichten“ – Trenner wie WhatsApp und sichtbar viele Nachrichten, die durchrauschen (nur Fotos, Videos, Emojis, Sprachnachrichten)
    zeigeZeit(t) { $('.szeit').textContent = t; },   // PROBE vormittag: die Uhr im Handy zählt mit
    async flut(n, los) {
      await this.rein(); if (app !== 'chat') return; if (los) los(); const box = $('.c-msgs');
      box.insertAdjacentHTML('beforeend', `<div class="c-ungelesen"><span>${n} ungelesene Nachrichten</span></div>`);
      const LEUTE = ['Mia', 'Jonas', 'Tim', 'Lena', 'Ben', 'Sophie', 'Max', 'Leo'];
      const FUELL = [['f', 'N32a'], ['t', '😂😂😂'], ['t', '🔥🔥🔥'], ['f', 'N32c'], ['t', '🎤 Sprachnachricht (0:14)'], ['t', '😭😭'], ['f', 'TORTE'], ['t', '🎉🎉'], ['v', 'N32b'], ['t', '💀'], ['f', 'N32d'], ['t', '😂'], ['f', 'A1'], ['t', '🙈'], ['t', '🥳🥳🥳'], ['f', 'B12A'], ['t', '😭😭😭'], ['t', '🎤 Sprachnachricht (0:31)'], ['t', '❤️'], ['t', '🍕'], ['f', 'FEUER'], ['t', '😂😂']];
      const zahl = Math.min(30, n);
      // 24.12.: die Flut fing immer um 00:10 an, auch wenn darüber schon Nachrichten von 00:50 oder 01:30 standen → Uhrzeiten sprangen beim Hochscrollen zurück
      const letzte = (chats[aktChat] || []).filter(m => m.tagIdx === heute()).map(m => (m.zeit || '').split(':')).filter(z => z.length === 2).map(z => +z[0] * 60 + +z[1]).filter(z => z < 330).pop();
      const start = letzte == null ? 10 : letzte + 2;
      for (let i = 0; i < zahl; i++) {
        const [typ, x] = FUELL[i % FUELL.length]; const von = LEUTE[(i * 3 + 1) % LEUTE.length];
        const min = start + Math.round(i * ((340 - start) / zahl)); const zeit = String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0');
        const fm = typ === 't' ? { von, text: x, zeit } : { von, typ: typ === 'v' ? 'video' : 'foto', bild: x, zeit }; if (Probe.an('reaktion') && (typ !== 't' || i % 5 === 1)) fm.reakt = [[['😂', '❤️', '🔥', '😭'][i % 4], 1 + (i * 7) % 5]];   // PROBE reaktion
        anhaengen(fm);
        box.scrollTop = box.scrollHeight;
        await warteZ(10, Math.max(45, 150 - i * 5));
      }
      if (meta[aktChat]) meta[aktChat].ungelesen = 0;
      await warte(300);
    },
    // PROBE suche: die letzten Fotos im Chat groß ziehen und sich darauf suchen
    async suche() { if (app === 'chat' && !Spiel.schnell) await Suche.zeige($('.screen'), chatListe(aktChat).filter(m => m.typ === 'foto'), warte); },
    async sucheZu() { await Suche.zu(warte); },
    fotozoomWeg() { el.querySelectorAll('.fotogross').forEach(e => e.remove()); },
    // Philip 29.11.: Foto im Chat antippen = groß (ganzes Bild), nochmal tippen = zurück
    fotoGross(f) { const r = f.cloneNode(true); r.className = 'fotogross selbst'; $('.screen').appendChild(r); requestAnimationFrame(() => r.classList.add('an')); },
    get fotoOffen() { return !!el.querySelector('.fotogross.selbst'); },
    fotoGrossZu() { el.querySelectorAll('.fotogross.selbst').forEach(e => { e.classList.remove('an'); setTimeout(() => e.remove(), 400); }); },
    // Philip 29.11.: Insta-Feed selbst scrollen (Mausrad oder Wischen); das automatische Scrollen hält dann an
    feedZiehen(dy) {
      const r = $('.f-rolle'); const f = $('.ig-fenster'); if (!r || !f || app !== 'feed') return;
      const sk = el.getBoundingClientRect().height / (el.offsetHeight || 1) || 1;
      if (this._feedY == null) { const m = new DOMMatrix(getComputedStyle(r).transform); this._feedY = m.m42; r.classList.remove('rollt'); }
      const max = Math.max(0, r.scrollHeight - f.clientHeight);
      this._feedY = Math.min(0, Math.max(-max, this._feedY + dy / sk)); r.style.transform = `translateY(${this._feedY}px)`;
    },
    // PROBE selbst: der Spieler tippt mit dem eigenen Daumen (selbst.js)
    async tippeUndSende(text) { await this.rein(); if (app !== 'chat') return; if (Selbst.dran()) await Selbst.tippe(text, werkzeug(), true); else await tippe(text); return sende(); },
    tippe, sende, loesche,
    async eintippen(text) { await tippe(text); },
    async abschicken() { await sende(); },
    async tippeUndLoesche(text) { await this.rein(); if (app !== 'chat') return; await tippe(text); await warte(900); await loesche(); await warte(400); tastatur(false); },   // V8.9: tippt, überlegt, löscht alles – nichts wird gesendet
    async wegloeschen() { await loesche(); await warte(400); tastatur(false); },
    async entwurf(text) { await this.rein(); if (Selbst.dran()) { await Selbst.tippe(text, werkzeug(), false); await Selbst.loesche(werkzeug()); } else { await tippe(text); await warte(900); await loesche(); } await warte(500); tastatur(false); },
    schreibt,
    haken(h) { setHaken(null, h); },
    // ---- Anruf ----
    anruf(name) {
      oeffne(); zeige('anruf'); const a = $('[data-app=anruf]'); a.className = 'app an klingeln';
      $('.a-name').textContent = name; $('.a-sub').textContent = 'Eingehender Anruf'; $('.a-av').outerHTML = avatar(name).replace('class="av"', 'class="av a-av"');
      klingelt = true; Ton.loop('klingel', true);
    },
    anrufAn() {
      this.klingelAus(); const a = $('[data-app=anruf]'); a.classList.remove('klingeln'); a.classList.add('verbunden');
      let s = 0; $('.a-sub').textContent = '00:00'; callTimer = setInterval(() => { s++; $('.a-sub').textContent = '00:' + String(s).padStart(2, '0'); }, 1000);
    },
    async anrufEnde(abgelehnt) {
      this.klingelAus(); clearInterval(callTimer); const a = $('[data-app=anruf]'); a.classList.remove('klingeln', 'verbunden');
      $('.a-sub').textContent = abgelehnt ? 'Abgelehnt' : 'Anruf beendet'; Ton.spiele('klick'); await warte(900);
    },
    klingelAus() { if (klingelt) { Ton.loop('klingel', false); klingelt = false; } clearInterval(callTimer); },
    // ---- Story ----
    // N61 (26.12.): Das Bild erst auspacken, dann die Story öffnen. Sonst war sie die ersten 0,1 s schwarz
    // wie bereit(), gibt die fertig ausgepackten Bilder aber gleich zurück (Lenas Live)
    async _vor(code) { const d = document.createElement('div'), g = hGen; d.innerHTML = Spiel.bildHTML(code, true); const i = d.querySelector('img'); if (i && i.decode && !Spiel.schnell) { await Promise.race([i.decode().catch(() => { }), new Promise(r => setTimeout(r, 700))]); if (g !== hGen && Spiel.ABBRUCH) throw Spiel.ABBRUCH; } return [...d.children]; },
    async bereit(code) { const d = document.createElement('div'); d.innerHTML = Spiel.bildHTML(code, true); const i = d.querySelector('img'); if (i && i.decode) await Promise.race([i.decode().catch(() => { }), new Promise(r => setTimeout(r, 700))]); this._bereit = { code, d }; },
    _bild(sb, code) { const b = this._bereit; this._bereit = null; if (b && b.code === code) sb.replaceChildren(...b.d.childNodes); else sb.innerHTML = Spiel.bildHTML(code, true); },
    async story(name, code, dauer = 5, zeit = null, aufrufe = null, text = null) {
      const rueck = name === 'Rückblick'; $('[data-app=story]').classList.toggle('rueck', rueck);   // PROBE erinnerung: Rückblick aus der Fotos-App, keine Insta-Story
      if (!rueck) storyArchiv[name] = [code, zeit, aufrufe, text];
      if (!rueck && !this._selbstBlaettern) { const l = storyListe[name] || (storyListe[name] = []); if (!l.some(x => x[0] === code)) l.push([code, zeit, aufrufe, text]); }
      storyGesehen.add(name);
      // Philip 29.11. (⚑2): Story-Meldung (Sperrbildschirm oder Banner oben) angetippt → direkt in die Story, nicht über Homescreen/Insta
      { const lh = this._letzterHinweis; if ((offen && app === 'sperr') || (lh && lh.k === 'Instagram|' + name && performance.now() - lh.t < 20000)) direktVonSperr = true; this._letzterHinweis = null; }
      oeffne(); zeige('story'); const s = $('[data-app=story]'); this.appGeoeffnet(rueck ? 'Galerie' : 'Instagram', name);
      { const h = s.querySelector('.st-fuss span'); if (h) { h.textContent = '♡'; h.classList.remove('rot'); } }   // V8.9: Herz bei jeder neuen Story wieder leer
      s.querySelector('.st-name').textContent = name; { const sb = s.querySelector('.st-bild'); this._bild(sb, code); if (text) sb.insertAdjacentHTML('beforeend', `<div class="st-text st-text-story">${esc(text)}</div>`); }   // V8.8: Text auf der Story
      // Querformat-Foto in der Story ganz zeigen (wie Instagram: Bild über die Breite, Farbverlauf dahinter), z. B. das Gruppenfoto N27
      s.querySelector('.st-bild').classList.toggle('ganz', !!(typeof BILDER !== 'undefined' && BILDER[code] && BILDER[code].story === 'ganz'));
      s.querySelector('.av').outerHTML = `<span class="av" style="background:${name.includes('lena') ? '#e0558e' : name.includes('lynn') ? '#3d4a66' : name.includes('mia') ? '#9b6ad8' : name.includes('tim') ? '#22a39a' : `hsl(${[...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 0)},38%,42%)`}">${name.replace(/[^a-z]/i, '')[0].toUpperCase()}</span>`;
      s.querySelector('.st-zeit').textContent = zeit || (name === 'lynn' ? '9 Std.' : (Math.floor(Math.random() * 40) + 3) + ' Min.');
      s.classList.toggle('aufrufe', aufrufe != null && aufrufe !== ''); if (aufrufe) s.querySelector('.st-views b').textContent = aufrufe;
      s.classList.remove('post'); const b = s.querySelector('.st-balken i'); b.style.transition = 'none'; b.style.width = '0'; void b.offsetWidth;
      b.style.transition = `width ${dauer * (Spiel.schnell ? .15 : 1)}s linear`; b.style.width = '100%'; displayFarbe();
    },
    post(code, text) {
      oeffne(); zeige('story'); const s = $('[data-app=story]'); s.classList.add('post'); s.classList.remove('rueck'); s.classList.remove('aufrufe'); s.querySelector('.st-bild').classList.remove('ganz');
      const h = s.querySelector('.st-fuss span'); if (h) { h.textContent = '♡'; h.classList.remove('rot'); }
      const b = s.querySelector('.st-balken i'); if (b) { b.style.transition = 'none'; b.style.width = '100%'; }
      s.querySelector('.av').outerHTML = '<span class="av" style="background:#3a4660;font-size:21px">Du</span>';
      s.querySelector('.st-name').textContent = 'Deine Story'; s.querySelector('.st-zeit').textContent = 'Gerade eben';
      { const sb = s.querySelector('.st-bild'); this._bild(sb, code); sb.insertAdjacentHTML('beforeend', `<div class="st-text">${esc(text)}</div>`); }
      s.querySelector('.st-views b').textContent = '0'; displayFarbe();
    },
    aufrufe(n) { const b = $('.st-views b'); b.textContent = n; b.parentNode.classList.remove('pop'); void b.offsetWidth; b.parentNode.classList.add('pop'); },
    hinweis(appName, titel, text) {
      this._letzterHinweis = { k: appName + '|' + titel, t: performance.now() };
      const h = $('.hhinweis'); h.querySelector('b').textContent = titel; h.querySelector('.h-x').textContent = text;
      { const ic = APPICON[appName] || APPICON.WhatsApp; const hi = h.querySelector('.h-ic'); hi.style.background = ic[0]; hi.className = 'h-ic' + (ic[2] ? ' ' + ic[2] : ''); hi.innerHTML = ic[1]; }
      h.classList.remove('an'); void h.offsetWidth; h.classList.add('an'); meldeBzzz(); clearTimeout(h.t); h.t = setTimeout(() => h.classList.remove('an'), 3500);
    },
    notizen() { oeffne(); zeige('notizen'); },
    // Weg B: neue Notiz, Zeile für Zeile getippt (mit echtem Tipp-Ton), dann 8 → 9
    async notizNeu(titel) {
      oeffne(); zeige('notizen'); const ti = $('.n-titel'), li = $('.n-liste');
      ti.innerHTML = '<span class="n-t"></span><i class="cursor"></i>'; li.innerHTML = ''; await warte(500);
      const t = ti.querySelector('.n-t'); let s = '';
      for (const z of titel) { s += z; t.textContent = s; Ton.spiele('tipp'); await warteZ(2, 95 + Math.random() * 60); }
      await warte(400);
      // letztes Wort als Datum-Feld, damit es am Sonntag umgeschrieben werden kann
      const i = titel.lastIndexOf(' '); if (i > 0) ti.innerHTML = `${titel.slice(0, i)} <span class="n-tag">${titel.slice(i + 1)}</span><i class="cursor"></i>`;
    },
    async notizZeile(text) {
      const li = $('.n-liste'); const d = document.createElement('div'); d.textContent = '☐ '; li.appendChild(d); let s = '☐ ';
      for (const z of text) { s += z; d.textContent = s; Ton.spiele('tipp'); await warteZ(2, 80 + Math.random() * 70); }
      await warteZ(10, 550);
    },
    async notizFix(alt, neu) {
      const d = [...$('.n-liste').children].find(x => x.textContent.includes(alt)); if (!d) return;
      let s = d.textContent; const i = s.indexOf(alt), ende = s.slice(i + alt.length);
      // nur die Stelle, die sich unterscheidet: „8:00“ → „9:00“
      let k = 0; while (k < alt.length && alt[k] === neu[k]) k++;
      const vorn = s.slice(0, i) + alt.slice(0, k); let mitte = alt.slice(k);
      while (mitte.length) { mitte = mitte.slice(0, -1); d.textContent = vorn + mitte + ende; Ton.spiele('tipp', { rate: .8, vol: .55 }); await warteZ(2, 160); }
      await warteZ(2, 300);
      let rein = ''; for (const z of neu.slice(k)) { rein += z; d.textContent = vorn + rein + ende; Ton.spiele('tipp'); await warteZ(2, 140); }
      await warteZ(2, 500);
    },
    // Weg B: ein Karussell-Post, einmal nach rechts gewischt, dann sofort weitergescrollt
    async karussell(modus) {
      const k = $('[data-app=karussell]'); const p = k.querySelectorAll('.ka-punkte i'), vor = this.feedVor();
      if (modus === 'weiter') { k.classList.add('weg'); Ton.spiele('whoosh_kurz', { vol: .35 }); await warteZ(20, 350); await vor; this.feed(); await warteZ(20, 1600); return; }
      oeffne(); zeige('karussell'); k.classList.remove('wisch', 'wisch2', 'weg');
      const zl = k.querySelector('.ka-zahl'); zl.textContent = '1/5';
      p.forEach((x, i) => x.classList.toggle('an', i === 0)); await warteZ(20, 2200);
      k.classList.add('wisch'); p[0].classList.remove('an'); p[1].classList.add('an'); zl.textContent = '2/5'; await warteZ(20, 1500);
      if (modus === 'zwei') { k.classList.add('wisch2'); p[1].classList.remove('an'); p[2].classList.add('an'); zl.textContent = '3/5'; await warteZ(20, 1300); return; }
      k.classList.add('weg'); Ton.spiele('whoosh_kurz', { vol: .35 }); await warteZ(20, 350); await vor; this.feed(); await warteZ(20, 1600);
    },
    // Storys fremder Leute im Schnelldurchlauf
    // V8.9: Herz auf der Story wird rot und poppt kurz
    async storyHerz() { const h = el.querySelector('.st-fuss span'); if (!h) return; h.textContent = '❤'; h.classList.add('rot'); await warte(600); },
    async storys(codes) {
      const namen = ['tim_k97', 'nightcrew', 'jule.mxn', 'paulfrnk', 'x.mia.x', 'lea.vbs', 'kai_ontour', 'hannah.lt'];
      const g = hGen; for (let i = 0; i < codes.length; i++) { const m = codes[i].match(/^(.+)=(.+)$/); if (!Spiel.schnell) { await this.bereit(m ? m[2] : codes[i]); if (g !== hGen && Spiel.ABBRUCH) throw Spiel.ABBRUCH; } await this.story(m ? m[1] : namen[i % namen.length], m ? m[2] : codes[i], .9); await warteZ(20, 780 - Math.min(i * 60, 360)); }
    },
    async notizenDatum() {
      const t = $('.n-tag'); if (!t) return; let s = t.textContent; const ziel = 'Sonntag';
      while (s.length) { s = s.slice(0, -1); t.textContent = s; Ton.spiele('tipp', { rate: .8, vol: .55 }); await warte(70); }
      for (const z of ziel) { s += z; t.textContent = s; Ton.spiele('tipp'); await warte(110); }
    },
    // die Bilder, die im Feed zuerst zu sehen sind (die zwei neuesten Beiträge und die Profilbilder); ausgepackt, bevor er aufgeht, sonst ist er kurz grau
    feedBilder() { const jetzt = Spiel.V.uhr || 0; return [...IG_FEED.filter(x => x[2] <= jetzt).slice(-2).map(x => x[1]), 'LENA_SELFIE', 'MIA_SELFIE', 'TIM2'].map(c => (Spiel.bildHTML(c, true).match(/src="([^"]+)"/) || [])[1]).filter(Boolean); },
    async feedVor() {
      if (Spiel.schnell) return; const g = hGen, b = this._feedHalt = this.feedBilder().map(q => { const i = new Image(); i.src = q; return i; });
      await Promise.race([Promise.all(b.map(i => i.decode().catch(() => { }))), new Promise(r => setTimeout(r, 700))]); if (g !== hGen && Spiel.ABBRUCH) throw Spiel.ABBRUCH;
    },
    feed(selbst) {
      oeffne(); zeige('feed'); const r = $('.f-rolle'); this.appGeoeffnet('Instagram'); const jetzt = Spiel.V.uhr || 0;
      const PROFIL = { 'lena.xo': 'LENA_SELFIE', 'x.mia.x': 'MIA_SELFIE', 'tim_k97': 'TIM2' }; const av = (n, cls, st) => `<span class="ig-av ${cls}" style="--c:${farbe(n)}">${PROFIL[n] ? '<i class="fo">' + Spiel.bildHTML(PROFIL[n], true) + '</i>' : '<b>' + n[0] + '</b>'}</span>`;
      const farbe = n => n.includes('lena') ? '#e0558e' : n.includes('mia') ? '#9b6ad8' : n.includes('tim') ? '#22a39a' : n.includes('jonas') ? '#e8833a' : '#5a6a8a';
      const posts = IG_FEED.filter(p => p[2] <= jetzt).reverse();
      // Philip 29.11.: oben die Story-Leiste – wer eine Story hat, hat einen bunten Ring (grau, wenn schon angesehen), antippen = Story
      const mitStory = Object.keys(storyListe).filter(n => storyListe[n].length).sort((a, b) => storyGesehen.has(a) - storyGesehen.has(b));
      const storys = [...mitStory, ...['lena.xo', 'x.mia.x', 'tim_k97', 'jonas.k', 'nightcrew', 'ben.r'].filter(n => !mitStory.includes(n))];
      this._storyLeiste = mitStory;
      const zeitText = t => { const d = Math.max(1, jetzt - t); return d < 60 ? d + ' Min.' : Math.round(d / 60) + ' Std.'; };
      const FREMD = Probe.an('feed') ? IG_ZUFALL.filter(z => !z[3].includes('class="zp ')) : IG_ZUFALL;   // PROBE feed: ohne die sieben selbst gebauten Beiträge
      let h = `<div class="ig-storys"><div class="ig-st ich"><span class="ig-av gross"><b>Du</b></span><small>Deine Story</small></div>${storys.map(n => mitStory.includes(n) ? `<div class="ig-st" data-n="${n}">${av(n, 'gross ring' + (storyGesehen.has(n) ? ' gesehen' : ''))}<small>${n}</small></div>` : `<div class="ig-st">${av(n, 'gross')}<small>${n}</small></div>`).join('')}</div>`;
      // Philip 29.11.: nach jedem zweiten Freundes-Post ein fremder Beitrag; Startpunkt wechselt mit der Uhrzeit, damit es nicht immer dieselben sind
      let zi = (jetzt * 7 + (this._feedNr = (this._feedNr || 0) + 1) * 3) % FREMD.length;
      if (this._feedNr === 1) zi = 0;   // Philip: der Fisch (erster Eintrag) kommt beim ersten Mal sicher, danach reihum
      let zn = 0; const zufall = () => { const z = FREMD[zi]; zi = (zi + 1) % FREMD.length; zn++;
        return `<div class="ig-post"><div class="ig-pk"><span class="ig-av ring" style="--c:${z[1]}"><b>${z[0][0]}</b></span><div class="ig-pn"><b>${z[0]}</b>${z[2] ? '<small>Gesponsert</small>' : ''}</div>${IG.punkte}</div><div class="ig-bild"${z[6] ? ` style="aspect-ratio:${z[6]}"` : ''}>${z[3]}</div>
        <div class="ig-ak"><span>${IG.herz}${IG.sprech}${IG.senden}</span>${IG.merken}</div><div class="ig-tx"><b>Gefällt ${z[5].toLocaleString('de-DE')} Mal</b></div><div class="ig-tx"><b>${z[0]}</b> ${esc(z[4])}</div></div>`; };
      if (posts.length < 2) h += zufall();
      posts.forEach((p, i) => { const likes = 37 + ((p[1].length * 97 + i * 53) % 260);
        h += `<div class="ig-post"><div class="ig-pk">${av(p[0], 'ring')}<div class="ig-pn"><b>${p[0]}</b></div>${IG.punkte}</div><div class="ig-bild">${Spiel.bildHTML(p[1], true)}</div>
        <div class="ig-ak"><span>${IG.herz}${IG.sprech}${IG.senden}</span>${IG.merken}</div><div class="ig-tx"><b>Gefällt ${likes} Mal</b></div><div class="ig-tx"><b>${p[0]}</b> ${esc(p[3])}</div><div class="ig-tx grau">Vor ${zeitText(p[2])}</div></div>`;
        if (i % 2 === 1) h += zufall(); });
      h += zufall() + zufall();
      // Philip 29.11.: länger scrollen, ohne dass sich etwas wiederholt – alle fremden Beiträge kommen einmal dran; Tempo pro Beitrag wie bisher (~0,9 s)
      while (zn < FREMD.length) h += zufall();
      r.innerHTML = h + h.replace(/<div class="ig-storys">.*?<\/div>(?=<div class="ig-post">)/s, ''); /* 30.11.: zweite Hälfte ohne Story-Leiste */ this._feedY = null; r.style.transform = '';
      r.style.animationDuration = Math.max(24, Math.round((posts.length + zn) * .92)) + 's'; r.classList.remove('rollt'); void r.offsetWidth; if (selbst) { this._feedY = 0; r.style.transform = 'translateY(0px)'; } else r.classList.add('rollt');   // Philip 29.11.: selbst geöffnet = oben stehen bleiben (Story-Ringe antippen, selbst scrollen)
    },
    video(code) { oeffne(); zeige('video'); this._bild($('.v-bild'), code); const b = $('.v-balken i'); b.style.transition = 'none'; b.style.width = '0'; void b.offsetWidth; b.style.transition = 'width 12s linear'; b.style.width = '100%'; },
    async stumm() {
      oeffne(); el.classList.add('schnapp'); zeige('sperr'); await warte(250); el.classList.remove('schnapp');
      Ton.spiele('klick'); const t = $('.stummtoast'); t.classList.add('an'); $('.sp-stumm').classList.add('an'); el.classList.add('handy-stumm'); await warte(1300);
    },
    // V8.9 (Patrick 24.11.): Wecker-Bildschirm – erst klingelt es, dann nimmt er das Handy und drückt „Schlummern“
    wecker() { oeffne(); zeige('wecker'); $('.w-uhr').textContent = uhrText(); $('.w-datum').textContent = Spiel.datumText(); const w = $('[data-app=wecker]'); w.classList.remove('weg'); },
    async weckerDruck(was) { const k = $(was === 'stopp' ? '.w-stopp' : '.w-schl'); k.classList.add('druck'); Ton.spiele('display_klick'); Ton.stoppe && Ton.stoppe('wecker'); await warte(350); k.classList.remove('druck'); $('[data-app=wecker]').classList.add('weg'); await warte(300); },
    // PROBE akku: leer = schwarzes Glas, man drückt, kurz leuchtet die leere Batterie, dann ist da nur noch man selbst. aufladen = Kabel dran, Blitz, Display geht an
    async leer() {
      const d = $('.akkuleer'); d.className = 'akkuleer an'; oeffne(); zeige('sperr'); await warte(1700); Ton.spiele('display_klick', { vol: .5 }); await warte(350); d.classList.add('zeigt'); await warte(2100); d.classList.remove('zeigt'); await warte(900);
    },
    // PROBE serie: Tagesbonus des Handyspiels
    async bonus(minuten) { this.appGeoeffnet('Nebelreich'); oeffne(); Ton.spiele('tipp', { vol: .5 }); Serie.zeige(el, minuten); zeige('bonus'); await warte(500); },
    async balken(V) { const n = $('.sp-notifs .nk'); if (n) this._wegKarte(n); direktVonSperr = true; oeffne(); Balken.zeige(el, V); zeige('balken'); await warte(650); await Balken.steige(warte); },   // PROBE balken
    async bonusAuf() { await Serie.auf(el, warte); },
    async aufladen() {
      const d = $('.akkuleer'); if (!d.classList.contains('an')) return; Ton.spiele('klick', { vol: .5 }); d.classList.add('laedt', 'zeigt'); await warte(2600); aktualisiereZeit(); d.classList.remove('an', 'zeigt'); await warte(700); d.classList.remove('laedt');
    },
    aus() { Ton.spiele('klick'); $('.displayaus').classList.add('an'); },
    laut() { $('.sp-stumm').classList.remove('an'); el.classList.remove('handy-stumm'); },   // V8.8 (G19)
    // V8.8 (G29): beim Selbst-Nachschauen zeigt der Sperrbildschirm die ungelesenen Chats (außer stummen)
    // V8.9: stille Meldung einer anderen App (zählt am Knopf, erscheint beim Nachschauen auf dem Sperrbildschirm)
    meldung(app, titel, text, zeit, gesehen) { const z = zeit || uhrText(); if (sonst.some(x => x.app === app && x.titel === titel && x.text === (text || '') && x.zeit === z)) return; sonst.push({ app, titel, text: text || '', zeit: z, n: ++zaehler, min: (Spiel.V && Spiel.V.uhr) || 0, gesehen: !!gesehen }); },
    // V8.9 (Patrick 24.11.): gesehene Meldungen zählen nicht mehr, bleiben aber auf dem Sperrbildschirm (bis die App geöffnet wird oder sie alt sind)
    zuletzt(min) {   // PROBE zuletzt: Minuten seit dem letzten Blick, null = nichts zeigen
      const e = $('.sp-zuletzt'), st = Math.round(min / 60); e.classList.toggle('an', min !== null);
      if (min !== null) e.textContent = 'Zuletzt geschaut: ' + (min < 1 ? 'gerade eben' : min < 60 ? `vor ${min} Minute${min === 1 ? '' : 'n'}` : `vor ${st} Stunde${st === 1 ? '' : 'n'}`);
    },
    meldungenGelesen() { sonst.forEach(x => x.gesehen = true); },
    appGeoeffnet(appName, titel) { sonst = sonst.filter(x => !(x.app === appName && (!titel || x.titel === titel))); },
    _aufraeumen() { const u = (Spiel.V && Spiel.V.uhr) || 0; sonst = sonst.filter(x => u - (x.min || 0) < 840); },
    // Zahl am Handy-Knopf: ungelesene Nachrichten (ohne stumme Chats) + ungelesene Meldungen anderer Apps
    zahl() { this._aufraeumen(); return Object.keys(meta).reduce((a, n) => a + (meta[n].stumm || !meta[n].vorschau ? 0 : (meta[n].ungelesen || 0)), 0) + sonst.filter(x => !x.gesehen).length; },
    sperrUngelesen() {
      const box = $('.sp-notifs'); if (box.children.length) return; this._aufraeumen();
      // alles Ungelesene, neueste oben: Meldungen anderer Apps (gleiche App + Absender in einer Karte) und Chats mit ungelesenen Nachrichten
      const gruppen = {}; sonst.forEach(x => { const key = x.app + '|' + x.titel; const g = gruppen[key] || (gruppen[key] = { app: x.app, titel: x.titel, texte: [], zeit: x.zeit, n: 0 }); if (x.text && !g.texte.includes(x.text)) g.texte.push(x.text); g.zeit = x.zeit; g.n = Math.max(g.n, x.n || 0); });
      const karten = Object.values(gruppen).map(g => ({ n: g.n, el: this._karte(g.app, g.titel, g.texte.slice(-3), g.zeit, null, g.texte.length) }));
      Object.keys(meta).filter(n => meta[n].ungelesen && !meta[n].stumm && meta[n].vorschau).forEach(n => { const m = meta[n]; const gl = gruppen['WhatsApp|' + anzeige(n)]; if (gl) { const kk = karten.find(q => q.el.dataset.k === 'WhatsApp|' + anzeige(n)); if (kk) { if (!kk.el.querySelector('.nt') || ![...kk.el.querySelectorAll('.nt')].some(t => t.textContent === m.vorschau)) { const d2 = document.createElement('div'); d2.className = 'nt'; d2.textContent = m.vorschau; kk.el.querySelector('.ntx').appendChild(d2); } kk.el.dataset.n = m.ungelesen; this._zahlKarte(kk.el, n, Math.max(m.ungelesen || 0, gl.texte.length)); return; } } karten.push({ n: m.n || 0, el: this._karte('WhatsApp', anzeige(n), [m.vorschau], m.zeit || '', n) }); });
      karten.sort((x, y) => y.n - x.n).slice(0, 12).forEach(x => { x.el.style.animation = 'none'; box.appendChild(x.el); });
      box.scrollTop = 0;
    },
    // ---- V8.5 Sonntagnacht: PDF öffnen und durchscrollen ----
    async pdf(name, seiten) {
      oeffne(); zeige('pdf'); this._pdf = { seiten: +seiten || 34, seite: 1, y: 0 };
      $('.pdf-name').textContent = name; const r = $('.pdf-rolle'); r.style.transition = 'none'; r.style.transform = 'translateY(0)';
      const T = PDF_INHALT; let h = '';
      for (let i = 0; i < this._pdf.seiten; i++) { const k = T[i % T.length]; h += `<div class="pdf-blatt"><div class="pb-kopf">Bereicherungsrecht · Zusammenfassung</div><h4>${esc(k[0])}</h4>${k[1].map(z => `<p>${esc(z)}</p>`).join('')}<div class="pb-zeilen">${'<i></i>'.repeat(9)}</div><div class="pb-nr">${i + 1}</div></div>`; }
      r.innerHTML = h; $('.pdf-seite').textContent = `1 / ${this._pdf.seiten}`; Ton.spiele('display_klick'); await warte(900);
    },
    // ein paar Seiten weiter (Wischen), Seitenzahl läuft mit
    async pdfWeiter(bis) {
      const p = this._pdf; if (!p) return; const r = $('.pdf-rolle'); const ziel = Math.min(p.seiten, +bis || p.seite + 3);
      while (p.seite < ziel) {
        p.seite++; const blatt = r.children[p.seite - 1]; if (!blatt) break;
        r.style.transition = 'transform .55s cubic-bezier(.2,.7,.3,1)'; r.style.transform = `translateY(${-blatt.offsetTop}px)`;
        $('.pdf-seite').textContent = `${p.seite} / ${p.seiten}`; Ton.spiele('whoosh_kurz', { vol: .12, rate: 1.7 }); await warteZ(20, 650 + Math.random() * 350);
      }
    },
    // ---- V8.5: Gruppe stummschalten wie WhatsApp: ⋮ → „Benachr. stummschalten“ → „Immer“ → OK ----
    async gruppeStumm(name) {
      if (name && !(offen && app === 'chat' && aktChat === name)) await this.chat(name);
      const c = $('[data-app=chat]'); const ic = $('.c-ic'); tastatur(false);
      ic.classList.add('druck'); Ton.spiele('display_klick'); await warte(260); ic.classList.remove('druck');
      c.classList.add('menue'); await warte(1100);
      const sp = $('.stummpunkt'); sp.classList.add('druck'); Ton.spiele('display_klick'); await warte(320); sp.classList.remove('druck');
      c.classList.remove('menue'); c.classList.add('dialog'); $$('.cd-opt').forEach(o => o.classList.toggle('an', o.dataset.o === '8')); await warte(1300);
      const im = $('.cd-opt[data-o=immer]'); $$('.cd-opt').forEach(o => o.classList.remove('an')); im.classList.add('an', 'druck'); Ton.spiele('display_klick'); await warte(700); im.classList.remove('druck');
      const ok = $('.cd-knoepfe .ok'); ok.classList.add('druck'); Ton.spiele('display_klick'); await warte(300); ok.classList.remove('druck');
      c.classList.remove('dialog'); if (aktChat && meta[aktChat]) meta[aktChat].stumm = true; c.classList.add('chatstumm'); await warte(600);
    },
    _dbg() { return { meta: Object.fromEntries(Object.entries(meta).map(([k, m]) => [k, { u: m.ungelesen, v: m.vorschau, st: !!m.stumm }])), sonst: sonst.slice() }; },
    // 24.12.: Zwischenstand (engine.js standSichern/fortsetzen): Chats, Meldungen, Storys und Stummschaltung mitnehmen
    sichern() {
      const c = {}; Object.keys(chats).forEach(k => { c[k] = chats[k].map(m => { const x = Object.assign({}, m); delete x.el; return x; }); });
      return { chats: c, storyArchiv, storyListe, gesehen: [...storyGesehen], meta, sonst, zaehler, gruppe, stumm: el.classList.contains('handy-stumm'), feedNr: this._feedNr || 0, lesenAlt: this._lesenAlt, ms: Math.round(hzeit.stand()) };
    },
    laden(h) {
      h = JSON.parse(JSON.stringify(h));
      [[chats, h.chats], [storyArchiv, h.storyArchiv], [storyListe, h.storyListe], [meta, h.meta]].forEach(([ziel, neu]) => { Object.keys(ziel).forEach(k => delete ziel[k]); Object.assign(ziel, neu); });
      storyGesehen.clear(); h.gesehen.forEach(x => storyGesehen.add(x)); sonst = h.sonst; zaehler = h.zaehler; gruppe = h.gruppe; this._feedNr = h.feedNr; this._lesenAlt = h.lesenAlt; hzeit.ms = h.ms || 0;
      el.classList.toggle('handy-stumm', h.stumm); $('.sp-stumm').classList.toggle('an', h.stumm);
    },
    zeitAn: () => hzeit.stand(),
    reset() {
      Object.keys(storyArchiv).forEach(k => delete storyArchiv[k]); Object.keys(storyListe).forEach(k => delete storyListe[k]); storyGesehen.clear(); this._blaetterListe = null;
      hGen++; eil.an = eil.flott = false; eil.los = null; $('.c-runter').className = 'c-runter'; el.classList.remove('zittert', 'dunkelstatus'); Sprachi.halt(); Selbst.weg(); hzeit.ms = 0; hzeit.seit = null; if (tippKnoten) { tippKnoten.stop(); tippKnoten = null; }
      for (const k in chats) delete chats[k];
      aktChat = null; this._lesenAlt = undefined; this._umfrage = null; this._pdf = null; this._live = null; clearTimeout(this._sofortT);
      $('.sp-stumm').classList.remove('an'); el.classList.remove('handy-stumm'); $('[data-app=chat]').classList.remove('chatstumm', 'menue', 'dialog', 'dm'); for (const k in meta) delete meta[k]; sonst = []; warteAuf = null; $('.n-titel').innerHTML = 'Lernplan <span class="n-tag">Samstag</span><i class="cursor"></i>'; $('.n-liste').innerHTML = Probe.wort('<div>☐ 9:00 Schuldrecht AT</div><div>☐ 10:00 BGB AT</div><div>☐ 14:00 Fälle 1–5</div>'); this.fotozoomWeg(); this._feedNr = 0; this.zu();
    },
  };
})();

