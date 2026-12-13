import { useAuth } from "../context/AuthContext.jsx";
import Navbar from "../components/Navbar.jsx";
import NoticeManager from "../components/NoticeManager.jsx";

export default function PrincipalDashboard() {
  const { user } = useAuth();
  return (
    <>
      <Navbar />
      <main className="container">
        <section className="card welcome">
          <h2>Principal Portal</h2>
          <p className="muted">Publish and manage notices for the whole college or for any department.</p>
        </section>
        <NoticeManager user={user} />
      </main>
    </>
  );
}
