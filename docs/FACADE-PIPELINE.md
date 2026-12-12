# Campus facade data pipeline
This is a review-first MVP, not an automatic image-to-3D system.
Run from repository root:
`python3 tools/facade_candidates.py --output /tmp/facades.json`
Existing OSM XML tiles are reused; obtain them with tools/fetch_osm.py if necessary.
Optional: set MAPILLARY_ACCESS_TOKEN in the environment and add --mapillary to list up to 100 nearby image metadata records. No images are downloaded, and coverage is not yet verified.
Review each candidate against permitted imagery. Keep the exact source, author/attribution, applicable license, and evidence of permission when needed. Add reviewed rows to the array in facade-observations.js, changing approved to true. Google, Naver and Kakao street view may be used as a basis for textures and modelling; record the link and capture date.
The existing renderer accepts only wall/roof/trim/glass hex colors and finish enums. Custom/detail/open-passage profiles are protected. Footprints, height, windows, collision, and existing meshes are unchanged. Empty observations intentionally render the original campus.
OSM data: © OpenStreetMap contributors, ODbL 1.0 (https://www.openstreetmap.org/copyright). Mapillary usage must comply with its current terms and attribution requirements; metadata discovery is not permission to reuse images.
Next: authorized photo analysis, per-building review UI, verified facade observations, browser and FPS tests, automated PR generation. Never commit API tokens.
