"""Build the offline audit geometry from two pinned national GeoJSON files (requires GDAL/GEOS)."""
import argparse
import hashlib
import json
from pathlib import Path

from osgeo import ogr, osr

LEGAL_HASH = "ca8d03b0df83e5d90f78b83090ef0ef03143c1be339cce9c448260005ac1e004"
ADMIN_HASH = "843ece3a0b3429742cd4a1b699cc13987a88b5e5401f382e7fdaaa194ea5e605"
# Editorial study districts. First named legal dong supplies the primary interior anchor.
GROUPS = [
    ("yuseong-center", "유성 도심", "유성구", "봉명동 장대동 구암동"),
    ("noeun", "노은", "유성구", "노은동 지족동 반석동"),
    ("doryong-sinseong", "도룡/신성", "유성구", "도룡동 신성동"),
    ("gwanpyeong-jeonmin", "관평/전민", "유성구", "관평동 전민동"),
    ("dunsan-tanbang", "둔산/탄방", "서구", "둔산동 탄방동"),
    ("wolpyeong-galma", "월평/갈마", "서구", "월평동 갈마동"),
    ("doan-gwanjeo", "도안/관저", "서구", "도안동 관저동"),
    ("daeheung-eunhaeng-seonhwa", "대흥/은행/선화", "중구", "대흥동 은행동 선화동"),
    ("station-market", "대전역/중앙시장", "동구", "정동 원동 중동"),
    ("yongjeon-gayang", "용전/가양", "동구", "용전동 가양동"),
    ("daedeok-songchon", "대덕/송촌", "대덕구", "송촌동 중리동 비래동"),
    ("junggu-south", "중구 남부/외곽", "중구", "산성동 사정동 안영동 무수동 구완동 침산동 목달동 정생동 어남동 금동"),
]


def read_features(path, expected):
    data = path.read_bytes()
    if hashlib.sha256(data).hexdigest() != expected:
        raise ValueError(f"Unexpected checksum for {path}")
    return json.loads(data)["features"]


def crs(epsg):
    result = osr.SpatialReference()
    result.ImportFromEPSG(epsg)
    result.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    return result


def build(legal, admin):
    wgs, metres = crs(4326), crs(5179)
    project = osr.CoordinateTransformation(wgs, metres)
    unproject = osr.CoordinateTransformation(metres, wgs)

    def projected(feature):
        geom = ogr.CreateGeometryFromJson(json.dumps(feature["geometry"]))
        if geom.Transform(project) != 0:
            raise ValueError("Invalid WGS84 geometry")
        return geom

    def union(geoms):
        rings = ogr.Geometry(ogr.wkbMultiPolygon)
        for geom in geoms:
            geom = ogr.ForceToMultiPolygon(geom.MakeValid())
            for poly in geom:
                rings.AddGeometry(poly)
        result = rings.UnionCascaded()
        if not result or result.IsEmpty() or not result.IsValid():
            raise ValueError("Invalid district union")
        return result

    def point(geom):
        geom.Transform(unproject)
        return [round(geom.GetX(), 7), round(geom.GetY(), 7)]

    def feature(props, geom):
        geom.Transform(unproject)
        return {"type": "Feature", "properties": props,
                "geometry": json.loads(geom.ExportToJson(options=["COORDINATE_PRECISION=7"]))}

    city = [f for f in read_features(admin, ADMIN_HASH) if f["properties"]["sido"] == "30"]
    if len(city) != 82:
        raise ValueError("Expected 82 statistical dong in Daejeon")
    outer = union(projected(f) for f in city)
    features = [feature({"id": "daejeon-city", "source": "sgis-20261001", "members": len(city)}, outer)]
    legal_dong = {(p["SGG_NM"], p["EMD_KOR_NM"]): f for f in read_features(legal, LEGAL_HASH)
                  if (p := f["properties"])["CTPRVN_CD"] == "30"}
    seen = set()
    for key, name, gu, names in GROUPS:
        geoms, members = [], []
        for dong in names.split():
            f = legal_dong[(gu, dong)]
            code = f["properties"]["EMD_CD"]
            if code in seen:
                raise ValueError(f"Duplicate assigned dong {code}")
            seen.add(code)
            geom = projected(f)
            geoms.append(geom)
            members.append({"name": dong, "code": code, "point": point(geom.PointOnSurface())})
        combined = union(geoms)
        props = {"id": key, "name": name, "district": gu, "source": "vworld-20230729",
                 "centroid": point(combined.Centroid()), "members": members}
        features.append(feature(props, combined))
    return {"type": "FeatureCollection", "features": features}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("legal", type=Path)
    parser.add_argument("admin", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    data = build(args.legal, args.admin)
    args.output.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
