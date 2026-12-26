import { useEffect, useState } from "react";
import { api } from "./api";
import Landing, { FloatingBg } from "./Landing";
import Dashboard from "./Dashboard";

function load(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}

export default function App() {
  const [dark, setDark] = useState(() => {
    const saved = load("theme");
    return saved !== null ? saved : window.matchMedia("(prefers-color-scheme: dark)").matches;
  });
  const [session, setSession] = useState(() => load("session"));

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try { localStorage.setItem("theme", JSON.stringify(dark)); } catch {}
  }, [dark]);

  useEffect(() => {
    if (!session) return;
    api("/auth/me", { token: session.token }).catch((e) => {
      if (e.message.includes("log in")) logout();
    });
  }, []);

  function onAuth(user, token) {
    const s = { user, token };
    setSession(s);
    try { localStorage.setItem("session", JSON.stringify(s)); } catch {}
  }

  function logout() {
    setSession(null);
    try { localStorage.removeItem("session"); } catch {}
  }

  return (
    <>
      <FloatingBg />
      {session ? (
        <Dashboard user={session.user} token={session.token} onLogout={logout} dark={dark} setDark={setDark} />
      ) : (
        <Landing onAuth={onAuth} dark={dark} setDark={setDark} />
      )}
    </>
  );
}
