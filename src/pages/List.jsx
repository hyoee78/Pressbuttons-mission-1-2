import React, { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { useTrips } from "../hooks/useTrips";
import { trips } from "../lib/trips";
import { Add, Result, Card, Message } from "../components/UI";
export default function List({ favorites }) {
  const state = useTrips();
  const [q, search] = useState(""),
    [order, sort] = useState("desc"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const rows = useMemo(
    () =>
      (state.data || [])
        .filter(
          (t) =>
            (!favorites || t.favorite) &&
            (t.title + " " + t.place)
              .toLowerCase()
              .includes(q.trim().toLowerCase()),
        )
        .sort(
          (a, b) =>
            a.traveled.localeCompare(b.traveled) * (order === "desc" ? -1 : 1),
        ),
    [state.data, q, order, favorites],
  );
  async function toggle(t) {
    setBusy(true);
    setError("");
    try {
      await trips("edit", t.id, { favorite: !t.favorite });
      state.retry();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {!favorites && (
        <div className="hero">
          <b>MY TRAVEL JOURNAL</b>
          <h1>나의 여행 기록</h1>다녀온 곳의 풍경과 이야기를 남겨보세요.
        </div>
      )}
      <div className="bar">
        <h2>
          {favorites ? "즐겨찾기" : "전체 기록"} <strong>{rows.length}</strong>
        </h2>
        <div className="search">
          <Search />
          <input
            aria-label="검색"
            type="search"
            placeholder="여행지, 제목 검색"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </div>
        <select
          aria-label="여행 날짜 정렬"
          value={order}
          onChange={(e) => sort(e.target.value)}
        >
          <option value="desc">최신순</option>
          <option value="asc">오래된순</option>
        </select>
      </div>
      {error && <em role="alert">{error}</em>}
      <Result state={state}>
        {() =>
          rows.length ? (
            <div className="grid">
              {rows.map((t) => (
                <Card key={t.id} trip={t} busy={busy} onHeart={toggle} />
              ))}
            </div>
          ) : (
            <Message
              title={
                q
                  ? "검색 결과가 없습니다"
                  : favorites
                    ? "하트를 눌러 여행을 모아보세요"
                    : "첫 여행을 기록해 보세요"
              }
            >
              {!q && !favorites && <Add />}
            </Message>
          )
        }
      </Result>
    </>
  );
}
