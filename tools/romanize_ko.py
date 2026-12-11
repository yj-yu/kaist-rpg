"""한글 이름을 국어의 로마자 표기법(2000) 기본 규칙으로 옮긴다. 소리 바뀜(동화)은 받침+ㅇ 연음, ㄱㄷㅂ+ㄴㅁ 비음화, ㄴㄹ 만 다룬다.
영어 화면에서 고유 이름을 보여 줄 때 쓴다. 숫자, 영문은 그대로 둔다."""
import re

I = ["g", "kk", "n", "d", "tt", "r", "m", "b", "pp", "s", "ss", "", "j", "jj", "ch", "k", "t", "p", "h"]
V = ["a", "ae", "ya", "yae", "eo", "e", "yeo", "ye", "o", "wa", "wae", "oe", "yo", "u", "wo", "we", "wi", "yu", "eu", "ui", "i"]
F = ["", "k", "k", "k", "n", "n", "n", "t", "l", "k", "m", "l", "l", "l", "p", "l", "m", "p", "p", "t", "t", "ng", "t", "t", "k", "t", "p", "t"]
# 받침 뒤 ㅇ으로 시작하면 받침 소리를 다음 음절 첫소리로 넘긴다(대표음 기준).
CARRY = {1: "g", 2: "kk", 4: "n", 7: "d", 8: "r", 16: "m", 17: "b", 19: "s", 20: "ss", 22: "j", 23: "ch", 24: "k", 25: "t", 26: "p"}
NASAL = {"k": "ng", "t": "n", "p": "m"}


def romanize(text):
    out, prev_final = [], None
    chars = list(text)
    for i, ch in enumerate(chars):
        code = ord(ch) - 0xAC00
        if not (0 <= code < 11172):
            out.append(ch); prev_final = None; continue
        ini, med, fin = code // 588, (code % 588) // 28, code % 28
        nxt = ord(chars[i + 1]) - 0xAC00 if i + 1 < len(chars) else -1
        nxt_ini = nxt // 588 if 0 <= nxt < 11172 else -1
        onset = I[ini]
        if prev_final is not None:
            pf, carried = prev_final
            if carried:
                onset = carried
            elif ini == 5 and pf in ("n", "l"):  # ㄴㄹ, ㄹㄹ -> ll
                onset = "l"
                if pf == "n": out[-1] = out[-1][:-1] + "l"
            elif ini == 5 and pf in ("ng", "m"):  # ㅇㄹ, ㅁㄹ -> n
                onset = "n"
        coda = F[fin]
        carried = None
        if fin and nxt_ini == 11 and fin in CARRY:  # 연음
            carried, coda = CARRY[fin], ""
        elif fin and nxt_ini in (2, 5, 6) and coda in NASAL:  # 비음화(ㄹ 앞도: 독립 -> dongnip)
            coda = NASAL[coda]
        elif fin == 8 and nxt_ini == 5:
            coda = "l"
        out.append(onset + V[med] + coda)
        prev_final = (coda, carried)
    s = "".join(out)
    return re.sub(r"\s+", " ", s).strip()


def title(text):
    r = romanize(text)
    return " ".join(w[:1].upper() + w[1:] for w in r.split(" "))


if __name__ == "__main__":
    for t in ["계족산성", "동춘당", "남간정사", "한밭수목원", "신라", "종로", "대전역", "한빛아파트", "독립문"]:
        print(t, title(t))
