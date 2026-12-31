/* ==========================================================================
   Theme Presets & Share URL Encoder/Decoder
   Supports 3 occasions: New Year 2027, Birthday, Anniversary
   ========================================================================== */

window.LOVE_THEMES = {
  newyear: {
    theme: "newyear",
    palette: "kitty",
    toName: "เธอ",
    fromName: "เค้า",
    calIntro: "มีอะไรอยากให้ดู...",
    prevMonth: "ธันวาคม 2026",
    prevDay: "31",
    prevWeekday: "วันพฤหัสบดี",
    prevNote: "วันสุดท้ายของปี",
    nextMonth: "มกราคม 2027",
    nextDay: "1",
    nextWeekday: "วันศุกร์",
    nextNote: "ปีใหม่แล้วนะ เธอ",
    calHint: "เปิดเสียงด้วยนะ แล้วรูดฉีกปฏิทินลงมาเลย",
    splashScript: "Happy New Year",
    splashBig: "2027",
    splashSub: "สวัสดีปีใหม่นะ เธอ",
    fogHint: "ลองใช้นิ้วเช็ดกระจกดูสิ",
    fog1: "ปี 2026 ที่ผ่านมา",
    fog2: "เรื่องที่ดีที่สุดของเค้า",
    fog3: "คือการมีเธอ",
    popperHint: "ดึงเชือกลงมาเลย",
    letterHeader: "มีจดหมายมาด้วยนะ",
    letterGreeting: "ถึงเธอ",
    letterBody:
      "ขอบคุณที่อยู่ข้างกันมาตลอดทั้งปีนะ\nทั้งวันที่ดี วันที่เหนื่อย และวันที่งอนกันแบบไม่มีเหตุผล\nปีนี้เค้าอาจจะดื้อไปบ้าง\nแต่สัญญาว่าจะตั้งใจรักเธอให้ดีกว่าเดิม\nขอให้ปีใหม่นี้เธอมีแต่รอยยิ้ม สุขภาพแข็งแรง\nและอยู่ให้เค้าอ้อนและกวนแบบนี้ไปอีกนาน ๆ",
    letterSig: "รักนะ จากเค้า",
    finaleTitle: "Happy New Year 2027",
    finaleSub: "ปีนี้ก็อยู่ด้วยกันนะ",
    musicMode: "musicbox",
    fireworkSound: "classic",
    audioUrl: "",
    hideStudio: true
  },

  birthday: {
    theme: "birthday",
    palette: "kitty",
    toName: "เธอ",
    fromName: "เค้า",
    calIntro: "วันนี้วันอะไรเอ่ย...",
    prevMonth: "เมื่อวานนี้",
    prevDay: "24",
    prevWeekday: "วันธรรมดา",
    prevNote: "ก่อนวันพิเศษ 1 วัน",
    nextMonth: "วันนี้แล้ว!",
    nextDay: "25",
    nextWeekday: "วันพิเศษของเธอ",
    nextNote: "สุขสันต์วันเกิดนะ เธอ",
    calHint: "เปิดเสียงด้วยนะ แล้วรูดฉีกปฏิทินลงมาเลย",
    splashScript: "Happy Birthday",
    splashBig: "HBD",
    splashSub: "สุขสันต์วันเกิดนะคนเก่ง",
    fogHint: "ลองใช้นิ้วเช็ดกระจกดูสิ",
    fog1: "ของขวัญที่ดีที่สุดของเค้า",
    fog2: "ไม่ใช่สิ่งของราคาแพง",
    fog3: "แต่คือการมีเธออยู่ตรงนี้",
    popperHint: "ดึงพลุฉลองวันเกิดเลย!",
    letterHeader: "มีจดหมายวันเกิดมาให้ด้วยนะ",
    letterGreeting: "ถึงเธอคนเก่ง",
    letterBody:
      "สุขสันต์วันเกิดนะ\nขอบคุณที่เกิดมาเป็นรอยยิ้มและความสบายใจให้เค้าเสมอ\nขอให้ปีนี้เป็นปีที่ใจดีกับเธอมาก ๆ\nไม่ว่าจะเจอเรื่องเหนื่อยแค่ไหน เค้าจะคอยอยู่ข้าง ๆ เธอเสมอนะ\nขอให้สมหวังในทุกเรื่องที่ตั้งใจ และยิ้มเยอะ ๆ ในทุกวันเลย",
    letterSig: "รักเธอที่สุด จากเค้า",
    finaleTitle: "Happy Birthday",
    finaleSub: "อยู่ฉลองวันเกิดด้วยกันทุกปีนะ",
    musicMode: "musicbox",
    fireworkSound: "classic",
    audioUrl: "",
    hideStudio: true
  },

  anniversary: {
    theme: "anniversary",
    palette: "kitty",
    toName: "เธอ",
    fromName: "เค้า",
    calIntro: "จำได้ไหมวันนี้วันอะไร...",
    prevMonth: "วันก่อนครบรอบ",
    prevDay: "13",
    prevWeekday: "อีกแค่วันเดียว",
    prevNote: "กำลังจะถึงวันพิเศษของเรา",
    nextMonth: "วันครบรอบของเรา",
    nextDay: "14",
    nextWeekday: "Our Special Day",
    nextNote: "ครบรอบแล้วนะ เธอ",
    calHint: "เปิดเสียงด้วยนะ แล้วรูดฉีกปฏิทินลงมาเลย",
    splashScript: "Happy Anniversary",
    splashBig: "1 YEAR",
    splashSub: "ขอบคุณที่จับมือกันมาถึงวันนี้",
    fogHint: "ลองใช้นิ้วเช็ดกระจกดูสิ",
    fog1: "ตลอดเวลาที่ผ่านมา",
    fog2: "ความโชคดีที่สุดของเค้า",
    fog3: "คือการได้รักเธอ",
    popperHint: "ดึงเชือกฉลองครบรอบเลย!",
    letterHeader: "มีจดหมายเล็ก ๆ มาฝากนะ",
    letterGreeting: "ถึงเธอที่รัก",
    letterBody:
      "สุขสันต์วันครบรอบนะ\nเวลาผ่านไปไวมากเลย แต่ทุกความทรงจำที่มีเธอคือช่วงเวลาที่ดีที่สุด\nขอบคุณที่อดทน เข้าใจ และคอยเป็นกำลังใจให้กันมาตลอด\nถึงบางวันเราอาจจะงอแงใส่กันบ้าง\nแต่เค้าก็ยังอยากเลือกเธอในทุก ๆ วันเหมือนเดิมนะ",
    letterSig: "รักเธอเสมอ จากเค้า",
    finaleTitle: "Happy Anniversary",
    finaleSub: "อยู่จับมือกันไปอีกนาน ๆ นะ",
    musicMode: "piano",
    fireworkSound: "classic",
    audioUrl: "",
    hideStudio: true
  }
};

