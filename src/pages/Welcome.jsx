import React, { useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Waves, X } from "lucide-react";
import { Link } from "react-router-dom";
import { Meta, Photo } from "../components/UI";
import { examples } from "../lib/trips";

const stories = [
  "골목 끝에서 자전거 종소리가 났다. 처마 아래로 한 발 비켜서니 작은 가게에서 구운 찻잎 냄새가 났다. 지도에는 십 분이면 닿는 길이었다. 숙소에 돌아와 보니 한 시간이 훌쩍 지나 있었다.",
  "바게트 부스러기가 무릎 위에 쌓이는 동안 유람선이 세 척이나 지나갔다. 건너편 헌책방에서 고른 엽서 뒷면에 오늘 날짜와 우리가 앉은 다리 이름을 적었다.",
  "어제 모래 위에 써 둔 이름은 밤새 파도에 지워졌다. 오늘은 발목까지 물에 들어가 파도가 빠질 때마다 발바닥 아래로 모래가 조금씩 사라지는 느낌에 집중했다. 휴대폰에는 사진 대신 파도 소리 삼십 초를 담아 왔다.",
  "해가 능선을 넘자 오두막 창문 하나가 반짝였다. 선착장에 앉아 보온병 뚜껑에 커피를 따랐다. 맞은편에서 첫 배가 나와 물 위의 산을 천천히 가르기 시작했다.",
];
export default function Welcome() {
  const dialog = useRef(null);
  const [current, select] = useState(examples[2]);
  return (
    <div className="welcome">
      <section className="hero">
        <b>
          <Waves /> TRIPLOG　/　TRAVEL JOURNAL
        </b>
        <h1>
          여행이 끝나도,
          <br />
          기억은 선명하게
        </h1>
        <p>다시 꺼내 보고 싶은 순간을 사진과 글로 남겨보세요.</p>
        <Link className="start" to="/signup">
          내 여행 기록하기 <ArrowRight />
        </Link>
      </section>
      <div className="bar">
        <h2>여행 기록 둘러보기</h2>
        <span>예시 여행기</span>
      </div>
      <div className="grid">
        {[2, 0, 1, 3].map((i) => {
          const trip = examples[i];
          return (
            <article key={trip.id}>
              <button
                onClick={() => {
                  select(trip);
                  dialog.current.showModal();
                }}
              >
                <Photo src={trip.photo} alt={trip.place} />
                <div className="caption">
                  <Meta trip={trip} />
                  <h3>
                    {trip.title}
                    <ArrowUpRight />
                  </h3>
                  <p>{trip.note}</p>
                </div>
              </button>
            </article>
          );
        })}
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="story"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <section>
          <button
            className="heart"
            aria-label="닫기"
            onClick={() => dialog.current.close()}
          >
            <X />
          </button>
          <Photo src={current.photo} alt={current.place} />
          <div className="caption">
            <Meta trip={current} />
            <h2 id="story">{current.title}</h2>
            <p>
              {current.note} {stories[current.id]}
            </p>
          </div>
        </section>
      </dialog>
    </div>
  );
}
