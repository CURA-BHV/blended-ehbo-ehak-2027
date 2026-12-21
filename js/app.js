import { VERTAKKINGEN, leesInhoud } from './inhoud.js';
import { laadSessie, bewaarSessie, bewaarFoto, laadFoto, wisAlles, verkleinFoto } from './opslag.js';

// Pincode voor de instructeur (aftekenen, eindoverzicht, nieuwe sessie).
// Alleen bedoeld om te voorkomen dat cursisten per ongeluk iets afvinken.
const PINCODE = '2027';
const GROEPEN = [
  { naam: 'Blauw', kleur: '#1e6fd9' },
  { naam: 'Rood', kleur: '#ee3244' },
  { naam: 'Groen', kleur: '#1f8a55' },
  { naam: 'Geel', kleur: '#e7c814' },
];

const app = document.getElementById('app');
let sessie = laadSessie();
const fotoUrls = {};

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tijd = t => new Date(t).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
const groep = () => GROEPEN.find(g => g.naam === sessie.groep) || GROEPEN[0];
const status = id => sessie.status[id] || (sessie.status[id] = {});
const isKlaar = o => (o.soort === 'lokaal' ? !!status(o.id).afgetekend : !!status(o.id).klaar);
const bewaar = () => bewaarSessie(sessie);

function tellen() {
  const o = sessie.inhoud.opdrachten;
  const verplicht = o.filter(x => !x.bonus), bonus = o.filter(x => x.bonus), lokaal = o.filter(x => x.soort === 'lokaal');
  return {
    verplicht: verplicht.length, verplichtKlaar: verplicht.filter(isKlaar).length,
    bonus: bonus.length, bonusKlaar: bonus.filter(isKlaar).length,
    lokaal: lokaal.length, lokaalKlaar: lokaal.filter(isKlaar).length,
  };
}

async function fotoUrl(id) {
  if (fotoUrls[id]) return fotoUrls[id];
  const blob = await laadFoto(id).catch(() => null);
  if (!blob) return null;
  return (fotoUrls[id] = URL.createObjectURL(blob));
}

function toon(html) {
  app.innerHTML = html;
  window.scrollTo(0, 0);
}

function tag(o) {
  const soort = o.soort === 'lokaal' ? 'In het lokaal' : 'Op pad';
  return `<span class="tag ${o.soort}">${soort}</span>${o.bonus ? '<span class="tag bonus">Bonus</span>' : ''}`;
}

/* ---------- Tablet klaarzetten ---------- */

