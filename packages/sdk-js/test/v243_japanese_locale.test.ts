import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const pluginsRoot = join(__dirname, '..', '..', '..', 'plugins');

describe('v2.43 Japanese (ja) support across SDK plugins', () => {
  it('includes <option value="ja">日本語</option> across all multilingual plugin dashboards', () => {
    const multilingualDashboards = [
      'ai-studio',
      'airport-fids',
      'menu',
      'qr-hub',
      'queue',
      'train-fids',
      'wayfinder',
      'weather-pro',
    ];
    for (const id of multilingualDashboards) {
      const html = readFileSync(join(pluginsRoot, id, 'dashboard', 'index.html'), 'utf8');
      expect(html, `${id} dashboard must have ja option`).toContain('value="ja"');
      expect(html, `${id} dashboard must have 日本語 label`).toContain('日本語');
    }
  });

  it('supports Japanese (ja / 日本語) in localized plugin widgets and voice kiosk', () => {
    const menuWidget = readFileSync(join(pluginsRoot, 'menu', 'widget', 'index.html'), 'utf8');
    expect(menuWidget).toMatch(/\bja\s*:/);

    const queueWidget = readFileSync(join(pluginsRoot, 'queue', 'widget', 'index.html'), 'utf8');
    expect(queueWidget).toMatch(/\bja\s*:/);

    const wayfinderWidget = readFileSync(join(pluginsRoot, 'wayfinder', 'widget', 'index.html'), 'utf8');
    expect(wayfinderWidget).toContain('value="ja"');
    expect(wayfinderWidget).toContain('日本語');

    const localizerWidget = readFileSync(join(pluginsRoot, 'auto-localizer', 'widget', 'index.html'), 'utf8');
    expect(localizerWidget).toContain("ja: '日本語'");

    const voiceWidget = readFileSync(join(pluginsRoot, 'ai-voice-kiosk', 'widget', 'index.html'), 'utf8');
    expect(voiceWidget).toContain("quickIntent('locale:ja')");
    expect(voiceWidget).toContain('日本語');
  });

  it('supports JPY currency in scan-and-check manifest and widget', () => {
    const manifest = JSON.parse(readFileSync(join(pluginsRoot, 'scan-and-check', 'plugin.json'), 'utf8'));
    const currencyField = (manifest.settings_schema || []).find((f: { key: string }) => f.key === 'currency');
    expect(currencyField).toBeTruthy();
    expect(currencyField.options).toContain('JPY');

    const scanWidget = readFileSync(join(pluginsRoot, 'scan-and-check', 'widget', 'index.html'), 'utf8');
    expect(scanWidget).toContain("code === 'JPY'");
    expect(scanWidget).toContain('¥');
  });
});
