#!/usr/bin/env python3
"""건축물대장 표제부를 대전 법정동마다 받는다(국토교통부 건축HUB API, data.go.kr 15134735).

사용: DATA_GO_KR_KEY=인증키 python3 tools/crawl_daejeon_bldreg.py 상가정보_대전.csv OUTDIR [getBrTitleInfo]
법정동 목록은 상가정보 CSV의 법정동코드에서 뽑는다. 키는 환경 변수로만 받고 어디에도 적지 않는다.
출력: OUTDIR/getBrTitleInfo_<법정동코드>.jsonl (이미 있으면 건너뜀)
"""
import os,sys,json,csv,time,urllib.request,urllib.parse
K=os.environ['DATA_GO_KR_KEY']; OUT=sys.argv[2]; op=sys.argv[3] if len(sys.argv)>3 else 'getBrTitleInfo'
codes=set()
for r in csv.DictReader(open(sys.argv[1],encoding='utf-8-sig')): codes.add(r['법정동코드'][:10])
F=['platPlc','sigunguCd','bjdongCd','platGbCd','bun','ji','mgmBldrgstPk','regstrKindCdNm','newPlatPlc','bldNm','dongNm','mainAtchGbCd','archArea','totArea','strctCdNm','mainPurpsCdNm','etcPurps','roofCdNm','etcRoof','hhldCnt','heit','grndFlrCnt','ugrndFlrCnt','rideUseElvtCnt','useAprDay','naRoadCd','naMainBun','naSubBun']
def call(sg,bj,p):
    q=urllib.parse.urlencode({'serviceKey':K,'sigunguCd':sg,'bjdongCd':bj,'numOfRows':100,'pageNo':p,'_type':'json'})
    for i in range(8):
        try:
            d=json.load(urllib.request.urlopen(f'https://apis.data.go.kr/1613000/BldRgstHubService/{op}?{q}',timeout=60))
            b=d['response']['body']; return b
        except Exception as e: time.sleep(3+i*5); err=e
    raise err
n=0
def one(c):
    global n
    sg,bj=c[:5],c[5:]; fn=f'{OUT}/{op}_{c}.jsonl'
    if os.path.exists(fn): return
    rows=[]; p=1
    while True:
        b=call(sg,bj,p); n+=1
        it=(b.get('items') or {}) ; it=it.get('item',[]) if isinstance(it,dict) else []
        if isinstance(it,dict): it=[it]
        rows+= [{k:x.get(k) for k in F} for x in it]
        if p*100>=int(b.get('totalCount',0)): break
        p+=1
    with open(fn+'.tmp','w') as f:
        for r in rows: f.write(json.dumps(r,ensure_ascii=False)+'\n')
    os.rename(fn+'.tmp',fn); print(c,len(rows),'calls',n,flush=True)
from concurrent.futures import ThreadPoolExecutor
def safe(c):
    try: one(c)
    except Exception as e: print('ERR',c,e,flush=True)
for rnd in range(4):
    with ThreadPoolExecutor(6) as ex: list(ex.map(safe,sorted(codes)))
print('done',n)