/* Compact key map for shorter shareable URLs */
const KEY_MAP = [
  ["t", "theme"],
  ["pl", "palette"],
  ["tn", "toName"],
  ["fn", "fromName"],
  ["ci", "calIntro"],
  ["pm", "prevMonth"],
  ["pd", "prevDay"],
  ["pw", "prevWeekday"],
  ["pn", "prevNote"],
  ["nm", "nextMonth"],
  ["nd", "nextDay"],
  ["nw", "nextWeekday"],
  ["nn", "nextNote"],
  ["ss", "splashScript"],
  ["sb", "splashBig"],
  ["su", "splashSub"],
  ["f1", "fog1"],
  ["f2", "fog2"],
  ["f3", "fog3"],
  ["lh", "letterHeader"],
  ["lg", "letterGreeting"],
  ["lb", "letterBody"],
  ["ls", "letterSig"],
  ["ft", "finaleTitle"],
  ["fs", "finaleSub"],
  ["mm", "musicMode"],
  ["fsd", "fireworkSound"],
  ["au", "audioUrl"],
  ["hs", "hideStudio"]
];

window.CardConfigCodec = {
  encode(cfg) {
    const base = window.LOVE_THEMES[cfg.theme] || window.LOVE_THEMES.newyear;
    const diff = { t: cfg.theme };
    for (const [shortKey, fullKey] of KEY_MAP) {
      if (shortKey === "t") continue;
      if (cfg[fullKey] !== base[fullKey]) {
        diff[shortKey] = cfg[fullKey];
      }
    }
    const json = JSON.stringify(diff);
    const bytes = new TextEncoder().encode(json);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  },

  decode(encoded) {
    try {
      const b64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
      const pad = b64.length % 4 ? "=".repeat(4 - (b64.length % 4)) : "";
      const binary = atob(b64 + pad);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const json = new TextDecoder().decode(bytes);
      const raw = JSON.parse(json);
      const themeKey = window.LOVE_THEMES[raw.t] ? raw.t : "newyear";
      const result = { ...window.LOVE_THEMES[themeKey] };
      for (const [shortKey, fullKey] of KEY_MAP) {
        if (raw[shortKey] !== undefined) {
          result[fullKey] = raw[shortKey];
        }
      }
      return result;
    } catch (err) {
      console.warn("Unable to decode shared card config:", err);
      return null;
    }
  },

  fromLocation() {
    // 1. Embedded config (used in exported standalone HTML)
    if (window.__EMBEDDED_CARD_CONFIG__) {
      const base = window.LOVE_THEMES[window.__EMBEDDED_CARD_CONFIG__.theme] || window.LOVE_THEMES.newyear;
      return { config: { ...base, ...window.__EMBEDDED_CARD_CONFIG__ }, isShared: true };
    }

    // 2. Hash or Query ?c=... / #c=...
    const hash = window.location.hash || "";
    const hashMatch = hash.match(/c=([A-Za-z0-9\-_]+)/);
    const params = new URLSearchParams(window.location.search);
    const code = (hashMatch && hashMatch[1]) || params.get("c");

    if (code) {
      const decoded = this.decode(code);
      if (decoded) {
        const forceEdit = params.get("edit") === "1";
        return { config: decoded, isShared: !forceEdit };
      }
    }

    return { config: { ...window.LOVE_THEMES.newyear }, isShared: false };
  }
};
