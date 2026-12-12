/* Rooms can be joined on the game server itself or from a static copy of the game. */
window.KRPG.onBuilt(K => {
  const $ = id => document.getElementById(id), L = I18N.L;
  const dialog = $("multiplayer"), form = $("room-form"), room = $("mp-room");
  const name = $("mp-name"), server = $("mp-server"), button = $("b-multi");
  const query = new URLSearchParams(location.search);
  const strings = {
    "mp-title": ["멀티플레이", "Multiplayer"], "mp-room-label": ["방 코드", "Room code"],
    "mp-name-label": ["이름", "Player name"], "mp-server-label": ["서버 주소", "Server address"],
    "mp-join": ["이 코드로 입장", "Join this room"], "mp-leave": ["나가기", "Leave"], "mp-share": ["초대 링크 복사", "Copy invite"],
    "mp-server-help": ["게임 서버에서 열었다면 비워 두세요. 공개 사이트에서는 운영 중인 서버의 wss 주소를 입력하세요.",
      "Leave blank when playing on the game server. On a static site, enter your hosted server’s wss address."]
  };
  for (const [id, labels] of Object.entries(strings)) $(id).textContent = L(...labels);
  $("mp-close").ariaLabel = L("닫기", "Close");
  server.ariaLabel = $("mp-server-label").textContent;
  $("mp-invite").ariaLabel = L("방 초대 링크", "Room invitation link");
  room.title = L("영문, 숫자, 밑줄, 붙임표 1~40자", "1 to 40 letters, numbers, hyphens or underscores");
  try { name.value = localStorage.getItem(window.SCHOOL.id + ".net.name") || ""; } catch {}
  name.placeholder = L("닉네임 (선택)", "Nickname (optional)");
  name.maxLength = 12; name.autocapitalize = "none"; name.spellcheck = false;
  const nameHelp = document.createElement("small"); nameHelp.id = "mp-name-help"; nameHelp.textContent = L("최대 12자. 실명 대신 닉네임을 사용하세요.", "Up to 12 characters. Use a nickname rather than your real name.");
  name.after(nameHelp); name.setAttribute("aria-describedby","mp-name-help");
  const rename = document.createElement("button"); rename.type = "button"; rename.id = "mp-rename"; rename.hidden = true; rename.textContent = L("이름 변경 적용", "Apply name change");
  nameHelp.after(rename);
  function saveName(n) {
    try { localStorage.setItem(window.SCHOOL.id + ".net.name", n); } catch {}
    try { if (K.travel?.setName) K.travel.setName(n); else window.Passport?.set?.({name:n}); } catch {}
  }
  let composing = false;
  name.addEventListener("compositionstart",()=>{composing=true;});
  name.addEventListener("compositionend",()=>{composing=false;});
  name.addEventListener("blur",()=>{composing=false;});
  dialog.addEventListener("close",()=>{composing=false;});
  name.addEventListener("keydown",e=>{
    // An IME Enter can otherwise trigger the form default action after compositionend.
    if (e.key === "Enter" && (composing || e.isComposing || e.keyCode === 229)) { e.preventDefault(); return; }
    if (e.key === "Enter" && K.net.online) { e.preventDefault(); rename.click(); }
  });
  rename.onclick = () => {
    if (composing) return;
    const n = K.net.cleanName(name.value);
    if (!K.net.rename(n)) { $("mp-status").textContent = L("차량에서 내리고 안전한 상태에서 이름을 바꿔 주세요.", "Exit your vehicle and wait until it is safe to change your name."); return; }
    name.value = n; saveName(n);
  };
  if (query.get("room")) room.value = query.get("room");
  server.value = (query.get("server") !== "off" && query.get("server")) || window.KAIST_SERVER || "";
  const needsServer = location.hostname.endsWith(".github.io") && !server.value;
  if (needsServer) $("mp-network").open = true;
  // 단추 하나로 들어가기: 광장, 친구끼리 새 방. 방 코드와 서버 주소는 "방 코드로 들어가기" 안에 접어 둔다.
  const quick = document.createElement("div"); quick.className = "mp-quick";
  const qb = (icon, title, note, fn) => { const b = document.createElement("button"); b.type = "button"; const t = document.createElement("b"); t.textContent = icon + " " + title; const n = document.createElement("small"); n.textContent = note; b.append(t, n); b.onclick = fn; quick.append(b); return b; };
  const goPlaza = qb("👥", L("광장에 들어가기", "Join the plaza"), L("이 캠퍼스에 온 사람들이 다 모이는 방", "The room everyone on this campus shares"), () => { wantShare = false; room.value = "plaza"; form.requestSubmit(); });
  const goNew = qb("🔒", L("친구끼리 방 만들기", "Make a room for friends"), L("새 방에 들어가 초대 링크를 복사해요", "Opens a new room and copies an invite link"), () => { room.value = K.play ? K.play.newRoom() : "f-" + Math.random().toString(36).slice(2, 7); wantShare = true; form.requestSubmit(); });
  const byCode = document.createElement("details"); byCode.className = "mp-code";
  const sum = document.createElement("summary"); sum.textContent = L("방 코드로 들어가기", "Join with a room code"); byCode.append(sum);
  const roomLabelEl = room.closest("label"), nameLabelEl = name.closest("label");
  form.insertBefore(quick, roomLabelEl); form.insertBefore(byCode, roomLabelEl); byCode.append(roomLabelEl, $("mp-network"), $("mp-join"));
  form.insertBefore(nameLabelEl, quick);
  let wantShare = false, shareRoom = null, inviteRequest = 0;
  form.addEventListener("invalid", event => {
    wantShare = false;
    // Native validation cannot focus a control inside closed details.
    if (event.target === room || event.target === server) byCode.open = true;
    if (event.target === server) $("mp-network").open = true;
  }, true);
  if (needsServer || (query.get("room") && query.get("room") !== "plaza")) byCode.open = true;
  function refresh(status) {
    const online = status.state === "online", busy = online || ["connecting","retrying"].includes(status.state);
    const rl = K.play ? K.play.roomLabel(status.room) : status.room;
    button.textContent = online ? "👥 " + L(`${rl} ${status.count}명`, `${rl} ${status.count}`) : L("👥 멀티", "👥 Online");
    quick.hidden = busy; byCode.hidden = busy;
    const hx = $("hx-online"); // 아래 행동 막대의 🌐 단추에도 지금 방과 사람 수
    if (hx && hx.children.length >= 2) { hx.children[0].textContent = online ? "🟢" : busy ? "⏳" : "🌐"; hx.children[1].textContent = online ? L(`${rl} ${status.count}명`, `${rl} ${status.count}`) : L("함께", "Online"); hx.classList.toggle("on", online); }
    button.ariaLabel = $("mp-title").textContent;
    // Other entry points (quick play, friends, travel) can call net.join directly.
    // Keep the disabled form in sync with the attempted connection so recovery
    // exposes the actual room and server, not an earlier draft.
    if (status.state === "connecting") {
      if (status.room) room.value = status.room;
      if (status.name) name.value = status.name;
      if (status.endpoint) server.value = status.endpoint;
    }
    room.disabled = server.disabled = busy;
    name.disabled = busy && !online;
    rename.hidden = !online;
    $("mp-join").hidden = busy;
    $("mp-share").hidden = !online;
    $("mp-leave").hidden = !busy;
    $("mp-leave").textContent = online ? L("나가기","Leave") : L("접속 취소","Cancel connection");
    if (!online) { inviteRequest++; $("mp-invite").hidden = true; }
    const errors = {full:L("방이 가득 찼습니다. 다른 방 코드를 입력하세요.","Room is full. Try another room code."),
      invalid:L("방 코드나 서버 주소를 확인하세요.","Check the room code and server address.")};
    const messages = {offline: L("광장에 들어가면 이 캠퍼스에 온 사람들을 만나요.", "Join the plaza to meet everyone on this campus."),
      connecting: L("방에 접속 중…", "Joining room…"), retrying: L("연결이 끊겨 다시 접속 중…", "Reconnecting…"),
      error: errors[status.reason] || L("방에 접속하지 못했습니다. 방 코드와 서버 주소를 확인하세요.", "Could not join. Check the room code and server address.")};
    // A syntactically valid URL can still be rejected by net.join; a full or
    // unreachable room can also fail after the quick form was hidden.
    // Reveal the recovery controls, without stealing focus on async errors.
    if (status.state === "error") {
      byCode.open = true;
      if (status.reason !== "full") $("mp-network").open = true;
    }
    $("mp-status").textContent = online ? L(`${rl} 방에 ${status.count}명 접속 중`, `${status.count} online in ${rl}`) : messages[status.state];
  }
  button.onclick = () => { if (dialog.open || document.querySelector("dialog[open]")) return; K.player?.clearInput?.(); K.closeCard?.(); const s = K.net.status(); if (s.name && s.state === "online") name.value = s.name; refresh(s); dialog.showModal(); if (!name.disabled) name.focus(); };
  $("mp-close").onclick = () => dialog.close();
  dialog.addEventListener("keydown", e => e.stopPropagation());
  dialog.addEventListener("focusin",()=>K.player?.clearInput?.());
  form.onsubmit = event => {
    event.preventDefault();
    const share = wantShare; wantShare = false;
    if (composing || ["connecting","retrying","online"].includes(K.net.status().state)) return;
    if (location.hostname.endsWith(".github.io") && !server.value.trim()) {
      byCode.open = true;
      $("mp-network").open = true;
      $("mp-status").textContent = L("접속할 멀티플레이 서버 주소를 입력하세요.", "Enter the multiplayer server address.");
      server.focus(); return;
    }
    try {
      const n = K.net.cleanName(name.value);
      if (!K.net.join({room: room.value.trim(), name: n, endpoint: server.value.trim()})) return;
      if (share && ["connecting","retrying"].includes(K.net.status().state)) shareRoom = K.net.status().room;
      name.value = n; saveName(n);
    } catch {
      $("mp-status").textContent = L("방 코드나 서버 주소를 확인하세요.", "Check the room code and server address.");
    }
  };
  $("mp-leave").onclick = () => { wantShare = false; shareRoom = null; try { localStorage.setItem("univ.online","off"); } catch {} K.net.leave(); name.focus(); };
  let lanHost = null;
  K.on("netStatus", s=>{
    if (s.state!=="online" || lanHost || !["localhost","127.0.0.1","[::1]"].includes(location.hostname)) return;
    fetch("/lan-address").then(r=>r.ok ? r.json() : null).then(info=>{
      if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(info?.host)) lanHost=info.host;
    }).catch(()=>{});
  });
  $("mp-share").onclick = async () => {
    const url = new URL(location.href), s = K.net.status();
    if (s.state !== "online") return;
    const request = ++inviteRequest;
    const current = () => {
      const now = K.net.status();
      return request === inviteRequest && now.state === "online" && now.room === s.room && now.endpoint === s.endpoint;
    };
    $("mp-invite").hidden = true;
    url.searchParams.set("room", s.room);
    // The connected endpoint is authoritative; the disabled form field can be stale
    // after a direct room join (e.g. a friend invite or a different connection flow).
    let defaultEndpoint = "";
    try {
      const d = new URL(String(window.KAIST_SERVER || "/ws").trim() || "/ws", location.href);
      if (d.protocol === "http:") d.protocol = "ws:";
      if (d.protocol === "https:") d.protocol = "wss:";
      if (d.pathname === "/") d.pathname = "/ws";
      d.hash = "";
      for (const param of ["room", "resume", "name"]) d.searchParams.delete(param);
      defaultEndpoint = d.href;
    } catch {}
    if (s.endpoint && s.endpoint !== defaultEndpoint) url.searchParams.set("server", s.endpoint);
    else url.searchParams.delete("server");
    if (lanHost && !window.KAIST_SERVER && s.endpoint === defaultEndpoint) url.hostname=lanHost;
    url.hash = "";
    // Clipboard permission may resolve after leaving, reconnecting, or copying another invite.
    try { await navigator.clipboard.writeText(url.href); if (current()) $("mp-status").textContent=L("초대 링크를 복사했습니다.", "Invite copied."); }
    catch { if (!current()) return; const field=$("mp-invite"); field.hidden=false; field.value=url.href; field.select(); }
  };
  K.on("netStatus", refresh);
  K.on("netStatus", s => {
    if (s.state === "offline" || s.state === "error") shareRoom = null;
    if (s.state !== "online" || !shareRoom) return;
    const matches = s.room === shareRoom; shareRoom = null;
    if (matches) $("mp-share").click();
  });
  refresh(K.net.status());
  if (query.has("room") && query.get("autojoin") !== "1" && !dialog.open) { K.player?.clearInput?.(); dialog.showModal(); if (!name.disabled) name.focus(); }
});
