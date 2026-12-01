#!/usr/bin/env python3
"""Build a private-review Mapillary evidence atlas for KAIST campus.
No access token or raw image bytes are written to the repository/artifact.
The HTML embeds Mapillary-hosted thumbnails with creator attribution and links.
"""
import argparse, datetime as dt, html, json, os, pathlib, sys, time, io, math
from urllib.request import Request
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

API = "https://graph.mapillary.com"
FIELDS = "id,geometry,computed_geometry,thumb_256_url,captured_at,compass_angle,is_pano,sequence,creator"
LIMIT = 2000

def get_json(url, token):
    req = Request(url, headers={"Authorization": "OAuth " + token, "User-Agent": "KAIST-RPG-Mapillary-Evidence/1.0"})
    with urlopen(req, timeout=35) as response:
        return json.load(response)

def creator_id(value):
    if isinstance(value, dict): return str(value.get("id", "") or "")
    return str(value or "")

def coords(image):
    for key in ("computed_geometry", "geometry"):
        value = image.get(key)
        if isinstance(value, dict):
            xy = value.get("coordinates")
            if isinstance(xy, list) and len(xy) >= 2: return [float(xy[0]), float(xy[1])]
    return None

def query_box(box, token, depth=0, tile_name=""):
    params = urlencode({"bbox": ",".join(f"{v:.8f}" for v in box), "fields": FIELDS, "limit": LIMIT})
    data = get_json(API + "/images?" + params, token)
    images = data.get("data", [])
    if len(images) < LIMIT or depth >= 3:
        return [(x, tile_name) for x in images]
    # Bounding-box queries have a per-request cap; subdivide capped cells to avoid silently truncating dense roads.
    west, south, east, north = box
    mx, my = (west + east) / 2, (south + north) / 2
    out = []
    for suffix, sub in [
        ("a", [west, south, mx, my]), ("b", [mx, south, east, my]),
        ("c", [west, my, mx, north]), ("d", [mx, my, east, north])
    ]:
        out.extend(query_box(sub, token, depth + 1, tile_name + suffix))
    return out

def point_segment_distance(px, pz, ax, az, bx, bz):
    dx, dz = bx-ax, bz-az
    denom = dx*dx + dz*dz
    t = max(0.0, min(1.0, ((px-ax)*dx + (pz-az)*dz) / denom)) if denom else 0.0
    return ((px-(ax+t*dx))**2 + (pz-(az+t*dz))**2) ** .5