async function schermKlaarzetten(fout = '') {
  // Loopt er al een sessie, dan staan die keuzes klaar en kun je terug naar het groepje.
  const lopend = sessie && sessie.inhoud ? sessie : null;
  let gekozen = lopend ? lopend.vertakking.bestand : VERTAKKINGEN[0].bestand;
  let kleur = lopend ? lopend.groep : GROEPEN[0].naam;
  const knoppenVertakking = ['EHBO', 'EHAK'].map(h => `
    <fieldset><legend>HH ${h}</legend>
      ${VERTAKKINGEN.filter(v => v.herhaling === h).map(v => `
        <label class="keuze"><input type="radio" name="vertakking" value="${v.bestand}" ${v.bestand === gekozen ? 'checked' : ''}><span>${v.naam}</span></label>`).join('')}
    </fieldset>`).join('');
  toon(`
    <header class="kop"><div class="balk"></div><h1>Hulproute.</h1><p>Tablet klaarzetten door de instructeur</p></header>
    <main class="inhoud">
      ${lopend ? `<button class="terug" id="terug">‹ Terug naar groepje ${esc(lopend.groep)}</button>` : ''}
      ${fout ? `<div class="melding fout">${fout}</div>` : ''}
      <section class="kaart"><h2>Welke cursus?</h2><div class="keuzes">${knoppenVertakking}</div></section>
      <section class="kaart"><h2>Welk groepje?</h2>
        <div class="kleuren">${GROEPEN.map(g => `
          <label class="kleur"><input type="radio" name="groep" value="${g.naam}" ${g.naam === kleur ? 'checked' : ''}><span style="--k:${g.kleur}">${g.naam}</span></label>`).join('')}
        </div></section>
      <button class="knop groot" id="start">Start de Hulproute</button>
      <p class="klein">Alles blijft op deze tablet. Er gaan geen gegevens of foto's naar internet.</p>
    </main>`);
  if (lopend) document.getElementById('terug').onclick = schermOverzicht;
  document.getElementById('start').onclick = () => {
    gekozen = app.querySelector('input[name=vertakking]:checked').value;
    kleur = app.querySelector('input[name=groep]:checked').value;
    if (!lopend) return starten();
    vraagBevestiging('Nieuwe sessie starten?',
      'Alle opdrachten, antwoorden, vragen en foto\'s van groepje ' + lopend.groep + ' worden van de tablet gewist.',
      'Ja, opnieuw starten', starten);
  };
  async function starten() {
    const v = VERTAKKINGEN.find(x => x.bestand === gekozen);
    let tekst;
    try {
      const r = await fetch(`inhoud/${gekozen}.md`, { cache: 'no-cache' });
      if (!r.ok) throw new Error(r.status);
      tekst = await r.text();
    } catch {
      return schermKlaarzetten('De opdrachten konden niet geladen worden. Open de app één keer met internet, daarna werkt hij ook offline.');
    }
    const inhoud = leesInhoud(tekst);
    if (inhoud.fouten.length) {
      return schermKlaarzetten(`Er staat een fout in <code>inhoud/${gekozen}.md</code>:<ul>${inhoud.fouten.map(f => `<li>${esc(f)}</li>`).join('')}</ul>`);
    }
    await wisAlles();
    Object.values(fotoUrls).forEach(URL.revokeObjectURL);
    for (const k in fotoUrls) delete fotoUrls[k];
    sessie = { vertakking: v, groep: kleur, start: Date.now(), inhoud, status: {}, vragen: [] };
    bewaar();
    schermOverzicht();
  }
}

/* ---------- Overzicht van het groepje ---------- */

function voortgang() {
  const t = tellen();
  const stippen = sessie.inhoud.opdrachten.map(o =>
    `<span class="stip ${o.soort === 'lokaal' ? 'lok' : ''} ${o.bonus ? 'bon' : ''} ${isKlaar(o) ? 'klaar' : ''}" title="${esc(o.naam)}"></span>`).join('');
  return `
    <div class="voortgang">
      <div class="rij"><strong>Verplicht ${t.verplichtKlaar} van ${t.verplicht}</strong><span>Bonus ${t.bonusKlaar} van ${t.bonus}</span></div>
      <div class="stippen">${stippen}</div>
    </div>`;
}

function groepKop(sub = '') {
  return `<header class="kop groepkop" style="--g:${groep().kleur}">
    <div class="balk"></div>
    <div class="kopregel"><span class="groepnaam"><span class="bol"></span>Groepje ${esc(sessie.groep)}</span><span>${esc(sessie.vertakking.herhaling)} · ${esc(sessie.vertakking.naam)}</span></div>
    ${sub}</header>`;
}

function opdrachtRij(o) {
  const klaar = isKlaar(o);
  const st = status(o.id);
  const sub = o.soort === 'lokaal'
    ? (klaar ? 'Afgetekend' : 'Bij de instructeur')
    : (klaar ? 'Klaar' : st.foto ? 'Foto gemaakt' : esc(o.zoekopdracht));
  return `<button class="rijknop ${klaar ? 'klaar' : ''}" data-id="${o.id}">
    <span class="vink" aria-hidden="true">${klaar ? '✓' : ''}</span>
    <span class="tekst"><span class="tags">${tag(o)}</span><b>${esc(o.naam)}</b><small>${sub}</small></span>
    <span class="pijl" aria-hidden="true">›</span></button>`;
}

