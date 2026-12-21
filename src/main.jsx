import Welcome from "./pages/Welcome";
import React, { createContext, useContext, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Link,
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";
import { Plane, LogOut, Heart, Map } from "lucide-react";
import { client, demo } from "./lib/trips";
import { Add, Message } from "./components/UI";
import List from "./pages/List";
import Login from "./pages/Login";
import { Form, Entry } from "./pages/Entry";
import "./style.css";
const Auth = createContext(null);
function Protected() {
  const { user } = useContext(Auth);
  const location = useLocation();
  return user ? (
    <Outlet />
  ) : (
    <Navigate to="/login" state={{ from: location.pathname }} replace />
  );
}
function Header() {
  const { user, set } = useContext(Auth);
  const [error, fail] = useState("");
  async function logout() {
    try {
      if (demo) {
        sessionStorage.removeItem("demo");
        set(null);
      } else {
        const { error } = await client.auth.signOut({ scope: "local" });
        if (error) throw error;
      }
    } catch {
      fail("로그아웃 실패 · 다시 시도하세요.");
    }
  }
  return (
    <header>
      <nav>
        <Link className="logo" to="/">
          <Plane fill="currentColor" />
          Triplog
        </Link>
        {user && (
          <>
            <NavLink to="/">
              <Map />내 여행
            </NavLink>
            <NavLink to="/favorites">
              <Heart />
              즐겨찾기
            </NavLink>
            <Add />
            <button title="로그아웃" aria-label="로그아웃" onClick={logout}>
              <LogOut />
            </button>
          </>
        )}
        {!user && (
          <div className="guest">
            <Link to="/login">로그인</Link>
            <Link className="btn" to="/signup">
              회원가입
            </Link>
          </div>
        )}
      </nav>
      {error && <em>{error}</em>}
    </header>
  );
}
function App() {
  const location = useLocation();
  const [user, set] = useState(() =>
    demo
      ? !sessionStorage.demo
        ? null
        : { id: "demo" }
      : client
        ? undefined
        : null,
  );
  useEffect(() => {
    if (!client) return;
    const { data } = client.auth.onAuthStateChange((event, session) =>
      set(session?.user || null),
    );
    return () => data.subscription.unsubscribe();
  }, []);
  if (user === undefined) return <Message title="로그인 확인 중…" />;
  return (
    <Auth.Provider value={{ user, set }}>
      <Header />
      <main key={location.pathname + user?.id}>
        <Routes>
          <Route
            path="/login"
            element={
              user ? (
                <Navigate to={location.state?.from || "/"} replace />
              ) : (
                <Login
                  enter={() => {
                    sessionStorage.setItem("demo", "1");
                    set({ id: "demo" });
                  }}
                />
              )
            }
          />
          <Route path="/" element={user ? <List /> : <Welcome />} />
          <Route
            path="/signup"
            element={
              user ? (
                <Navigate to="/" replace />
              ) : (
                <Login
                  initialSignup
                  enter={() => {
                    sessionStorage.setItem("demo", "1");
                    set({ id: "demo" });
                  }}
                />
              )
            }
          />
          <Route element={<Protected />}>
            <Route path="/favorites" element={<List favorites />} />
            <Route path="/trips/new" element={<Form />} />
            <Route path="/trips/:id" element={<Entry />} />
            <Route path="/trips/:id/edit" element={<Entry edit />} />
          </Route>
          <Route
            path="*"
            element={
              <Message title="404 · 페이지를 찾을 수 없습니다">
                <Link to="/">홈으로</Link>
              </Message>
            }
          />
        </Routes>
        {demo && <footer>체험 모드 · 이 브라우저에만 저장됩니다</footer>}
      </main>
    </Auth.Provider>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
