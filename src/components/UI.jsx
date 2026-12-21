import React from "react";
import { Link } from "react-router-dom";
import { MapPin, Heart, LoaderCircle, Plus } from "lucide-react";
export function Button({ to, children, secondary, ...props }) {
  const Tag = to ? Link : "button";
  return (
    <Tag className={secondary ? "btn white" : "btn"} to={to} {...props}>
      {children}
    </Tag>
  );
}
export function Add({ label = "기록 추가" }) {
  return (
    <Button to="/trips/new">
      <Plus />
      {label}
    </Button>
  );
}
export function Message({ title, children }) {
  return (
    <section className="message" role="status">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
export function Result({ state, children }) {
  if (state.loading)
    return (
      <Message title="불러오는 중">
        <LoaderCircle className="spin" />
      </Message>
    );
  if (state.error)
    return (
      <Message title={state.error.message}>
        <Button onClick={state.retry}>다시 시도</Button>
      </Message>
    );
  if (!state.data)
    return (
      <Message title="기록을 찾을 수 없습니다">
        <Link to="/">내 여행으로</Link>
      </Message>
    );
  return children(state.data);
}
export function Photo({ src, alt }) {
  return (
    <img
      alt={alt}
      src={src || "/lake.jpg"}
      referrerPolicy="no-referrer"
      onError={(e) => {
        if (!e.currentTarget.src.endsWith("/lake.jpg"))
          e.currentTarget.src = "/lake.jpg";
      }}
    />
  );
}
export function Meta({ trip }) {
  return (
    <small>
      <MapPin />
      {trip.place}　·　{trip.traveled.replaceAll("-", ".")}
    </small>
  );
}
export function Card({ trip, onHeart, busy }) {
  return (
    <article>
      <Link to={"/trips/" + trip.id}>
        <Photo src={trip.photo} alt={trip.place} />
        <div className="caption">
          <Meta trip={trip} />
          <h3>{trip.title}</h3>
        </div>
      </Link>
      <button
        disabled={busy}
        aria-label="즐겨찾기"
        aria-pressed={trip.favorite}
        className="heart"
        onClick={() => onHeart(trip)}
      >
        <Heart fill={trip.favorite ? "currentColor" : "none"} />
      </button>
    </article>
  );
}
export function Field({ label, error, multi, ...props }) {
  const Tag = multi ? "textarea" : "input";
  return (
    <label>
      {label}
      <Tag {...props} aria-invalid={!!error} />
      {error && <em role="alert">{error}</em>}
    </label>
  );
}