function schermOverzicht() {
  const o = sessie.inhoud.opdrachten;
  const t = tellen();
  const allesVerplicht = t.verplichtKlaar === t.verplicht;
  toon(`
    ${groepKop(voortgang())}
    <main class="inhoud">
      ${allesVerplicht ? `<div class="melding goed"><b>Alle verplichte opdrachten zijn klaar.</b> Ga door met de bonusopdrachten tot de instructeur jullie terugroept.</div>` : ''}
      <section><h2>Verplicht</h2><p class="klein">Eerst deze ${t.verplicht}. In het lokaal tekent de instructeur af, op pad maken jullie een foto.</p>
        <div class="lijst">${o.filter(x => !x.bonus).map(opdrachtRij).join('')}</div></section>
      <section><h2>Bonus</h2><p class="klein">Klaar met de verplichte opdrachten, of is het lokaal bezet? Doe dan een bonusopdracht.</p>
        <div class="lijst">${o.filter(x => x.bonus).map(opdrachtRij).join('')}</div></section>
      <div class="onder">
        <button class="knop alt" id="vraag">Vraag voor de nabespreking${sessie.vragen.length ? ` (${sessie.vragen.length})` : ''}</button>
        <button class="knop stil" id="instructeur">Instructeur</button>
        <button class="knop stil" id="startscherm">Startscherm</button>
      </div>
    </main>`);
  app.querySelectorAll('.rijknop').forEach(b => (b.onclick = () => schermOpdracht(b.dataset.id)));
  document.getElementById('vraag').onclick = () => schermVragen();
  document.getElementById('instructeur').onclick = () => vraagPin('Eindoverzicht openen', schermEindoverzicht);
  document.getElementById('startscherm').onclick = () => vraagPin('Naar het startscherm', () => schermKlaarzetten());
}

/* ---------- Eén opdracht ---------- */

async function schermOpdracht(id) {
  const o = sessie.inhoud.opdrachten.find(x => x.id === id);
  const st = status(id);
  const lokaal = o.soort === 'lokaal';
  const klaar = isKlaar(o);
  const foto = lokaal ? null : await fotoUrl(id);

  const blokPad = `
    <div class="zoek"><span class="label">Zoekopdracht</span>${esc(o.zoekopdracht)}</div>
    <dl class="velden"><dt>Situatie</dt><dd>${esc(o.situatie)}</dd><dt>Opdracht</dt><dd>${esc(o.opdracht)}</dd></dl>
    <div class="fotoblok">
      <span class="label">Foto</span><p>${esc(o.foto)}</p>
      ${foto ? `<img src="${foto}" alt="Foto bij ${esc(o.naam)}">` : ''}
      <label class="knop ${foto ? 'alt' : ''}">${foto ? 'Opnieuw fotograferen' : 'Maak de foto'}
        <input type="file" accept="image/*" capture="environment" id="camera" hidden></label>
    </div>
    <label class="veld"><span class="label">Jullie antwoord en bevindingen</span>
      <textarea id="antwoord" rows="4" placeholder="Bijvoorbeeld: hoe lang duurde het, wat viel op, wat is jullie antwoord op de kennisvraag?">${esc(st.antwoord)}</textarea></label>
    ${klaar
      ? `<div class="melding goed">Deze opdracht is klaar.</div><button class="knop stil" id="heropen">Toch nog aanpassen</button>`
      : `<button class="knop groot" id="klaar" ${foto ? '' : 'disabled'}>Opdracht klaar</button>${foto ? '' : '<p class="klein midden">Maak eerst de foto.</p>'}`}`;

  const blokLokaal = `
    <dl class="velden"><dt>Situatie</dt><dd>${esc(o.situatie)}</dd><dt>Opdracht</dt><dd>${esc(o.opdracht)}</dd></dl>
    ${klaar
      ? `<div class="melding goed">Afgetekend door de instructeur om ${tijd(st.afgetekend)}.</div>`
      : `<button class="knop groot" id="aftekenen">Instructeur: aftekenen</button>
         <button class="knop alt" id="bezet">Lokaal bezet? Eerst een opdracht op pad</button>`}`;

  toon(`
    ${groepKop()}
    <main class="inhoud">
      <button class="terug" id="terug">‹ Alle opdrachten</button>
      <article class="kaart opdracht ${o.soort}">
        <div class="tags">${tag(o)}</div>
        <h2>${esc(o.naam)}.</h2>
        ${lokaal ? blokLokaal : blokPad}
        ${o.lesNaam ? `<p class="les">Uit de e-learning: ${esc(o.lesNaam)}</p>` : ''}
      </article>
    </main>`);

  document.getElementById('terug').onclick = schermOverzicht;
  if (lokaal) {
    const af = document.getElementById('aftekenen');
    if (af) af.onclick = () => vraagPin(`Aftekenen: ${o.naam}`, () => { st.afgetekend = Date.now(); bewaar(); schermOpdracht(id); });
    const bezet = document.getElementById('bezet');
    if (bezet) bezet.onclick = schermOverzicht;
    return;
  }
  const veld = document.getElementById('antwoord');
  veld.oninput = () => { st.antwoord = veld.value; bewaar(); };
  document.getElementById('camera').onchange = async e => {
    const bestand = e.target.files[0];
    if (!bestand) return;
    try {
      const blob = await verkleinFoto(bestand);
      await bewaarFoto(id, blob);
      if (fotoUrls[id]) URL.revokeObjectURL(fotoUrls[id]);
      delete fotoUrls[id];
      st.foto = Date.now(); bewaar();
    } catch (err) {
      console.error(err);
      await schermOpdracht(id);
      const blok = app.querySelector('.fotoblok');
      if (blok) blok.insertAdjacentHTML('afterbegin', '<div class="melding fout">De foto kon niet worden opgeslagen. Probeer het nog een keer.</div>');
      return;
    }
    schermOpdracht(id);
  };
  const klaarKnop = document.getElementById('klaar');
  if (klaarKnop) klaarKnop.onclick = () => { st.klaar = Date.now(); bewaar(); schermOverzicht(); };
  const heropen = document.getElementById('heropen');
  if (heropen) heropen.onclick = () => { delete st.klaar; bewaar(); schermOpdracht(id); };
}

