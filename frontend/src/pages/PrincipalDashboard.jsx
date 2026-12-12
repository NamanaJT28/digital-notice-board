import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import Navbar from "../components/Navbar.jsx";
import NoticeManager from "../components/NoticeManager.jsx";
import Messages from "../components/Messages.jsx";

const TABS = ["Notices", "Messages"];

export default function PrincipalDashboard() {
  const { user } = useAuth();
  const [view, setView] = useState("Notices");
  return (
    <>
      <Navbar />
      <main className="container">
        <section className="card welcome">
          <h2>Principal Portal</h2>
          <p className="muted">Publish notices for the whole college or any department, and message HODs and teachers.</p>
        </section>
        <div className="tabs main-tabs">
          {TABS.map((t) => (
            <button key={t} className={`tab ${view === t ? "tab-on" : ""}`} onClick={() => setView(t)}>{t}</button>
          ))}
        </div>
        {view === "Notices" ? <NoticeManager user={user} /> : <Messages user={user} />}
      </main>
    </>
  );
}
