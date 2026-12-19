import { readFileSync, writeFileSync } from 'node:fs';

const [version, build] = process.argv.slice(2);
if (!version || !build) {
  console.error('usage: node scripts/bump-version.mjs <version> <build>');
  process.exit(1);
}

const path = 'app.json';
const config = JSON.parse(readFileSync(path, 'utf8'));
config.expo.version = version;
config.expo.ios = { ...config.expo.ios, buildNumber: build };
writeFileSync(path, `${JSON.stringify(config, null, 2)}\n`);
console.log(`app.json → version ${version}, iOS build ${build}`);
