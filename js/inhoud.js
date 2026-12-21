// Leest een inhoudsbestand (inhoud/*.md) en zet het om naar opdrachten.
// Het formaat is bewust eenvoudig gehouden, zodat het zonder kennis van code
// aan te passen is (zie INHOUD-AANPASSEN.md).

export const VERTAKKINGEN = [
  { bestand: 'ehak-kinderopvang', herhaling: 'EHAK', naam: 'Kinderopvang' },
  { bestand: 'ehak-school-bso', herhaling: 'EHAK', naam: 'School en BSO' },
  { bestand: 'ehbo-kantoor-publiek', herhaling: 'EHBO', naam: 'Kantoor en publiek' },
  { bestand: 'ehbo-zorg', herhaling: 'EHBO', naam: 'Zorg' },
  { bestand: 'ehbo-productie-techniek-lab', herhaling: 'EHBO', naam: 'Productie, techniek en lab' },
  { bestand: 'ehbo-kinderen', herhaling: 'EHBO', naam: 'Kinderen' },
];

const SOORTEN = ['lokaal', 'vind', 'scenario'];
const VELDEN = {
  soort: 'soort', bonus: 'bonus', les: 'les', zoekopdracht: 'zoekopdracht',
  situatie: 'situatie', opdracht: 'opdracht', foto: 'foto', antwoord: 'antwoord',
  beeld: 'beeld',
};

export function maakId(titel) {
  return titel.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// Geeft { titel, lessen, opdrachten, fouten } terug.
export function leesInhoud(tekst) {
  const fouten = [];
  const delen = tekst.replace(/\r\n/g, '\n').split(/^## /m);
  const kop = delen.shift();
  const titel = (kop.match(/^# (.+)$/m) || [, ''])[1].trim();
  const lessen = {};
  for (const m of kop.matchAll(/^- Les (\d+):\s*(.+)$/gm)) lessen[m[1]] = m[2].trim();

  const opdrachten = [];
  const ids = new Set();
  for (const deel of delen) {
    const regels = deel.split('\n');
    const naam = regels.shift().trim();
    const o = { naam, id: maakId(naam) };
    let laatste = null;
    for (const regel of regels) {
      const m = regel.match(/^-\s*([A-Za-z]+)\s*:\s*(.*)$/);
      if (m && VELDEN[m[1].toLowerCase()]) {
        laatste = VELDEN[m[1].toLowerCase()];
        o[laatste] = m[2].trim();
      } else if (regel.trim() && laatste) {
        o[laatste] += ' ' + regel.trim(); // tekst die doorloopt op de volgende regel
      }
    }
    const waar = `bij "${naam}"`;
    o.soort = (o.soort || '').toLowerCase();
    if (!SOORTEN.includes(o.soort)) fouten.push(`${waar}: Soort moet lokaal, vind of scenario zijn.`);
    const bonus = (o.bonus || 'nee').toLowerCase();
    if (!['ja', 'nee'].includes(bonus)) fouten.push(`${waar}: Bonus moet ja of nee zijn.`);
    o.bonus = bonus === 'ja';
    if (o.les && !lessen[o.les]) fouten.push(`${waar}: Les ${o.les} staat niet bovenaan in de lijst met lessen.`);
    if (!o.situatie) fouten.push(`${waar}: Situatie ontbreekt.`);
    if (!o.opdracht) fouten.push(`${waar}: Opdracht ontbreekt.`);
    if (o.soort !== 'lokaal') {
      if (!o.zoekopdracht) fouten.push(`${waar}: Zoekopdracht ontbreekt.`);
      if (!o.foto) fouten.push(`${waar}: Foto ontbreekt.`);
    }
    if (o.soort === 'lokaal' && o.bonus) fouten.push(`${waar}: een opdracht in het lokaal is altijd verplicht.`);
    if (ids.has(o.id)) fouten.push(`${waar}: deze titel komt twee keer voor.`);
    ids.add(o.id);
    o.lesNaam = lessen[o.les] ? `Les ${o.les} · ${lessen[o.les]}` : '';
    opdrachten.push(o);
  }
  if (!opdrachten.length) fouten.push('Er staan geen opdrachten in dit bestand.');

  // Volgorde in de app: lokaal, dan verplicht op pad, dan bonus.
  const rang = o => (o.soort === 'lokaal' ? 0 : o.bonus ? 2 : 1);
  opdrachten.sort((a, b) => rang(a) - rang(b));
  return { titel, lessen, opdrachten, fouten };
}