/* ---------- Vragen voor de nabespreking ---------- */

function schermVragen() {
  toon(`
    ${groepKop()}
    <main class="inhoud">
      <button class="terug" id="terug">‹ Alle opdrachten</button>
      <section class="kaart">
        <h2>Vraag voor de nabespreking.</h2>
        <p class="klein">Iets wat jullie nog willen vragen over de stof? Schrijf het op. De instructeur bespreekt het aan het eind.</p>
        <textarea id="nieuw" rows="3" placeholder="Jullie vraag"></textarea>
        <button class="knop" id="bewaar">Vraag bewaren</button>
        ${sessie.vragen.length ? `<h3>Jullie vragen</h3><ol class="vragen">${sessie.vragen.map(v => `<li>${esc(v.tekst)} <small>${tijd(v.tijd)}</small></li>`).join('')}</ol>` : ''}
      </section>
    </main>`);
  document.getElementById('terug').onclick = schermOverzicht;
  document.getElementById('bewaar').onclick = () => {
    const tekst = document.getElementById('nieuw').value.trim();
    if (!tekst) return;
    sessie.vragen.push({ tekst, tijd: Date.now() }); bewaar(); schermVragen();
  };
}

/* ---------- Pincode ---------- */

function vraagPin(titel, gelukt) {
  const dlg = document.createElement('dialog');
  dlg.className = 'pin';
  dlg.innerHTML = `<form>
    <h2>${esc(titel)}</h2><p class="klein">Alleen voor de instructeur.</p>
    <input id="pin" type="password" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="Pincode" aria-label="Pincode">
    <p class="foutje" id="pinfout" hidden>Pincode klopt niet.</p>
    <div class="rij"><button type="button" class="knop stil" id="pinweg">Annuleren</button><button type="submit" class="knop">OK</button></div>
  </form>`;
  document.body.appendChild(dlg);
  const veld = dlg.querySelector('#pin');
  let ok = false;
  dlg.querySelector('form').onsubmit = e => {
    e.preventDefault();
    if (veld.value === PINCODE) { ok = true; dlg.close(); return; }
    veld.value = ''; dlg.querySelector('#pinfout').hidden = false; veld.focus();
  };
  dlg.querySelector('#pinweg').onclick = () => dlg.close();
  dlg.onclose = () => { dlg.remove(); if (ok) gelukt(); };
  dlg.showModal();
  veld.focus();
}

