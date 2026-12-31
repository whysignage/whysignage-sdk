import {readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
export const languages = 'it en es fr de pt-PT pt-BR pl ru zh hi ja ar he'.split(' ');
const catalog = Object.fromEntries(languages.map(code => [code, JSON.parse(read(code + '.json'))]));
const json = value => JSON.stringify(value).replaceAll('<', '\\u003c');

export function resolveLanguage(requested, languages) {
  const tag = String(requested || '').toLowerCase().replace('_', '-');
  return languages.find(code => code.toLowerCase() === tag)
    || languages.find(code => code.split('-')[0] === tag.split('-')[0]) || 'en';
}

const staticKeys = {
  'WhySignage AI Creative Studio':'title', 'AI Edge Stima Anonima Affluenza (GDPR-Safe)': 'title',
  'Stima locale in RAM 320×240 (sottrazione adattiva dello sfondo + clustering) o da sensore edge locale, senza salvataggio fotogrammi o dati biometrici.': 'sub',
  'Affluenza Stimata':'occ', 'Affluenza stimata':'occ', 'Dwell Medio (ms)':'dw','Dwell ms':'dw',
  'Soglia Trigger':'th','Avvia Analisi Camera Locale':'start','Invia Telemetria Anonima':'send',
  'Local AI Voice Assistant (Whisper / Ollama)':'title','Endpoint Whisper / Ollama Locale (solo loopback o IP LAN RFC1918)':'endpoint',
  'Salva Endpoint Locale':'save','Registra Audio Locale':'mic','Esegui Comando':'run','Sala Reception':'reception',
  'Switch English':'english','Passa a Italiano':'italian','Playlist Default':'playlist','Es. wayfinder:reception oppure locale:en':'intent',
  'AIRPORT FIDS':'title','TRAIN FIDS':'title','Sala Riunioni Alpha':'room','Nome sala':'roomName','URL Feed ICS':'ics',
  'SALA DISPONIBILE':'free','Nessuna riunione imminente':'none','Prenota Ad-Hoc (30m)':'book',
  'Applica Dashboard':'apply','Uptime Flotta':'uptime','Latenza Sync NTP':'latency','Cache Hit Offline':'cacheRate',
  'Intervallo refresh in secondi':'refresh','Refresh (s)':'refresh','URL Dashboard Grafana o Auth Proxy':'grafana',
  'WhySignage — Open-Source Multi-Zone Digital Signage':'def','Dynamic QR Hub':'title','Scan with smartphone':'sub',
  'In attesa metadati brano...':'wait','Scopri di più':'info','WordPress Live News':'title','Offline Cache':'cache','Salva & Aggiorna':'save',
  'Wayfinder Multi-Piano & Mobile QR':'title','Lingua':'language','Cerca destinazione':'search','Cerca sala, reception, ascensore...':'search',
  'Percorso PMR':'pmr','Apri Mappa Completa':'map','Loading...':'loading','Menu del Giorno':'def','In evidenza':'badge',
};

// Include only the plugin's own strings. No runtime network lookup is required.
export function localizePackage(dir, manifest) {
  const id = manifest.id.replace(/^com\.whysignage\./, '');
  const names = Object.fromEntries(languages.map(locale => {
    const {titles, details} = catalog[locale];
    if (!titles[id] || !details[id]) throw Error('Missing translation: ' + id + '/' + locale);
    return [locale, {name:titles[id], summary:details[id]}];
  }));
  writeFileSync(join(dir,'locales.json'),json(names)+'\n',{flag:'wx'});
  for (const layer of ['client_widget','dashboard_ui']) {
    const entry = manifest.layers[layer]?.entrypoint;
    if (!entry || id === 'matchday') continue;
    // Core grants snapshot access only to the exact built-in renderer.
    // It already ships all supported languages. Keep the dashboard localized.
    if (id === 'auth-dashboard-proxy' && layer === 'client_widget') continue;
    const file = join(dir, entry);
    const html = readFileSync(file, 'utf8');
    const dashboard = layer === 'dashboard_ui';
    const dictionaries = {};
    for (const locale of languages) {
      const {titles,details,labels,widgets,extra,saved,invalid,legal} = catalog[locale];
      if (dashboard) {
        const used = Object.fromEntries(Object.entries(labels).filter(([key]) => html.includes(key) || html.includes(key.replaceAll('&','&amp;')) || key === 'Save Configuration'));
        dictionaries[locale] = {locale,title:titles[id],detail:details[id],labels:used,saved,invalid,legal};
      } else {
        const all = {name:titles[id],loading:'…',english:'English',italian:'Italiano',playlist:'Playlist · default',
          intent:'wayfinder:reception / locale:en',info:'ⓘ',grafana:'Grafana / Auth Proxy URL',
          endpoint:'Whisper / Ollama · localhost / LAN RFC1918',refresh:labels['Refresh (sec)'],
          language:labels['Lingua / Locale'],roomName:labels['Nome Sala'],ics:labels['Feed ICS / CalDAV URL'],
          ...extra,...widgets[id]};
        dictionaries[locale] = Object.fromEntries(Object.entries(all).filter(([key]) =>
          key === 'name' || html.includes('wsCopy.'+key) || html.includes('wsCopy?.'+key) || Object.entries(staticKeys).some(([text,k]) =>
            k === key && html.includes(text.replaceAll('&','&amp;')))));
      }
    }
    const requested = dashboard ? "params.get('ui_locale')" :
      "params.get('lang') || params.get('locale') || window.__WHYSIGNAGE_CONTEXT__?.config?.locale";
    const usedKeys = Object.fromEntries(Object.entries(staticKeys).filter(([text]) =>
      html.includes(text.replaceAll('&','&amp;'))));
    const source = dashboard ? read('dashboard.js') : read('widget.js').replace('STATIC_KEYS', json(usedKeys));
    const code = '<script>(()=>{const params=new URLSearchParams(location.search);const dictionaries='+json(dictionaries)
      +';const locale=('+resolveLanguage.toString()+')('+requested+' || navigator.language,Object.keys(dictionaries));'
      + (dashboard ? '('+source+')(dictionaries[locale]);' : 'window.wsCopy=('+source+')(dictionaries,locale);')
      +'})();</script>';
    const position = dashboard ? html.indexOf('</head>') : html.indexOf('<script', html.indexOf('<body'));
    if (position < 0) throw Error('Missing localization insertion point: '+entry);
    writeFileSync(file,html.slice(0,position)+code+html.slice(position));
  }
}
