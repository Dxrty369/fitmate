import { readFileSync, statSync, writeFileSync } from 'node:fs';

const [version, buildVersion, repository] = process.argv.slice(2);
if (!version || !buildVersion || !repository) {
  console.error('usage: node scripts/update-altstore-source.mjs <version> <buildVersion> <owner/repo>');
  process.exit(1);
}

const path = 'altstore/source.json';
const source = JSON.parse(readFileSync(path, 'utf8'));
const app = source.apps[0];
const release = app.versions[0];
const date = new Date().toISOString().slice(0, 10);
const tag = `ios-v${version}`;
const releaseURL = `https://github.com/${repository}/releases/tag/${tag}`;

release.version = version;
release.buildVersion = buildVersion;
release.date = date;
release.size = statSync('FitMate.ipa').size;
release.downloadURL = `https://github.com/${repository}/releases/download/${tag}/FitMate.ipa`;

source.news = [
  {
    title: `FitMate ${version}`,
    identifier: `release-${version}`,
    caption: 'Нове оновлення FitMate',
    date,
    tintColor: '#C8F542',
    url: releaseURL,
  },
];

writeFileSync(path, `${JSON.stringify(source, null, 2)}\n`);
console.log(`source.json → ${version} (${release.buildVersion}), ${release.size} bytes`);
