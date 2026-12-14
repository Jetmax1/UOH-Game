import { readFileSync } from 'node:fs';
import { masterWorldConfig, sectionConfigs } from '../src/data/map/worldData.js';
import { SECTION_OFFSETS } from '../src/game/LocationRegistry.js';

const readData = name => JSON.parse(readFileSync(new URL(`../src/data/${name}.json`, import.meta.url)));
const snapshot = {
  schema: 1,
  masterWorldConfig,
  sectionOffsets: SECTION_OFFSETS,
  sections: sectionConfigs,
  locations: readData('locations'),
  npcs: readData('npcs')
};

process.stdout.write(JSON.stringify(snapshot, null, 2) + '\n');
