/* 대전 도심 건물 외벽 아틀라스와 공용 재질.
   한 장(1024px, 128px 칸 8x8)에 한 칸 = 창 한 칸(bay) x 한 층. 아파트 발코니, 복도, 오피스 유리벽,
   상가 띠창, 1층 가게 유리, 다세대 붉은 벽돌, 단독주택, 공장 철판, 학교 교실창, 동 번호 글자를 그린다.
   알파 값이 칸 안 픽셀의 쓰임을 정한다: 255 벽(건물 벽색을 곱함), 170 보조(포인트색), 85 고정색, 0 유리(유리 색조,
   밤에는 일부 창에 불). 건물마다 정점색, 칸 번호, 유리 색조만 다르고 재질은 하나라 타일마다 그리기 호출이 하나다.
   그림은 한국 도시 건물을 일반화한 것이다(특정 건물 사진을 옮긴 것이 아니다). */
(function () {
  "use strict";
  const S = 128, N = 8;
  const CELL = {};
  const painters = [];
  const cell = (name, paint) => { CELL[name] = painters.length; painters.push(paint); };
  // 0 중립, 1 푸른, 2 초록, 3 짙은 회색, 4 청동, 5 은색, 6 청록, 7 검정
  const GLASS = [[1, 1, 1], [.78, .92, 1.08], [.82, 1.02, .9], [.55, .6, .64], [1.02, .86, .7], [1.12, 1.14, 1.15], [.7, .98, .98], [.38, .42, .46]];

  function paintAtlas() {
    // 다시 그릴 때(시내 걷기와 동네 보강이 각각 부름) 칸 번호가 처음과 같도록 목록을 비운다.
    painters.length = 0;
    const color = document.createElement("canvas"), mask = document.createElement("canvas");
    color.width = color.height = mask.width = mask.height = S * N;
    const c = color.getContext("2d"), m = mask.getContext("2d");
    const CLS = { w: "#fff", a: "rgb(170,170,170)", f: "rgb(85,85,85)", g: "#000" };
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const R = (x, y, w, h, fill, k = "w") => { c.fillStyle = fill; c.fillRect(x, y, w, h); m.fillStyle = CLS[k]; m.fillRect(x, y, w, h); };
    const grey = v => `rgb(${v},${v},${v})`;
    // 벽 바탕(벽색이 곱해지므로 밝은 회색조)
    const plain = (v = 236, jitter = 10) => {
      R(0, 0, S, S, grey(v));
      for (let i = 0; i < 260; i++) { const g = v - jitter / 2 + rnd() * jitter | 0; R(rnd() * S | 0, rnd() * S | 0, 2 + rnd() * 5 | 0, 1 + rnd() * 3 | 0, grey(g)); }
    };
    const brick = () => {
      R(0, 0, S, S, "#c9c4ba", "f");
      for (let y = 0; y < 32; y++) for (let x = -1; x < 12; x++) {
        const g = 190 + rnd() * 60 | 0;
        R(x * 11 + (y % 2) * 5 + 1, y * 4 + 1, 10, 3, grey(g));
      }
    };
    const tile = (w = 16, h = 8, v = 232) => {
      R(0, 0, S, S, grey(v - 30));
      for (let y = 0; y < S / h; y++) for (let x = 0; x < S / w; x++) R(x * w + 1, y * h + 1, w - 2, h - 2, grey(v - 6 + rnd() * 14 | 0));
    };
    const stone = () => tile(42, 21, 236);
    const ribs = () => { for (let x = 0; x < S; x += 8) { R(x, 0, 4, S, grey(238)); R(x + 4, 0, 4, S, grey(206)); } };
    const glass = (x, y, w, h, top = "#a3b3bc", bottom = "#5f6e78") => {
      const gr = c.createLinearGradient(0, y, 0, y + h);
      gr.addColorStop(0, top); gr.addColorStop(.5, bottom); gr.addColorStop(1, "#46535c");
      c.fillStyle = gr; c.fillRect(x, y, w, h); m.fillStyle = "#000"; m.fillRect(x, y, w, h);
    };
    // 창: 틀(고정색), 유리, 세로 창살
    const win = (x, y, w, h, o = {}) => {
      const frame = o.frame || "#e9e9e4", t = o.t ?? 3, k = o.k || "f";
      R(x - t, y - t, w + 2 * t, h + 2 * t, frame, k);
      glass(x, y, w, h, o.top, o.bottom);
      for (let i = 1; i < (o.cols || 2); i++) R(x + Math.round(w * i / (o.cols || 2)) - 1, y, 2, h, frame, k);
      if (o.rows) for (let i = 1; i < o.rows; i++) R(x, y + Math.round(h * i / o.rows) - 1, w, 2, frame, k);
      if (o.sill !== false) R(x - t - 2, y + h + t, w + 2 * t + 4, 3, grey(214), "f");
    };

    // 아파트 앞면(확장 발코니, 2000년대 이후): 층 전체 유리창, 아래 유리 난간, 층 띠
    cell("aptFront", () => {
      plain(240, 6);
      win(5, 6, 118, 86, { cols: 4, frame: "#f2f2ee", t: 3, sill: false });
      R(5, 66, 118, 2, "#dfe2e0", "f");
      R(0, 98, S, 30, grey(244)); R(0, 98, S, 3, grey(200)); R(0, 124, S, 4, grey(222));
    });
    // 아파트 앞면(1990년대 돌출 발코니): 낮은 콘크리트 난간벽, 위로 알루미늄 창, 난간에 가는 색 줄
    cell("aptFrontOld", () => {
      plain(236, 8);
      win(6, 10, 116, 58, { cols: 4, frame: "#cfd3d4", t: 3, sill: false, top: "#a9bcc6" });
      R(0, 72, S, 44, grey(246)); R(0, 72, S, 3, grey(205)); R(0, 82, S, 5, "#888", "a");
      R(0, 116, S, 12, grey(226)); R(0, 116, S, 2, grey(190));
    });
    // 아파트 뒷면 복도(복도식): 난간벽 아래, 위로 그늘진 복도와 현관문, 작은 창
    cell("aptCorridor", () => {
      R(0, 0, S, 76, "#55595b", "f");
      R(10, 14, 30, 62, "#7f8b8f", "f"); R(36, 42, 2, 6, "#c7c2a8", "f");
      win(62, 20, 44, 24, { cols: 2, frame: "#9aa0a2", t: 2, sill: false, top: "#8193a0", bottom: "#56636d" });
      R(0, 0, S, 8, "#45484a", "f");
      R(0, 76, S, 52, grey(242)); R(0, 76, S, 3, grey(214)); R(0, 120, S, 8, grey(222));
    });
    // 아파트 뒷면(계단식): 방 창 두 개, 작은 욕실 창
    cell("aptBack", () => {
      plain(238, 8);
      win(10, 22, 48, 54, { cols: 2 }); win(76, 22, 26, 30, { cols: 1 }); win(108, 22, 12, 30, { cols: 1, t: 2 });
      R(0, 118, S, 4, grey(214));
    });
    // 측벽: 거의 빈 벽, 층 줄눈
    cell("blank", () => { plain(236, 10); R(0, 124, S, 2, grey(218)); });
    cell("blankBrick", () => brick());
    // 필로티(1층 기둥만 있는 주차 공간)
    cell("piloti", () => {
      R(0, 0, S, S, "#3d4144", "f");
      const gr = c.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, "#2c2f31"); gr.addColorStop(1, "#5a5e60");
      c.fillStyle = gr; c.fillRect(16, 14, 112, 114);
      R(0, 0, 18, S, grey(226)); R(0, 0, S, 14, grey(236));
      R(60, 96, 46, 18, "#6c7478", "f"); R(64, 86, 36, 12, "#4b5458", "f");
    });
    // 아파트 1층 현관
    cell("aptLobby", () => {
      plain(232, 8);
      R(0, 0, S, 18, grey(244));
      win(30, 26, 68, 102, { cols: 2, frame: "#6d7377", t: 3, sill: false, top: "#8ea4b1" });
    });
    // 오피스 유리벽(커튼월): 세로 멀리언, 아래 불투명 띠(포인트색)
    cell("curtain", () => {
      glass(0, 0, S, 100, "#c0d0dc", "#7d95a8");
      R(0, 100, S, 28, "#a9a9a9", "a"); R(0, 100, S, 2, "#ddd", "f");
      for (let x = 0; x < S; x += 32) R(x, 0, 3, S, "#c6cbcf", "f");
      R(0, 0, S, 2, "#c6cbcf", "f");
    });
    // 유리벽에 세로 핀(돌, 흰 패널)
    cell("curtainFin", () => {
      glass(0, 0, S, S, "#bfcfd9", "#73899a");
      R(0, 0, 14, S, grey(238)); R(62, 0, 6, S, grey(230));
      R(0, 104, S, 24, "#9a9a9a", "a"); R(0, 104, S, 2, grey(210));
    });
    // 돌 붙인 격자 창(관공서, 은행)
    cell("stoneGrid", () => {
      stone();
      win(18, 14, 92, 80, { cols: 3, frame: "#5a6064", t: 4, sill: false, top: "#a0b2be" });
      R(12, 98, 104, 6, grey(250));
    });
    // 띠창 + 패널 띠(포인트색)
    cell("ribbon", () => {
      glass(0, 8, S, 80, "#b5c6d0", "#6e8595");
      for (let x = 0; x < S; x += 32) R(x, 8, 3, 80, "#4b5156", "f");
      R(0, 0, S, 8, "#a5a5a5", "a"); R(0, 88, S, 40, "#b0b0b0", "a"); R(0, 88, S, 2, "#e2e2e2", "f");
    });
    // 상가 위층: 타일 벽 넓은 창
    cell("shopRibbon", () => {
      tile();
      win(6, 16, 116, 72, { cols: 3, frame: "#c9cdd0", t: 3, top: "#a8bdc8" });
    });
    // 상가 위층: 타일 벽 창 두 개
    cell("shopPair", () => {
      tile(16, 8, 228);
      win(10, 20, 46, 64, { cols: 2, frame: "#d2d4d2" }); win(72, 20, 46, 64, { cols: 2, frame: "#d2d4d2" });
    });
    // 오피스텔, 모텔: 작은 창 격자와 실외기 가림판
    cell("officetel", () => {
      plain(240, 6);
      win(12, 16, 42, 58, { cols: 1, frame: "#c4c8ca" }); win(74, 16, 42, 58, { cols: 2, frame: "#c4c8ca" });
      R(12, 84, 42, 16, "#999", "a"); for (let y = 86; y < 100; y += 4) R(12, y, 42, 1, "#666", "f");
      R(0, 0, S, 6, "#999", "a");
    });
    // 1층 가게 유리(간판 띠는 포인트색)
    cell("store", () => {
      R(0, 0, S, 30, "#aaa", "a"); R(0, 28, S, 4, "#2e3236", "f");
      R(0, 32, S, 90, "#33383c", "f");
      glass(5, 36, 78, 82, "#c7d4da", "#6c8290");
      glass(92, 36, 32, 92, "#a9bac4", "#5c6f7c"); R(106, 70, 2, 20, "#d8d8d0", "f");
      R(0, 118, 88, 10, "#6e6b67", "f");
    });
    cell("store2", () => {
      R(0, 0, S, 28, "#aaa", "a"); R(0, 26, S, 4, "#2e3236", "f");
      R(0, 30, S, 98, "#41474b", "f");
      glass(4, 34, 58, 86, "#c9d6dc", "#708694"); glass(66, 34, 58, 86, "#c9d6dc", "#708694");
      R(0, 120, S, 8, "#73706b", "f");
    });
    // 셔터 내린 가게(옛 도심)
    cell("shutter", () => {
      R(0, 0, S, 26, "#aaa", "a");
      R(0, 26, S, 102, "#8f9497", "f");
      for (let y = 30; y < S; y += 5) R(0, y, S, 2, "#a7acaf", "f");
      R(0, 26, 6, 102, "#5c6164", "f"); R(122, 26, 6, 102, "#5c6164", "f");
    });
    // 다세대 붉은 벽돌 + 흰 새시 창, 방범창
    cell("villaWin", () => {
      brick();
      win(24, 30, 80, 58, { cols: 2, frame: "#f0efea", t: 4, top: "#a3b8c0" });
      for (let x = 30; x < 104; x += 9) R(x, 30, 2, 58, "#3d4246", "f");
      R(18, 92, 92, 6, "#d8d4ca", "f");
    });
    cell("villaSmall", () => {
      brick();
      win(42, 26, 44, 40, { cols: 2, frame: "#f0efea", t: 3 });
      R(30, 84, 30, 24, "#cfd2cf", "f"); R(34, 88, 22, 16, "#8d9395", "f");
    });
    cell("villaPiloti", () => {
      R(0, 0, S, S, "#3e4245", "f");
      const gr = c.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, "#2a2d2f"); gr.addColorStop(1, "#63676a");
      c.fillStyle = gr; c.fillRect(18, 16, 110, 112);
      for (let y = 0; y < 16; y++) R(0, y * 8, 18, 7, grey(214 + (y * 37 % 30)));
      R(0, 0, S, 16, grey(222));
      R(40, 92, 60, 22, "#8a9296", "f"); R(46, 80, 46, 14, "#5d676c", "f"); R(44, 110, 10, 8, "#202325", "f"); R(86, 110, 10, 8, "#202325", "f");
    });
    cell("villaEntry", () => {
      brick();
      R(36, 0, 56, 14, grey(238)); R(32, 12, 64, 6, "#c3c6c4", "f");
      win(42, 26, 44, 102, { cols: 2, frame: "#8f969a", t: 3, sill: false, top: "#90a6b0" });
    });
    // 단독주택: 회벽(벽색), 갈색 또는 흰 창틀
    cell("houseWin", () => {
      plain(238, 12);
      win(30, 30, 68, 54, { cols: 2, frame: "#7a6656", t: 4 });
      R(0, 120, S, 8, grey(214));
    });
    cell("houseDoor", () => {
      plain(238, 12);
      R(38, 28, 52, 100, "#6f5a48", "f"); R(42, 32, 44, 92, "#8a6f58", "f"); R(80, 76, 4, 10, "#d6c590", "f");
      R(30, 20, 68, 8, grey(214));
    });
    // 공장, 창고: 골강판, 위쪽 채광 띠
    cell("metal", () => { ribs(); glass(0, 8, S, 18, "#c9d4d8", "#8ea0a8"); R(0, 26, S, 3, "#888", "a"); R(0, 118, S, 10, "#9a9a9a", "a"); });
    cell("metalDoor", () => { ribs(); R(10, 30, 108, 98, "#9a9a9a", "a"); for (let y = 34; y < S; y += 6) R(10, y, 108, 2, "#777", "a"); R(6, 26, 116, 4, "#4e5356", "f"); });
    // 학교: 기둥 사이 큰 교실 창
    cell("school", () => {
      plain(238, 6);
      win(16, 18, 104, 70, { cols: 3, rows: 2, frame: "#f1f1ec", t: 3 });
      R(0, 0, 10, S, grey(250)); R(0, 98, S, 6, "#999", "a");
    });
    // 옛 도심 건물(1970~80년대): 얼룩진 회벽, 작은 창 둘, 띠
    cell("oldUp", () => {
      plain(226, 22);
      win(14, 26, 40, 50, { cols: 2, frame: "#8d8a82", t: 3, top: "#93a5ad" }); win(74, 26, 40, 50, { cols: 2, frame: "#8d8a82", t: 3, top: "#93a5ad" });
      R(0, 100, S, 8, "#999", "a");
      for (let i = 0; i < 6; i++) R(rnd() * S | 0, 78, 2, 10 + rnd() * 20 | 0, grey(200));
    });
    // 교회: 세로로 긴 창
    cell("church", () => {
      brick();
      R(50, 8, 28, 104, "#6c5a4e", "f");
      glass(54, 14, 20, 94, "#b8a6c4", "#6d7f9a");
      R(54, 50, 20, 2, "#6c5a4e", "f");
    });
    // 비닐하우스, 주차 건물
    cell("greenhouse", () => { R(0, 0, S, S, "#e5ebe8", "f"); for (let x = 0; x < S; x += 32) R(x, 0, 2, S, "#b7c0bd", "f"); R(0, 64, S, 2, "#c7cfcc", "f"); });
    cell("parking", () => {
      R(0, 0, S, S, "#3f4345", "f"); R(0, 0, S, 10, grey(220));
      R(10, 52, 40, 20, "#7a8287", "f"); R(70, 54, 38, 18, "#8c5048", "f");
      R(0, 84, S, 44, grey(240)); R(0, 84, S, 3, grey(205));
    });
    // 3층짜리 연립, 빌라 앞면: 밝은 타일 벽 + 넓은 창(흰 빌라)
    cell("villaTile", () => {
      tile(16, 16, 236);
      win(18, 26, 92, 58, { cols: 3, frame: "#f2f2ee", t: 4 });
      R(12, 90, 104, 8, "#999", "a");
    });
    // 백화점, 대형 상가: 창 없는 큰 판넬 벽
    cell("panel", () => { R(0, 0, S, S, grey(226)); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) R(x * 64 + 1, y * 64 + 1, 62, 62, grey(240 - ((x + y) % 2) * 6)); });
    // 정부청사형 돌 격자: 깊은 창, 굵은 돌 기둥과 띠
    cell("govGrid", () => {
      stone();
      for (let i = 0; i < 2; i++) win(14 + i * 60, 18, 40, 76, { cols: 1, rows: 2, frame: "#4b5155", t: 3, sill: false, top: "#8d9ea8", bottom: "#4a5964" });
      R(0, 104, S, 24, grey(244)); R(0, 104, S, 2, grey(200));
    });
    // 1층 가게 변형. 셰이더가 1층 띠를 1~2칸짜리 가게로 나누고 가게마다 이 가운데 하나와 간판 띠 색을 고른다.
    // 위 28px는 간판 띠(포인트색), 아래는 거리뷰에서 흔한 한국 상가 1층(유리문, 진열창, 셔터, 계단실 입구)을 일반화한 그림.
    const fascia = () => { R(0, 0, S, 26, "#b4b4b4", "a"); R(0, 26, S, 3, "#2a2d30", "f"); };
    cell("storeDoor", () => {
      fascia(); R(0, 29, S, 99, "#3b4044", "f");
      glass(4, 33, 40, 80, "#c9d6dc", "#6f8593"); glass(84, 33, 40, 80, "#c9d6dc", "#6f8593");
      glass(50, 33, 28, 95, "#b9c8d0", "#5d717d"); R(63, 33, 2, 95, "#3b4044", "f"); R(58, 74, 2, 14, "#d9d9d2", "f"); R(68, 74, 2, 14, "#d9d9d2", "f");
      R(0, 113, 46, 15, "#6f6c68", "f"); R(82, 113, 46, 15, "#6f6c68", "f");
    });
    cell("storeCafe", () => {
      fascia(); R(0, 29, S, 99, "#5b3e2b", "f");
      glass(5, 34, 118, 90, "#e4d2b4", "#8a6a4c");
      for (let x = 44; x < S; x += 40) R(x, 34, 3, 90, "#5b3e2b", "f");
      R(5, 92, 118, 3, "#5b3e2b", "f"); R(14, 100, 26, 14, "#c9b08a", "f"); R(60, 104, 40, 10, "#a8865f", "f");
    });
    cell("storeMart", () => {
      fascia(); R(0, 29, S, 99, "#33383c", "f");
      glass(4, 33, 120, 88, "#d4e0e4", "#8fa3ad");
      const posters = ["#e53935", "#fdd835", "#1e88e5", "#43a047", "#fb8c00", "#f4f4f0"];
      for (let i = 0; i < 5; i++) R(8 + i * 24, 40 + (i % 2) * 6, 18, 24, posters[(i * 7) % posters.length], "f");
      for (let y = 78; y < 118; y += 12) R(4, y, 120, 3, "#9aa3a6", "f");
      R(0, 121, S, 7, "#6e6b67", "f");
    });
    cell("storeLobby", () => {
      fascia(); tile(16, 12, 214); R(0, 26, S, 3, "#2a2d30", "f");
      win(12, 42, 50, 46, { cols: 2, frame: "#b8bcbd", t: 3 });
      R(78, 36, 42, 92, "#4a4f53", "f"); glass(82, 40, 34, 88, "#b8c6ce", "#5b6e7a"); R(98, 40, 2, 88, "#4a4f53", "f");
      R(76, 30, 46, 5, "#8a9093", "f");
    });
    cell("storeHalf", () => {
      fascia(); R(0, 29, S, 99, "#8f9497", "f");
      glass(6, 33, 116, 40, "#c2cfd6", "#6c8290");
      for (let y = 75; y < S; y += 5) R(0, y, S, 2, "#a9aeb1", "f");
      R(0, 29, 6, 99, "#5c6164", "f"); R(122, 29, 6, 99, "#5c6164", "f");
    });
    cell("storeStripe", () => {
      fascia(); R(0, 29, S, 99, "#3b4044", "f");
      for (let x = 0; x < S; x += 16) R(x, 29, 8, 14, "#c8423a", "f"), R(x + 8, 29, 8, 14, "#f2efe8", "f");
      R(0, 43, S, 3, "#8c2f2a", "f");
      glass(5, 48, 82, 76, "#cdd8dc", "#728896"); glass(92, 48, 32, 80, "#b0c0c9", "#5c6f7c");
    });
    // 동 번호 글자 0~9, 동
    const glyphStart = N * 6;
    if (painters.length > glyphStart) throw Error("facade atlas full");
    while (painters.length < glyphStart) cell("_" + painters.length, () => plain());
    for (let g = 0; g < 11; g++) cell("glyph" + g, () => {
      c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle";
      c.font = "bold " + (g < 10 ? 116 : 96) + "px 'Noto Sans CJK KR','Malgun Gothic','Apple SD Gothic Neo',sans-serif";
      if (g < 10) {
        c.fillText(String(g), 64, 68, 120);
        m.fillStyle = "#fff"; m.textAlign = "center"; m.textBaseline = "middle"; m.font = c.font;
        m.fillText(String(g), 64, 68, 120);
      } else for (const ctx of [c, m]) {
        // '동'을 글꼴 없이 획으로: ㄷ, ㅗ, ㅇ
        ctx.fillStyle = "#fff";
        ctx.fillRect(26, 12, 76, 12); ctx.fillRect(26, 12, 12, 40); ctx.fillRect(26, 42, 78, 12);
        ctx.fillRect(58, 54, 12, 16); ctx.fillRect(14, 66, 100, 12);
        ctx.beginPath(); ctx.ellipse(64, 100, 30, 18, 0, 0, Math.PI * 2); ctx.ellipse(64, 100, 18, 8, 0, 0, Math.PI * 2); ctx.fill("evenodd");
      }
    });
    for (let i = 0; i < painters.length; i++) {
      const x = (i % N) * S, y = Math.floor(i / N) * S;
      for (const ctx of [c, m]) { ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.rect(0, 0, S, S); ctx.clip(); }
      if (i >= glyphStart) { m.fillStyle = "#000"; m.fillRect(0, 0, S, S); c.fillStyle = "#fff"; c.fillRect(0, 0, S, S); }
      painters[i]();
      c.restore(); m.restore();
    }
    const rgb = c.getImageData(0, 0, S * N, S * N).data, alpha = m.getImageData(0, 0, S * N, S * N).data;
    const out = new Uint8Array(rgb.length);
    for (let i = 0; i < rgb.length; i += 4) { out[i] = rgb[i]; out[i + 1] = rgb[i + 1]; out[i + 2] = rgb[i + 2]; out[i + 3] = alpha[i]; }
    return out;
  }

  const cache = new WeakMap();
  function material(K) {
    if (cache.has(K)) return cache.get(K);
    const T = K.T;
    const texture = new T.DataTexture(paintAtlas(), S * N, S * N);
    texture.colorSpace = T.SRGBColorSpace;
    texture.magFilter = T.LinearFilter; texture.minFilter = T.LinearMipmapLinearFilter;
    texture.generateMipmaps = true; texture.anisotropy = K.mobile ? 1 : 4; texture.needsUpdate = true;
    const night = { value: 0 };
    const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .88, metalness: 0 });
    mat.name = "daejeon-building-facade";
    mat.userData.shared = true;
    mat.onBeforeCompile = shader => {
      shader.uniforms.facadeAtlas = { value: texture };
      shader.uniforms.facadeNight = night;
      shader.uniforms.facadeGlass = { value: GLASS.map(g => new T.Vector3(...g)) };
      // 1층 가게 나누기: 원래 가게 칸(store, store2, shutter)과 고를 변형, 간판 띠 색
      // 커튼월, 띠창 사무동에는 블라인드를 그리지 않는다(통유리에 흰 네모가 박혀 보였다).
      shader.uniforms.facadeCurtain = { value: new T.Vector3(CELL.curtain, CELL.curtainFin, CELL.ribbon) };
      shader.uniforms.facadeShopSrc = { value: new T.Vector3(CELL.store, CELL.store2, CELL.shutter) };
      shader.uniforms.facadeShops = { value: ["store", "store2", "storeDoor", "storeCafe", "storeMart", "storeLobby", "storeStripe", "storeHalf"].map(n => CELL[n]) };
      shader.uniforms.facadeSigns = { value: [0x1f4e9c, 0xc62828, 0x2e7d32, 0xf6c026, 0xf4f2ea, 0x5e2a84, 0x00838f, 0xe65100].map(h => new T.Color(h)) };
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nattribute vec3 facAccent;\nattribute vec2 facUv;\nattribute vec4 facInfo;\nvarying vec3 vFacAccent;\nvarying vec2 vFacUv;\nflat varying vec4 vFacInfo;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvFacAccent=facAccent;vFacUv=facUv;vFacInfo=facInfo;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform sampler2D facadeAtlas;\nuniform float facadeNight;\nuniform vec3 facadeGlass[8];\nuniform vec3 facadeShopSrc;\nuniform vec3 facadeCurtain;\nuniform float facadeShops[8];\nuniform vec3 facadeSigns[8];\nvarying vec3 vFacAccent;\nvarying vec2 vFacUv;\nflat varying vec4 vFacInfo;")
        .replace("#include <color_fragment>", `#include <color_fragment>
  float fGlass = 0.0, fLit = 0.0;
  vec3 vLitTint = vec3(1.0);
  float fMode = mod(vFacInfo.w + 0.5, 4.0) - 0.5;
  if (fMode > 0.5) {
    vec2 fuv = vFacUv;
    float cellI = fMode > 1.5 ? vFacInfo.x : (fuv.y >= 1.0 ? vFacInfo.x : vFacInfo.y);
    // 1층 가게 띠: 건물마다 1~2칸짜리 가게로 나누고 가게마다 다른 앞모습, 간판 띠 색, 사이 기둥.
    vec3 signC = vFacAccent;
    float pier = 0.0, upper = step(1.0, fuv.y);
    if (fMode < 1.5 && upper < 0.5 && (abs(cellI - facadeShopSrc.x) < 0.5 || abs(cellI - facadeShopSrc.y) < 0.5 || abs(cellI - facadeShopSrc.z) < 0.5)) {
      float seed = vFacInfo.z;
      float wu = 1.0 + step(0.45, fract(seed * 0.1373));
      float ux = fuv.x + floor(fract(seed * 0.531) * 4.0);
      float unit = floor(ux / wu);
      float hu = fract(sin(unit * 12.9898 + seed * 0.731) * 43758.5453);
      float hs = fract(hu * 9.173);
      bool oldShutter = abs(cellI - facadeShopSrc.z) < 0.5;
      cellI = oldShutter && hs < 0.45 ? facadeShopSrc.z : facadeShops[int(hu * 7.99)];
      signC = hs < 0.72 ? facadeSigns[int(fract(hu * 5.31) * 7.99)] : vFacAccent;
      float within = ux - unit * wu;
      pier = step(within, 0.045) + step(wu - 0.045, within);
      fuv.x = within;
    }
    vec2 f = fract(fuv);
    vec2 cxy = vec2(mod(cellI, 8.0), floor(cellI / 8.0 + 0.01));
    vec2 auv = vec2(cxy.x + 0.02 + f.x * 0.96, cxy.y + 0.02 + (1.0 - f.y) * 0.96) / 8.0;
    vec2 gx = dFdx(fuv) * 0.12, gy = dFdy(fuv) * 0.12;
    float gl = max(length(gx), length(gy)), gm = 0.012;
    if (gl > gm) { gx *= gm / gl; gy *= gm / gl; }
    vec4 tx = textureGrad(facadeAtlas, auv, gx, gy);
    if (fMode > 2.5) {
      if (tx.a < 0.5) discard;
    } else {
      float a = tx.a;
      vec3 c = a > 0.83 ? tx.rgb * vColor.rgb : a > 0.5 ? tx.rgb * signC : tx.rgb;
      if (pier > 0.5) { c = vColor.rgb * 0.86; a = 1.0; }
      // 빗물 자국과 밑동 때: 벽 칸에만 살짝(창 아래 세로 줄, 1층 아래쪽)
      if (a > 0.83) {
        float col = floor(fuv.x * 5.0) + vFacInfo.z * 3.1;
        float streak = step(0.62, fract(sin(col * 78.233) * 43758.5453)) * (1.0 - f.y) * 0.07;
        c *= 1.0 - streak - (1.0 - upper) * (1.0 - smoothstep(0.0, 0.18, f.y)) * 0.12;
      }
      if (a < 0.17) {
        fGlass = 1.0;
        vec2 wid = floor(fuv) + vec2(vFacInfo.z * 0.731, vFacInfo.z * 0.377);
        float h = fract(sin(dot(wid, vec2(12.9898, 78.233))) * 43758.5453);
        c *= facadeGlass[int(floor(vFacInfo.w / 4.0 + 0.01))] * (0.84 + 0.24 * h);
        if (h > 0.86) c = mix(c, vec3(0.62, 0.56, 0.47), 0.35);
        // 위층 창 일부에 블라인드, 커튼(창 윗부분이 밝게 막힘)
        float hb = fract(h * 3.71);
        bool curtainCell = abs(cellI - facadeCurtain.x) < 0.5 || abs(cellI - facadeCurtain.y) < 0.5 || abs(cellI - facadeCurtain.z) < 0.5;
        if (upper > 0.5 && !curtainCell && hb > 0.8 && f.y > 1.0 - (0.18 + 0.4 * fract(hb * 5.1))) c = mix(c, hb > 0.82 ? vec3(0.86, 0.84, 0.78) : vec3(0.72, 0.74, 0.74), 0.45);
        fLit = step(h, 0.34);
        float h2 = fract(h * 7.31);
        vLitTint = h2 < 0.55 ? vec3(0.86, 0.9, 0.95) : h2 < 0.85 ? vec3(1.0, 0.74, 0.45) : vec3(0.55, 0.5, 0.42);
      }
      diffuseColor.rgb = c;
    }
  }`)
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.22, fGlass);")
        .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
  if (fGlass > 0.5) {
    float fr = pow(1.0 - clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0), 2.0);
    totalEmissiveRadiance += diffuseColor.rgb * vec3(0.55, 0.62, 0.7) * (0.08 + 0.35 * fr) * (1.0 - facadeNight)
      + vLitTint * fLit * facadeNight * 0.75;
  }`);
      K.citySurfaces?.finish(shader,{stone:"(1.-fGlass)*(1.-step(2.5,fMode))*.80",glass:"fGlass",bay:"vFacUv"});
    };
    mat.customProgramCacheKey = () => "daejeon-facade-v4";
    // 해 밝기에서 밤 정도를 그릴 때마다 읽는다(onFrame 고리를 따로 쓰지 않음).
    Object.defineProperty(night, "value", { get: () => { const s = K.sun ? K.sun.intensity : 1; return Math.max(0, 1 - Math.min(1, s / .78)); }, set() {} });
    const result = { material: mat, texture, night };
    cache.set(K, result);
    return result;
  }

  // 위층 간판(가로 24장 256x64, 세로 돌출 간판 4장 64x512). 흔한 업종 이름만 쓰고 실제 상호는 쓰지 않는다.
  const WORDS = ["수학학원", "영어학원", "치과의원", "내과의원", "공인중개사", "약국", "PC방", "노래연습장", "태권도장", "당구장", "헤어살롱", "필라테스",
    "한의원", "스터디카페", "피부과", "미술학원", "보습학원", "안과", "정형외과", "세무회계", "휴대폰", "요가", "피아노", "독서실"];
  // 돌출 간판 낱말: 세로 64 x 256 칸 여덟 개(4열 2줄). 낱말 번호 w는 열 w % 4, 줄 floor(w / 4).
  const VWORDS = ["노래방", "치과", "학원", "모텔", "약국", "호프", "당구장", "병원"];
  const BOARD = [["#1f4e9c", "#fff"], ["#c62828", "#fff"], ["#2e7d32", "#fff"], ["#f6c026", "#222"], ["#fbfbf7", "#1d3f7a"], ["#5e2a84", "#fff"],
    ["#00838f", "#fff"], ["#202020", "#ffd54f"], ["#e65100", "#fff"], ["#fbfbf7", "#b71c1c"], ["#0d47a1", "#ffeb3b"], ["#37474f", "#fff"]];
  function paintSigns(canvas) {
    const c = canvas.getContext("2d");
    const font = n => "bold " + n + "px DaejeonSigns, 'Noto Sans CJK KR', 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif";
    c.textAlign = "center"; c.textBaseline = "middle";
    WORDS.forEach((w, i) => {
      const x = (i % 3) * 256, y = Math.floor(i / 3) * 64, [bg, fg] = BOARD[i % BOARD.length];
      c.fillStyle = "#3a3d40"; c.fillRect(x, y, 256, 64);
      c.fillStyle = bg; c.fillRect(x + 3, y + 3, 250, 58);
      if (i % 4 === 1) { c.fillStyle = fg; c.fillRect(x + 3, y + 52, 250, 4); }
      if (i % 5 === 2) { c.fillStyle = fg; c.beginPath(); c.arc(x + 30, y + 32, 16, 0, 7); c.fill(); c.fillStyle = bg; c.beginPath(); c.arc(x + 30, y + 32, 9, 0, 7); c.fill(); }
      c.fillStyle = fg; c.font = font(40);
      c.fillText(w, x + (i % 5 === 2 ? 142 : 128), y + 34, i % 5 === 2 ? 180 : 232);
    });
    VWORDS.forEach((w, i) => {
      const x = 768 + (i % 4) * 64, y = Math.floor(i / 4) * 256, [bg, fg] = BOARD[(i * 5 + 1) % BOARD.length];
      c.fillStyle = "#3a3d40"; c.fillRect(x, y, 64, 256);
      c.fillStyle = bg; c.fillRect(x + 3, y + 3, 58, 250);
      c.fillStyle = fg; c.font = font(44);
      [...w].forEach((ch, k) => c.fillText(ch, x + 32, y + 130 + (k - (w.length - 1) / 2) * 74, 56));
    });
  }
  const signCache = new WeakMap();
  function signMaterial(K) {
    if (signCache.has(K)) return signCache.get(K);
    const T = K.T, canvas = Object.assign(document.createElement("canvas"), { width: 1024, height: 1024 });
    paintSigns(canvas);
    const names = new Map(), order = [];
    const paintName = (slot, text, ink) => {
      const c = canvas.getContext("2d"), x = (slot % 4) * 256, y = 512 + Math.floor(slot / 4) * 64;
      c.clearRect(x, y, 256, 64);
      c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = ink;
      c.font = "bold 50px DaejeonSigns, 'Noto Sans CJK KR', 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif";
      c.fillText(text, x + 128, y + 34, 244);
    };
    // 아파트 단지 이름 칸(32개, 오래된 것부터 다시 쓴다). 돌려주는 값은 uv [u0,u1,v0,v1].
    function nameSlot(text, ink) {
      const key = text + "|" + ink;
      if (!names.has(key)) {
        let slot = names.size;
        if (slot >= 32) { const oldKey = order.shift(); slot = names.get(oldKey); names.delete(oldKey); }
        names.set(key, slot); order.push(key);
        paintName(slot, text, ink); texture.needsUpdate = true;
      }
      const slot = names.get(key), u0 = (slot % 4) * .25, v1 = .5 - Math.floor(slot / 4) * .0625;
      return [u0 + .002, u0 + .248, v1 - .0615, v1 - .001];
    }
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace; texture.anisotropy = K.mobile ? 1 : 4;
    const mat = new T.MeshStandardMaterial({ map: texture, emissiveMap: texture, emissive: 0xffffff, emissiveIntensity: 0, roughness: .55, alphaTest: .5 });
    mat.name = "daejeon-upper-signs";
    mat.userData.shared = true;
    // 상점 간판 글꼴(daejeon-storefronts.js)이 늦게 들어오면 다시 그린다
    if (document.fonts) document.fonts.addEventListener?.("loadingdone", () => {
      paintSigns(canvas);
      for (const [key, slot] of names) { const [text, ink] = key.split("|"); paintName(slot, text, ink); }
      texture.needsUpdate = true;
    });
    Object.defineProperty(mat, "emissiveIntensity", { get: () => { const s = K.sun ? K.sun.intensity : 1; return .75 * Math.max(0, 1 - Math.min(1, s / .78)); }, set() {}, configurable: true });
    const result = { material: mat, texture, words: WORDS.length, vwords: VWORDS.length, nameSlot };
    signCache.set(K, result);
    return result;
  }

  window.KaistDaejeonBuildingKit = { CELL, GLASS, material, signMaterial, paintAtlas };
})();
