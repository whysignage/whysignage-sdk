import {createHash} from 'node:crypto';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,mkdirSync,copyFileSync,readdirSync,rmSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {languages,localizePackage,resolveLanguage} from './package.mjs';

test('locale resolution preserves region and rejects invalid input',()=>{
  assert.equal(languages.length,14);
  for(const locale of languages) assert.equal(resolveLanguage(locale,languages),locale);
  assert.equal(resolveLanguage('pt_BR',languages),'pt-BR');
  assert.equal(resolveLanguage('ar-EG',languages),'ar');
  assert.equal(resolveLanguage('__proto__',languages),'en');
});

test('all official packages ship offline copy and localized HTML',()=>{
  const base=fileURLToPath(new URL('../../',import.meta.url));
  const plugins=readdirSync(join(base,'plugins'),{withFileTypes:true}).filter(x=>x.isDirectory())
    .map(x=>join(base,'plugins',x.name));
  plugins.push(join(base,'examples','hello-ticker'));
  assert.equal(plugins.length,35);
  for (const plugin of plugins) {
    const dir=mkdtempSync(join(tmpdir(),'ws-i18n-'));
    try {
      const manifest=JSON.parse(readFileSync(join(plugin,'plugin.json'),'utf8'));
      const files=[manifest.layers.client_widget, manifest.layers.dashboard_ui].filter(Boolean).map(x=>x.entrypoint);
      for(const path of files) {
        mkdirSync(dirname(join(dir,path)),{recursive:true});
        copyFileSync(join(plugin,path),join(dir,path));
      }
      localizePackage(dir,manifest);
      const names=JSON.parse(readFileSync(join(dir,'locales.json'),'utf8'));
      for(const locale of languages) assert.ok(names[locale].name && names[locale].summary);
      for(const file of files) {
        const html=readFileSync(join(dir,file),'utf8');
        if (manifest.id === 'com.whysignage.auth-dashboard-proxy' && file === 'widget/index.html') {
          assert.equal(manifest.min_core_version, '2.54.10');
          // CatalogPluginAssets, Core v2.54.18. HTML is already multilingual.
          assert.equal(createHash('sha256').update(html).digest('hex'),
            '12e1852146ccd241c6ad16a5390e58acc7c2979557a116ace0d3b5baa162941b');
          for (const locale of languages) assert.ok(html.includes(locale+':{') || html.includes("'"+locale+"':{"), locale);
        } else {
          for(const locale of languages) assert.ok(html.includes(JSON.stringify(locale)),manifest.id+' '+locale);
        }
        for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
          // Parse without executing the widget or its network requests.
          new Function(m[1]);
        }
        if(file.startsWith('dashboard/')) assert.ok(html.includes('ui_locale'));
        if(manifest.id==='com.whysignage.matchday') assert.ok(Buffer.byteLength(html)<=96*1024);
      }
    } finally { rmSync(dir,{recursive:true,force:true}); }
  }
});
