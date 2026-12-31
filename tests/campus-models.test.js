// The third-party models the game ships (campus/public/models/, made by tools/assets/prepare-models.mjs): all present,
// glTF that parses, only the textures we use, and small enough for phones.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLIPS, NATURE, NPC_CLIPS, HAIR } from '../tools/assets/prepare-models.mjs';
import { load } from '../tools/assets/gltf-lite.mjs';

const DIR = fileURLToPath(new URL('../campus/public/models/', import.meta.url));
const size = (d) => readdirSync(d).reduce((s, f) => s + statSync(join(d, f)).size, 0);

describe('shipped models', () => {
  it('has the character, its hair and every clip the game plays', () => {
    for (const f of ['Superhero_Male_FullBody.gltf', 'Hair_SimpleParted.gltf', 'anims.glb']) expect(existsSync(join(DIR, 'character', f)), f).toBe(true);
    const { g } = load(join(DIR, 'character', 'anims.glb'));
    expect(g.animations.map((a) => a.name).sort()).toEqual([...CLIPS].sort());
    expect(g.meshes ?? []).toEqual([]); // clips only, no mesh
  });

  it('has every nature model, each referencing files that exist and no normal or roughness maps', () => {
    for (const m of NATURE) {
      const f = join(DIR, 'nature', `${m}.gltf`), g = JSON.parse(readFileSync(f, 'utf8'));
      for (const b of g.buffers) expect(existsSync(join(DIR, 'nature', decodeURIComponent(b.uri))), `${m} buffer`).toBe(true);
      for (const i of g.images ?? []) expect(existsSync(join(DIR, 'nature', decodeURIComponent(i.uri))), `${m} ${i.uri}`).toBe(true);
      for (const mat of g.materials ?? []) { expect(mat.normalTexture).toBeUndefined(); expect(mat.pbrMetallicRoughness?.metallicRoughnessTexture).toBeUndefined(); }
    }
  });

  it('has the people on campus: a female body, the other hairstyles and their own clips', () => {
    for (const f of ['Superhero_Female_FullBody.gltf', ...HAIR.map(h => `${h}.gltf`), 'npc-anims.glb']) expect(existsSync(join(DIR, 'character', f)), f).toBe(true);
    const { g } = load(join(DIR, 'character', 'npc-anims.glb'));
    expect(g.animations.map((a) => a.name).sort()).toEqual([...NPC_CLIPS].sort());
  });

  it('stays small: under 1.6 MB for the player (loaded at start), 2 MB more for the people (loaded near them), 1.8 MB for nature', () => {
    const files = readdirSync(join(DIR, 'character')), sz = f => statSync(join(DIR, 'character', f)).size;
    const player = ['Superhero_Male_FullBody.gltf', 'Superhero_Male_FullBody.bin', 'T_Superhero_Male_Dark.webp', 'T_Eye_Brown.webp', 'Hair_SimpleParted.gltf', 'Hair_SimpleParted.bin', 'T_Hair_1_BaseColor.webp', 'anims.glb'];
    expect(player.reduce((n, f) => n + sz(f), 0)).toBeLessThan(1.6e6);
    expect(files.filter(f => !player.includes(f)).reduce((n, f) => n + sz(f), 0)).toBeLessThan(2e6);
    expect(size(join(DIR, 'nature'))).toBeLessThan(1.8e6);
  });
});
