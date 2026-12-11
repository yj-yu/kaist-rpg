#!/usr/bin/env python3
"""구청 음식점, 카페(휴게음식점), 제과점 인허가 현황으로 상가정보에 빠진 가게를 찾아 상가정보 모양 CSV로 낸다.

입력(공공데이터포털 파일, 키 불필요. 원본은 /mnt/project-files/publicdata/raw/):
  동구 음식점 현황 15030060, 중구 일반음식점 15139461, 중구 휴게음식점 15139462,
  서구 일반음식점 15008957, 서구 휴게음식점 15104537, 대덕구 일반음식점 3070166, 유성구 식품접객업 15118308
  (행정안전부 전국 인허가 표준데이터는 localdata.go.kr에 있어 해외 접속이 막힌다.)
좌표: 인허가 자료에는 주소만 있다. 같은 도로명주소(도로명 + 건물번호)를 가진 상가정보 가게의 좌표를 빌린다.
  - 같은 주소에 같은 이름(공백, 괄호, 지점명 뺀) 가게가 상가정보에 이미 있으면 빠진 가게가 아니다.
  - 주소가 상가정보에 없으면(그 건물에 등록된 가게가 하나도 없으면) 좌표를 몰라 버린다.
층: 주소 뒤 "2층", "지상2층", "(1층)"을 읽는다. 없으면 1층.

출력: CSV(상가정보와 같은 열 이름 일부) + 요약.
  상가업소번호(PERMIT-구-순번), 상호명, 상권업종대분류명(음식), 상권업종중분류명(한식, 카페 등 추정), 도로명주소, 층정보, 경도, 위도, 출처
사용: python3 tools/build_daejeon_food_permits.py [상가정보 CSV] [원본 폴더] [출력 CSV]
"""
import csv, io, re, sys
from collections import defaultdict
from pathlib import Path

SANGGA = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/publicdata/sangga_daejeon.csv"
RAW = Path(sys.argv[2] if len(sys.argv) > 2 else "/mnt/project-files/publicdata/raw")
OUT = sys.argv[3] if len(sys.argv) > 3 else "/mnt/project-files/publicdata/food_permits_extra.csv"

# (파일, 구, 업소명 열, 도로명주소 열, 업종 열 또는 고정 업종)
SOURCES = [
    ("15030060_1.csv", "동구", "업소명", "소재지(도로명)", "업종명"),
    ("15139461_1.csv", "중구", "업소명", "소재지(도로명)", "=일반음식점"),
    ("15139462_1.csv", "중구", "업소명", "소재지(도로명)", "=휴게음식점"),
    ("15008957_1.csv", "서구", "업소명", "소재지(도로명)", "업종명"),
    ("15104537_1.csv", "서구", "업소명", "소재지(도로명)", "업종명"),
    ("3070166_1.csv", "대덕구", "업소명", "소재지(도로명)", "업종명"),
    ("15118308_1.csv", "유성구", "업소명", "소재지도로명주소", "업종명"),
]


def read(path):
    raw = path.read_bytes()
    for enc in ("utf-8-sig", "cp949"):
        try:
            text = raw.decode(enc)
            break
        except UnicodeDecodeError:
            continue
    rows = list(csv.reader(io.StringIO(text)))
    head = [h.strip().lstrip("﻿").replace("ï»¿", "") for h in rows[0]]
    head = [re.sub(r"^[^가-힣A-Za-z(]+", "", h) for h in head]  # 깨진 BOM 조각
    return [dict(zip(head, r)) for r in rows[1:] if any(r)]


ADDR = re.compile(r"대전광역시\s+(\S+구)\s+(\S+?(?:로|길))\s*(\d+)(?:-(\d+))?")


def addr_key(text):
    m = ADDR.search(text or "")
    if not m:
        return None
    gu, road, main, sub = m.groups()
    return f"{gu}|{road}|{int(main)}|{int(sub or 0)}"


def floor_of(text):
    t = text or ""
    if re.search(r"지하\s*\d*\s*층|B\d+층|지층", t):
        return "B"
    m = re.search(r"(?:지상\s*)?(\d{1,2})\s*층", t)
    return str(int(m.group(1))) if m else "1"


def norm_name(n):
    n = re.sub(r"\(.*?\)|\[.*?\]|\s|주식회사|㈜|\(주\)", "", n or "")
    n = re.sub(r"(본|직영)?점$", "", n)
    return n.lower()


def kind(cat, name):
    if cat.startswith("휴게"):
        return "비알코올" if re.search(r"카페|커피|cafe|coffee|티|차|빙수|쥬스|주스", name, re.I) else "기타 간이"
    if cat.startswith("제과"):
        return "제과제빵"
    if re.search(r"치킨|통닭", name): return "기타 간이"
    if re.search(r"반점|각$|짜장|마라|중화", name): return "중식"
    if re.search(r"스시|초밥|돈까스|돈카츠|라멘|우동|이자카야|사케", name): return "일식"
    if re.search(r"피자|파스타|버거|스테이크|브런치", name): return "서양식"
    if re.search(r"호프|포차|주점|맥주|bar|펍", name, re.I): return "주점"
    return "한식"


def main():
    by_addr = defaultdict(list)
    with open(SANGGA, encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            k = addr_key(r.get("도로명주소"))
            if k and r.get("경도") and r.get("위도"):
                by_addr[k].append((norm_name(r["상호명"]), float(r["경도"]), float(r["위도"])))
    out, stats = [], defaultdict(int)
    for fname, gu, ncol, acol, ccol in SOURCES:
        p = RAW / fname
        if not p.exists():
            print("없음", fname); continue
        for i, r in enumerate(read(p)):
            name = (r.get(ncol) or "").strip()
            addr = r.get(acol) or ""
            cat = ccol[1:] if ccol.startswith("=") else (r.get(ccol) or "일반음식점")
            stats["rows"] += 1
            if not name:
                continue
            k = addr_key(addr if gu in addr else addr.replace("대전광역시", "대전광역시 " + gu, 1))
            if not k:
                stats["noaddr"] += 1; continue
            here = by_addr.get(k)
            if not here:
                stats["nogeo"] += 1; continue
            nn = norm_name(name)
            if any(nn and (nn == s or (len(nn) >= 3 and (nn in s or s in nn))) for s, _, _ in here):
                stats["already"] += 1; continue
            fl = floor_of(addr)
            if fl == "B":
                stats["basement"] += 1; continue
            lon = sum(h[1] for h in here) / len(here); lat = sum(h[2] for h in here) / len(here)
            here.append((nn, lon, lat))  # 같은 이름이 두 번 나오지 않게
            stats["added"] += 1
            out.append({"상가업소번호": f"PERMIT-{gu}-{fname.split('_')[0]}-{i}", "상호명": name, "지점명": "",
                        "상권업종대분류명": "음식", "상권업종중분류명": kind(cat, name), "도로명주소": addr.split(",")[0].split("(")[0].strip(),
                        "층정보": fl, "경도": f"{lon:.7f}", "위도": f"{lat:.7f}", "출처": f"{gu} {cat} 인허가 (data.go.kr {fname.split('_')[0]})"})
    with open(OUT, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(out[0].keys()))
        w.writeheader(); w.writerows(out)
    print(dict(stats), "->", OUT)


if __name__ == "__main__":
    main()
