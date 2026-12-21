import { createClient } from "@supabase/supabase-js";
const { VITE_SUPABASE_URL: url, VITE_SUPABASE_KEY: key } = import.meta.env;
export const demo = import.meta.env.DEV && !url && !key;
export const client = url && key ? createClient(url, key) : null;
export const examples = [
  [
    "교토의 골목을 걷다",
    "일본 교토",
    "kyoto",
    "2025-11-12",
    "해 질 무렵 야사카 탑 아래에서 한참을 걸었다.",
  ],
  [
    "파리에서 보낸 오후",
    "프랑스 파리",
    "paris",
    "2025-08-23",
    "센 강변에서 사 온 빵을 나눠 먹었다.",
  ],
  [
    "파도 소리로 깬 아침",
    "하와이 오아후",
    "jeju",
    "2025-07-05",
    "아침 일찍 바닷가로 나가 맨발로 모래를 밟았다.",
  ],
  [
    "호숫가의 작은 집",
    "이탈리아 돌로미티",
    "lake",
    "2024-09-18",
    "물에 비친 산과 구름을 바라보았다.",
  ],
].map(([title, place, image, traveled, note], i) => ({
  id: String(i),
  title,
  place,
  photo: "/" + image + ".jpg",
  traveled,
  note,
  favorite: i % 2 === 0,
}));
export async function trips(action, id, values) {
  if (demo) {
    const rows =
      JSON.parse(localStorage.getItem("triplog-v1") ?? "null") ??
      structuredClone(examples);
    if (action === "list") return rows;
    let row = rows.find((b) => b.id === id);
    if (action === "get") return row;
    if (action === "add") {
      row = { ...values, id: crypto.randomUUID() };
      rows.unshift(row);
    } else if (!row) throw Error("기록을 찾을 수 없습니다.");
    else if (action === "edit") Object.assign(row, values);
    else if (action === "delete") rows.splice(rows.indexOf(row), 1);
    localStorage.setItem("triplog-v1", JSON.stringify(rows));
    return row;
  }
  if (!client) throw Error("Supabase 설정을 확인하세요.");
  const table = client.from("trips");
  const { data, error } = await {
    list: () => table.select().order("traveled", { ascending: false }),
    get: () => table.select().eq("id", id).maybeSingle(),
    add: () => table.insert(values).select().single(),
    edit: () => table.update(values).eq("id", id).select().single(),
    delete: () => table.delete().eq("id", id).select().single(),
  }[action]();
  if (error)
    throw Error("요청에 실패했습니다. 연결과 접근 권한을 확인해 주세요.");
  return data;
}
