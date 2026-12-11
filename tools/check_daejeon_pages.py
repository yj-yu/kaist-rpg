"""Request a published city tile in each of the twelve geographic priority areas."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from urllib.parse import urljoin
from urllib.request import urlopen

from prepare_daejeon_pages import GEOMETRY_SHA

# One source tile per area, in the published order of the municipal priority audit.
SAMPLES = {
    "64_269": "1e40f3c3471086459b6da5571dd5a34b7395fe5fda86dbaea61fead0e8a6b3e8",
    "60_265": "3541e713499af624c5add5eeec24bacb81017736e9c58acd32ed59bf1c7c3829",
    "71_262": "f22eee82fabafe0b0748b273e38fccb57f3e3dde1634184fa3b548279dd53d0a",
    "72_253": "1a9512778c4e915fa28f178fbaa23ba627ad479f0d81656e2b5933348ac39ba3",
    "72_268": "a570c19eb03450f8b2c8728c31791e8b0a80831a03b721f90fe3a6732a719ccc",
    "66_270": "79f21c777b06d2fb7c3ad7f02d35fd56d8a06bd498db89b2d9cb06347b9b6836",
    "65_276": "bd27ab6a3119f8bc72b3be72fa9b7078063f6ee8e38a586b8617286aa9c8cc87",
    "78_275": "124d4cae45456f4075daefe445672ef172aa25768b3259c90ce21c28c3732014",
    "80_273": "18b40d5fa8b59468fa9323238c0c470118a5b0fa604eacb1e42cc2ca3ef1d184",
    "80_268": "77247e42118706fb8940224039b8e5f796ac87ca2e30a52cbb6e144787eb3c5f",
    "82_267": "19af4d39cb22d1dda2a2122d2aa5fad56c4b875f56f0493ed25b9b6401708033",
    "72_279": "6348cc546f24d6615689d2fcd6d26076414278146ddc65d55b83a9122b24c3e0"
}


def verify(base, revision):
    def read(path):
        target = urljoin(base.rstrip("/") + "/", "content/daejeon/" + path) + "?deploy=" + revision
        with urlopen(target, timeout=12) as response:
            return response.read()
    manifest = json.loads(read("manifest.json"))
    if manifest.get("coverage", {}).get("geometrySha256") != GEOMETRY_SHA:
        raise ValueError("Published manifest does not identify the verified full city dataset")
    names = {entry["file"] for region in manifest["regions"] for entry in region["chunks"]}
    if len(names) != 3462 or not manifest["preview"]:
        raise ValueError("Unexpected public city inventory")
    def probe(item):
        key, expected = item
        path = f"chunks/{key}.json"
        if path not in names or hashlib.sha256(read(path)).hexdigest() != expected:
            raise ValueError(f"Missing or changed public tile {key}")
    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(probe, SAMPLES.items()))
    if b"ODbL" not in read(manifest["licenseFile"]):
        raise ValueError("Public license notice missing")
    print(f"Verified {len(names)} manifest entries, 12 sampled tile digests and public attribution at {base}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("base")
    parser.add_argument("revision")
    args = parser.parse_args()
    verify(args.base, args.revision)
