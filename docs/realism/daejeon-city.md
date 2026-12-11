# Daejeon city expansion (phase 1)

The existing KAIST campus and the hand-surveyed Eoeun/Gung map remain unchanged.
This branch creates a staged import of KoreaWorld's nationwide 500 m tiles, not a claim that Daejeon is playable yet.

## Reproduce

From the KAIST repository, with Python 3 and Git:

```sh
git clone https://github.com/yj-yu/koreaworld-rpg.git ../koreaworld-rpg
git -C ../koreaworld-rpg checkout 1bead1e4679fa0e8941d913acea26faf318873a3
python -m unittest discover -s tools -p test_import_daejeon_chunks.py
python tools/import_daejeon_chunks.py ../koreaworld-rpg --workers 12 --output /tmp/daejeon-staging
```

Do not commit the entire staging output until tile sizes, licenses, and runtime budgets
have been reviewed. The 4 x 3 geographic partition provides 12 independently assigned
import jobs; the worker pool is not 12 autonomous AI agents. No current runtime loads
these files.

## Integration order

1. Import and audit source tiles: missing macros, geometry, road seams, sign locations.
2. Define the authoritative municipal boundary and include all urban districts. The
   current rectangle is provisional, not the official city boundary.
3. Establish a campus exclusion mask that preserves existing building indices,
   surveyed footprints and terrain. Retain the high-quality Gung/Eoeun assets.
4. Stream 500 m tiles around the player with a capped active set; use merged geometry
   and distance-based LOD as in KoreaWorld. Do not append a city to the monolithic
   campus scene at startup. Integrate terrain, road collision, walking and driving.
5. Assign detailed passes to Yuseong center, Noeun, Doryong/Sinseong, Gwanpyeong/Jeonmin,
   Dunsan/Tanbang, Wolpyeong/Galma, Doan/Gwanjeo, Daeheung/Eunhaeng/Seonhwa,
   Daejeon Station/central market, Yongjeon/Gayang, Daedeok/Songchon, and southern
   Jung-gu/outskirts. These are planning labels, not the rectangular importer zones.
6. Audit actual landmarks, storefronts, intersections and river bridges independently.
   Add missing road names and full footprints from their source datasets rather than
   claiming capped source tiles are exhaustive. Record observed versus estimated height.
7. Require baseline campus regression, real tile imports, seam and collision tests,
   browser screenshots, and low-tier performance checks before enabling city by default.

## Sources and attribution

KoreaWorld code: MIT, copyright 2026 Youngjae Yu and SeoulWorld RPG Contributors.
See [upstream LICENSE](https://github.com/yj-yu/koreaworld-rpg/blob/1bead1e4679fa0e8941d913acea26faf318873a3/LICENSE)
for full text and separate data terms. Nationwide building data uses VWorld and
Overture sources; road data uses MOIS road-name address records. OSM and
Overture-derived footprints follow ODbL-1.0, public records KOGL Type 1 as stated
upstream. Review attribution, redistribution and share-alike obligations before
publishing generated assets. Commercial names have source positions but do not
establish current occupancy or storefront appearances.

The upstream national format limits some dense tiles to 440 buildings and 1200 road
runs. Heights can be estimated. Imported coordinates are in the KAIST projection,
not exact survey-grade geodetic distances. No claim of complete coverage is made.
