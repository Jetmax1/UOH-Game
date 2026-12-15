/**
 * Reads ground heights for one map area (areas.mjs) from the Copernicus GLO-30 elevation
 * model (30 m grid) and saves them to the area's sources file (areas.mjs). Run it by
 * hand; the build itself never touches the network.
 *
 * The 1°×1° tile is a Cloud-Optimised GeoTIFF on the AWS Open Data registry
 * (https://registry.opendata.aws/copernicus-dem/). Only the blocks covering
 * the area are downloaded with HTTP range requests, a few hundred KB, not the
 * whole tile.
 *
 * Note: GLO-30 is a surface model. Where trees or buildings are dense it reads
 * their tops, not the ground, so it is smoothed and clamped in build.mjs.
 *
 * Usage: node tools/map3d/fetch-dem.mjs [--area campus|north_core]   (default: campus)
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fromUrl } from 'geotiff';
import { areaFromArgs } from './areas.mjs';

const AREA = areaFromArgs();

const OUT = AREA.sources.dem;
const TILE = 'Copernicus_DSM_COG_10_N17_00_E078_00_DEM';
const URL_ = `https://copernicus-dem-30m.s3.amazonaws.com/${TILE}/${TILE}.tif`;

const PAD_DEG = 0.0006; // about 60 m around the area, so edges can be interpolated

const tiff = await fromUrl(URL_);
const image = await tiff.getImage();
const [originLon, originLat] = image.getOrigin(); // top-left corner of the tile
const [resLon, resLat] = image.getResolution(); // resLat is negative
const width = image.getWidth();
const height = image.getHeight();

const { south, north, west, east } = AREA.bbox;
const col0 = Math.max(0, Math.floor((west - PAD_DEG - originLon) / resLon));
const col1 = Math.min(width, Math.ceil((east + PAD_DEG - originLon) / resLon));
const row0 = Math.max(0, Math.floor((north + PAD_DEG - originLat) / resLat));
const row1 = Math.min(height, Math.ceil((south - PAD_DEG - originLat) / resLat));

const [band] = await image.readRasters({ window: [col0, row0, col1, row1] });
const cols = col1 - col0;
const rows = row1 - row0;

const dem = {
  source: `Copernicus DEM GLO-30, tile ${TILE}`,
  url: URL_,
  attribution: 'Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.',
  fetched: new Date().toISOString().slice(0, 10),
  // Lat/lon of the centre of the top-left sample, and the step between samples.
  lat0: originLat + (row0 + 0.5) * resLat,
  lon0: originLon + (col0 + 0.5) * resLon,
  dLat: resLat,
  dLon: resLon,
  cols,
  rows,
  heights: Array.from(band, (h) => Math.round(h * 10) / 10) // metres above the EGM2008 geoid, row-major from the north-west
};

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(dem));
const min = Math.min(...dem.heights);
const max = Math.max(...dem.heights);
console.log(`Wrote ${OUT}: ${cols} × ${rows} samples, ${min}–${max} m.`);