def inside_polygon(px, pz, polygon):
    inside = False
    j = len(polygon)-1
    for i in range(len(polygon)):
        ax, az = polygon[i]; bx, bz = polygon[j]
        if (az > pz) != (bz > pz) and px < (bx-ax)*(pz-az)/(bz-az) + ax:
            inside = not inside
        j = i
    return inside

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", default="tools/site.json")
    ap.add_argument("--campus", default="campus.json")
    ap.add_argument("--out", default="mapillary-evidence")
    args = ap.parse_args()
    token = os.environ.get("MAPILLARY_TOKEN", "").strip()
    if not token:
        print("FAIL: Mapillary token secret is unavailable (value not printed).", file=sys.stderr)
        return 2
    site = json.loads(pathlib.Path(args.site).read_text(encoding="utf-8"))
    campus = json.loads(pathlib.Path(args.campus).read_text(encoding="utf-8"))
    origin_lon, origin_lat = site["origin"]
    lon_scale = 111320.0 * __import__("math").cos(__import__("math").radians(origin_lat))
    buildings = [(b.get("d") or b.get("n") or "건물", b.get("n") or "", b.get("c"), b.get("p") or [])
                 for b in campus.get("b", []) if b.get("c") and b.get("p") and (b.get("d") or b.get("n"))]
    campus_polygons = campus.get("campus", [])
    roads = [(r.get("n") or r.get("t") or "도로", r.get("t") or "", r.get("p") or [])
             for r in campus.get("r", []) if len(r.get("p") or []) >= 2]
    west, south, east, north = site["bbox"]
    cols, rows = site.get("tiles", [3, 3])
    unique = {}
    tile_counts = {}
    for row in range(rows):
        for col in range(cols):
            box = [west + (east-west)*col/cols, south + (north-south)*row/rows,
                   west + (east-west)*(col+1)/cols, south + (north-south)*(row+1)/rows]
            label = f"tile-{row+1}-{col+1}"
            records = query_box(box, token, tile_name=label)
            tile_counts[label] = len(records)
            for item, leaf in records:
                key = str(item.get("id", ""))
                if key and key not in unique: unique[key] = (item, leaf or label)
            print(f"{label}: {len(records)} image references")
    images = []
    for item, tile in unique.values():
        point = coords(item)
        images.append({
            "id": str(item.get("id")),
            "url": "https://www.mapillary.com/app/?pKey=" + str(item.get("id")),
            "thumbnail": item.get("thumb_256_url"),
            "coordinates": point,
            "captured_at_ms": item.get("captured_at"),
            "compass_angle": item.get("compass_angle"),
            "is_pano": bool(item.get("is_pano")),
            "sequence_id": (item.get("sequence") or {}).get("id") if isinstance(item.get("sequence"), dict) else item.get("sequence"),
            "creator_id": creator_id(item.get("creator")),
            "tile": tile,
        })
    # Resolve creator usernames once per unique contributor for correct CC BY-SA attribution.
    creators = sorted({x["creator_id"] for x in images if x["creator_id"]})
    usernames = {}
    for cid in creators:
        try:
            obj = get_json(API + "/" + cid + "?" + urlencode({"fields": "username"}), token)
            usernames[cid] = obj.get("username") or "Mapillary contributor"
        except Exception:
            usernames[cid] = "Mapillary contributor"
    for item in images:
        item["creator_username"] = usernames.get(item["creator_id"], "Mapillary contributor")
        ms = item["captured_at_ms"]
        item["captured_at"] = dt.datetime.fromtimestamp(ms/1000, dt.timezone.utc).isoformat() if isinstance(ms, (int,float)) else None
        if item["coordinates"]:
            lon, lat = item["coordinates"]
            px = (lon-origin_lon) * lon_scale
            pz = (origin_lat-lat) * 111320.0
            in_campus = any(inside_polygon(px,pz,poly) for poly in campus_polygons)
            campus_edge = 0.0 if in_campus else min(
                point_segment_distance(px,pz,*poly[i],*poly[(i+1)%len(poly)])
                for poly in campus_polygons for i in range(len(poly))
            ) if campus_polygons else float("inf")
            item["inside_campus"] = in_campus
            item["campus_edge_distance_m"] = round(campus_edge,1) if math.isfinite(campus_edge) else None
            nearest_building = (None, float("inf"))
            for code, name, center, polygon in buildings:
                distance = 0.0 if inside_polygon(px, pz, polygon) else min(
                    point_segment_distance(px,pz,*polygon[i],*polygon[(i+1)%len(polygon)])
                    for i in range(len(polygon))
                )
                if distance < nearest_building[1]: nearest_building = ((code, name), distance)
            if nearest_building[0] and nearest_building[1] <= 100:
                item["nearest_building_code"], item["nearest_building_name"] = nearest_building[0]
                item["building_distance_m"] = round(nearest_building[1], 1)
            nearest_road = (None, float("inf"))
            for name, kind, points in roads:
                distance = min(point_segment_distance(px,pz,*points[i],*points[i+1]) for i in range(len(points)-1))
                if distance < nearest_road[1]: nearest_road = ((name,kind),distance)
            if nearest_road[0] and nearest_road[1] <= 30:
                item["nearest_road_name"], item["nearest_road_type"] = nearest_road[0]
                item["road_distance_m"] = round(nearest_road[1], 1)
    images.sort(key=lambda x: (x["tile"], x["captured_at"] or "", x["id"]))
    out = pathlib.Path(args.out); out.mkdir(parents=True, exist_ok=True)
    manifest = {
        "campus": site["name"], "bbox": site["bbox"], "tiles": tile_counts,
        "total_unique_images": len(images), "creators": len(creators),
        "images_with_coordinates": sum(bool(x["coordinates"]) for x in images),
        "inside_campus_images": sum(x.get("inside_campus", False) for x in images),
        "within_50m_of_campus": sum((x.get("campus_edge_distance_m") is not None and x["campus_edge_distance_m"] <= 50) for x in images),
        "within_100m_of_campus": sum((x.get("campus_edge_distance_m") is not None and x["campus_edge_distance_m"] <= 100) for x in images),
        "panoramas": sum(x["is_pano"] for x in images),
        "building_matches": dict(__import__("collections").Counter(x.get("nearest_building_code") for x in images if x.get("nearest_building_code"))),
        "road_matches": dict(__import__("collections").Counter(x.get("nearest_road_name") for x in images if x.get("nearest_road_name"))),
        "license": "Mapillary imagery: CC BY-SA (see Mapillary license page)",
        "attribution_policy": "Each preview links to its original Mapillary image and names its contributor where available.",
        "sources": ["https://www.mapillary.com/app/", "https://help.mapillary.com/hc/en-us/articles/115001770409-CC-BY-SA-license-for-open-data"],
        "images": images,
    }
    # Download a small, evenly spaced review sample only. The complete inventory stays metadata-only.
    thumbs_dir = out / "thumbs"; thumbs_dir.mkdir(exist_ok=True)
    selected = []
    by_tile = {}
    review_pool = [x for x in images if x.get("campus_edge_distance_m") is not None and x["campus_edge_distance_m"] <= 100]
    if not review_pool: review_pool = images
    for item in review_pool: by_tile.setdefault(item["tile"].split("a")[0].split("b")[0].split("c")[0].split("d")[0], []).append(item)
    # Use one dozen views per populated original tile to avoid over-representing dense sequences.
    for tile, rows_in_tile in sorted(by_tile.items()):
        rows_in_tile = sorted(rows_in_tile, key=lambda x: (x.get("captured_at") or "", x["id"]))
        count = min(12, len(rows_in_tile))
        for index in sorted({round(i*(len(rows_in_tile)-1)/max(1,count-1)) for i in range(count)}):
            selected.append(rows_in_tile[index])
    # Query machine-detected street objects on the review sample, not on every frame.
    detection_totals = {}
    for item in selected:
        try:
            query = urlencode({"fields": "id,value,created_at"})
            result = get_json(API + "/" + item["id"] + "/detections?" + query, token)
            counts = {}
            for detection in result.get("data", []):
                value = detection.get("value") or "unknown"
                counts[value] = counts.get(value, 0) + 1
            item["detection_counts"] = counts
            for value, count in counts.items(): detection_totals[value] = detection_totals.get(value, 0) + count
        except Exception as error:
            item["detection_counts"] = {}
            print("Detection lookup unavailable for image " + item["id"] + ": " + type(error).__name__)
    downloaded = []
    for item in selected:
        thumb = item.get("thumbnail")
        if not thumb: continue
        try:
            request = Request(thumb, headers={"User-Agent": "KAIST-RPG-Mapillary-Evidence/1.0"})
            with urlopen(request, timeout=20) as response: raw = response.read()
            (thumbs_dir / (item["id"] + ".jpg")).write_bytes(raw)
            item["preview_path"] = "thumbs/" + item["id"] + ".jpg"
            downloaded.append(item)
        except Exception as error:
            print("Preview unavailable for image " + item["id"] + ": " + type(error).__name__)
    # Build attributed contact sheets so the visual audit can be inspected without embedding photos in the game.
    try:
        from PIL import Image, ImageDraw, ImageFont
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 12)
        font_bold = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
        for sheet_index in range(0, len(downloaded), 12):
            group = downloaded[sheet_index:sheet_index+12]
            sheet = Image.new("RGB", (1280, 900), "#17212b")
            draw = ImageDraw.Draw(sheet)
            for offset, item in enumerate(group):
                col, row = offset % 4, offset // 4
                x, y = col*320, row*300
                photo = Image.open(thumbs_dir / (item["id"] + ".jpg")).convert("RGB")
                photo.thumbnail((304, 192))
                sheet.paste(photo, (x+8, y+8))
                caption = f'{item["tile"]} · {(item.get("captured_at") or "")[:10]}'
                draw.text((x+8,y+207),caption,font=font_bold,fill="#f0f5fa")
                draw.text((x+8,y+226),f'by {item["creator_username"]} · Mapillary CC BY-SA 4.0',font=font,fill="#d3dfeb")
                draw.text((x+8,y+244),f'heading {item.get("compass_angle") or "?"}° · {item["id"]}',font=font,fill="#b4c3d1")
                road = item.get("nearest_road_name","")
                building = item.get("nearest_building_code","")
                draw.text((x+8,y+262),(building+" / "+road)[:42],font=font,fill="#9ecbff")
            sheet.save(out / f"contact-sheet-{sheet_index//12+1:02d}.jpg", quality=88, optimize=True)
    except Exception as error:
        print("Contact sheet generation skipped: " + type(error).__name__)
    manifest["preview_samples"] = len(downloaded)
    manifest["sampled_object_detections"] = detection_totals
    manifest["preview_files"] = [f"contact-sheet-{i:02d}.jpg" for i in range(1, math.ceil(len(downloaded)/12)+1)]
    (out / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    cards = []
    for item in images:
        point = item["coordinates"] or [None, None]
        latlon = f'{point[1]:.6f}, {point[0]:.6f}' if point[0] is not None else "위치 정보 없음"
        captured = (item["captured_at"] or "촬영일 정보 없음")[:10]
        heading = f'{item["compass_angle"]:.0f}°' if isinstance(item["compass_angle"], (int,float)) else "방향 미상"
        pano = " · 360°" if item["is_pano"] else ""
        thumb = item.get("preview_path") or item["thumbnail"]
        preview = f'<img loading="lazy" src="{html.escape(thumb, quote=True)}" alt="Mapillary image {html.escape(item["id"])}">' if thumb else '<div class="noimg">미리보기 없음</div>'
        cards.append(f'<article>{preview}<div class="meta"><b>{html.escape(item["tile"])}</b> · {captured}<br>{html.escape(item["creator_username"])} · {heading}{pano}<br>{latlon} · {"캠퍼스 내부" if item.get("inside_campus") else str(item.get("campus_edge_distance_m"))+"m 경계 밖"}<br>{("건물: "+html.escape(item.get("nearest_building_code",""))+" · "+html.escape(item.get("nearest_building_name",""))+" ("+str(item.get("building_distance_m"))+"m)") if item.get("nearest_building_code") else "건물 매칭 없음"}<br>{("도로: "+html.escape(item.get("nearest_road_name",""))+" ("+str(item.get("road_distance_m"))+"m)") if item.get("nearest_road_name") else "도로 매칭 없음"}<br><a href="{html.escape(item["url"], quote=True)}" target="_blank" rel="noopener">Mapillary 원본 보기 ↗</a><br><small>Image ID: {html.escape(item["id"])} · CC BY-SA</small></div></article>')
    page = f'''<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>KAIST Mapillary evidence atlas</title>
<style>body{{font:14px system-ui;margin:24px;background:#111923;color:#e9eef5}}h1{{font-size:24px}}.summary{{padding:14px;background:#1d2a38;border-radius:10px;margin:14px 0}}.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}}article{{background:#202d3b;border-radius:10px;overflow:hidden}}img{{width:100%;height:190px;object-fit:cover;background:#0c1118}}.meta{{padding:10px;line-height:1.7}}a{{color:#9ecbff}}small{{color:#aeb9c6}}.noimg{{height:190px;display:grid;place-items:center}}</style>
<h1>KAIST 대전 본원 · Mapillary 거리 사진 인덱스</h1><div class="summary">고유 이미지 {len(images)}개 · 캠퍼스 내부 {manifest["inside_campus_images"]}개 · 100m 이내 {manifest["within_100m_of_campus"]}개 · 미리보기 {len(downloaded)}개<br>타일별 조회: {html.escape(json.dumps(tile_counts, ensure_ascii=False))}<br>이미지는 Mapillary 원본 서버에서 불러오며, 각 카드에 촬영자·원본 링크·CC BY-SA 출처를 표시합니다. 이미지 자체는 이 아티팩트에 복제하지 않습니다.</div><div class="grid">{''.join(cards)}</div></html>'''
    (out / "index.html").write_text(page, encoding="utf-8")
    print(f"PASS: collected {len(images)} unique KAIST image references across {len(tile_counts)} tiles.")
    print(f"PASS: {manifest['images_with_coordinates']} have coordinates; {manifest['inside_campus_images']} fall inside the campus polygon; {manifest['panoramas']} are panoramas; {len(creators)} creators.")
    print("Top sampled Mapillary object detections: " + json.dumps(sorted(detection_totals.items(), key=lambda x: -x[1])[:20], ensure_ascii=False))
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