function vraagBevestiging(titel, tekst, knop, gelukt) {
  const dlg = document.createElement('dialog');
  dlg.className = 'pin';
  dlg.innerHTML = `<form>
    <h2>${esc(titel)}</h2><p>${esc(tekst)}</p>
    <div class="rij"><button type="button" class="knop stil" id="nee">Annuleren</button><button type="submit" class="knop gevaar">${esc(knop)}</button></div>
  </form>`;
  document.body.appendChild(dlg);
  let ok = false;
  dlg.querySelector('form').onsubmit = e => { e.preventDefault(); ok = true; dlg.close(); };
  dlg.querySelector('#nee').onclick = () => dlg.close();
  dlg.onclose = () => { dlg.remove(); if (ok) gelukt(); };
  dlg.showModal();
}

/* ---------- Eindoverzicht (instructeur) ---------- */

async function schermEindoverzicht() {
  const t = tellen();
  const rijen = [];
  for (const o of sessie.inhoud.opdrachten) {
    const st = status(o.id);
    const foto = o.soort === 'lokaal' ? null : await fotoUrl(o.id);
    const stand = o.soort === 'lokaal'
      ? (st.afgetekend ? `Afgetekend ${tijd(st.afgetekend)}` : 'Niet afgetekend')
      : (st.klaar ? `Klaar ${tijd(st.klaar)}` : st.foto ? 'Foto, niet afgerond' : 'Niet gedaan');
    rijen.push(`<article class="eind ${isKlaar(o) ? 'klaar' : 'open'}">
      <div class="eindkop"><span class="tags">${tag(o)}</span><b>${esc(o.naam)}</b><span class="stand">${stand}</span></div>
      ${foto ? `<img src="${foto}" alt="Foto bij ${esc(o.naam)}" class="duim">` : ''}
      ${st.antwoord ? `<p><span class="label">Antwoord groepje</span>${esc(st.antwoord)}</p>` : ''}
      ${o.antwoord ? `<p class="goedantwoord"><span class="label">Antwoord voor de nabespreking</span>${esc(o.antwoord)}</p>` : ''}
    </article>`);
  }
  toon(`
    ${groepKop()}
    <main class="inhoud">
      <button class="terug" id="terug">‹ Terug naar het groepje</button>
      <h2>Eindoverzicht.</h2>
      <p class="klein">Gestart om ${tijd(sessie.start)}.</p>
      <div class="kpis">
        <div><strong>${t.verplichtKlaar}</strong>van ${t.verplicht} verplicht</div>
        <div><strong>${t.bonusKlaar}</strong>van ${t.bonus} bonus</div>
        <div><strong>${t.lokaalKlaar}</strong>van ${t.lokaal} afgetekend</div>
      </div>
      <section class="kaart"><h3>Vragen voor de nabespreking</h3>
        ${sessie.vragen.length ? `<ol class="vragen">${sessie.vragen.map(v => `<li>${esc(v.tekst)}</li>`).join('')}</ol>` : '<p class="klein">Geen vragen genoteerd.</p>'}</section>
      <section class="eindlijst">${rijen.join('')}</section>
      <button class="knop gevaar" id="nieuw">Nieuwe sessie: alles wissen</button>
    </main>`);
  document.getElementById('terug').onclick = schermOverzicht;
    document.getElementById('nieuw').onclick = () => vraagBevestiging(
    'Alles wissen?',
    'Alle opdrachten, antwoorden, vragen en foto\'s van dit groepje worden van de tablet gewist.',
    'Ja, alles wissen',
    async () => {
      Object.values(fotoUrls).forEach(URL.revokeObjectURL);
      for (const k in fotoUrls) delete fotoUrls[k];
      await wisAlles();
      sessie = null;
      schermKlaarzetten();
    });
}

/* ---------- Start ---------- */

if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(err => console.warn('Offline niet beschikbaar', err));
}
sessie && sessie.inhoud ? schermOverzicht() : schermKlaarzetten();
