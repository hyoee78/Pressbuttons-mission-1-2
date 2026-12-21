import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTrips } from "../hooks/useTrips";
import { trips } from "../lib/trips";
import { Button, Field, Meta, Photo, Result } from "../components/UI";
export function Entry({ edit }) {
  const { id } = useParams();
  const state = useTrips(id);
  return (
    <Result state={state}>
      {(trip) => (edit ? <Form trip={trip} /> : <Detail trip={trip} />)}
    </Result>
  );
}
function Detail({ trip }) {
  const navigate = useNavigate();
  const [busy, set] = useState(false),
    [error, fail] = useState("");
  async function remove() {
    if (!confirm("이 여행 기록을 삭제할까요? 삭제하면 되돌릴 수 없습니다."))
      return;
    set(true);
    try {
      await trips("delete", trip.id);
      navigate("/", { replace: true });
    } catch (e) {
      fail(e.message);
      set(false);
    }
  }
  return (
    <section className="panel">
      <Photo src={trip.photo} alt={trip.place} />
      <h1>{trip.title}</h1>
      <Meta trip={trip} />
      <p>{trip.note}</p>
      <em>{error}</em>
      <div className="actions">
        <Button secondary to="/">
          목록
        </Button>
        <Button secondary disabled={busy} onClick={remove}>
          {busy ? "삭제 중…" : "삭제"}
        </Button>
        <Button to={"/trips/" + trip.id + "/edit"}>수정</Button>
      </div>
    </section>
  );
}
export function Form({ trip }) {
  const navigate = useNavigate();
  const [values, set] = useState(
    trip || { title: "", place: "", traveled: "", photo: "", note: "" },
  );
  const [errors, fail] = useState({}),
    [busy, wait] = useState(false);
  const fields = [
    ["title", "제목", 100],
    ["place", "여행지", 60],
    ["traveled", "여행 날짜"],
    ["photo", "사진 URL (선택, HTTPS)", 2048],
    ["note", "여행 이야기", 2000],
  ];
  async function save(e) {
    e.preventDefault();
    const data = {},
      invalid = {};
    for (const [k] of fields) {
      data[k] = values[k].trim();
      if (k !== "photo" && !data[k]) invalid[k] = "필수 항목입니다.";
    }
    if (
      data.photo &&
      !["/lake.jpg", "/kyoto.jpg", "/paris.jpg", "/jeju.jpg"].includes(
        data.photo,
      )
    ) {
      try {
        if (new URL(data.photo).protocol !== "https:") throw Error();
      } catch {
        invalid.photo = "https://로 시작하는 사진 주소를 입력하세요.";
      }
    }
    fail(invalid);
    if (Object.keys(invalid).length) return;
    wait(true);
    try {
      const row = await trips(trip ? "edit" : "add", trip?.id, data);
      navigate("/trips/" + row.id, { replace: true });
    } catch (e) {
      fail({ form: e.message });
      wait(false);
    }
  }
  return (
    <form className="panel" onSubmit={save} noValidate>
      <h1>{trip ? "여행 기록 수정" : "새 여행 기록"}</h1>
      {fields.map(([k, label, maxLength]) => (
        <Field
          key={k}
          label={label}
          maxLength={maxLength}
          error={errors[k]}
          type={k === "traveled" ? "date" : "text"}
          multi={k === "note"}
          value={values[k]}
          onChange={(e) => {
            set({ ...values, [k]: e.target.value });
            fail({ ...errors, [k]: null });
          }}
        />
      ))}
      <em role="alert">{errors.form}</em>
      <div className="actions">
        <Button secondary to={trip ? "/trips/" + trip.id : "/"}>
          취소
        </Button>
        <Button disabled={busy}>{busy ? "저장 중…" : "저장"}</Button>
      </div>
    </form>
  );
}
