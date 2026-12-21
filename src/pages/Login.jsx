import React, { useState } from "react";
import { client, demo } from "../lib/trips";
import { Button, Field, Message } from "../components/UI";
export default function Login({ enter, initialSignup = false }) {
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [signup, mode] = useState(initialSignup),
    [busy, wait] = useState(false),
    [message, show] = useState("");
  async function submit(e) {
    e.preventDefault();
    wait(true);
    show("");
    try {
      const { data, error } = await client.auth[
        signup ? "signUp" : "signInWithPassword"
      ]({ email: email.trim(), password });
      if (error) throw error;
      if (!data.session) show("메일에서 가입을 확인한 후 로그인하세요.");
    } catch (e) {
      show("요청 실패 · " + e.message);
    } finally {
      wait(false);
    }
  }
  if (demo)
    return (
      <Message title="Triplog 체험 모드">
        <Button onClick={enter}>체험 시작</Button>
      </Message>
    );
  if (!client) return <Message title="Supabase 연결 설정이 필요합니다" />;
  return (
    <form className="panel" onSubmit={submit}>
      <h1>{signup ? "회원가입" : "로그인"}</h1>
      <Field
        label="이메일"
        required
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <Field
        label="비밀번호 (6자 이상)"
        required
        minLength={6}
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <p role="status">{message}</p>
      <div className="actions">
        <Button
          type="button"
          secondary
          onClick={() => {
            mode(!signup);
            show("");
          }}
        >
          {signup ? "로그인으로" : "회원가입으로"}
        </Button>
        <Button disabled={busy}>
          {busy ? "처리 중…" : signup ? "회원가입" : "로그인"}
        </Button>
      </div>
    </form>
  );
}
