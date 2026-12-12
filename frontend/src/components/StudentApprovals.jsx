import { useEffect, useState } from "react";
import api, { errMsg } from "../api";

const ordinal = (n) => ["", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"][n] || n;

// Admin screen: approve or reject students who registered
export default function StudentApprovals() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    api
      .get("/users", { params: { role: "student", status: "pending" } })
      .then((r) => setList(r.data))
      .catch((e) => alert(errMsg(e)))
      .finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const decide = async (u, status) => {
    if (status === "rejected" && !confirm(`Reject ${u.name}?`)) return;
    try {
      await api.patch(`/users/${u._id}`, { status });
      load();
    } catch (e) { alert(errMsg(e)); }
  };

  return (
    <div className="card">
      <h3>Student registrations waiting for approval</h3>
      {loading ? <p className="muted">Loading...</p> : list.length === 0 ? (
        <p className="muted">No pending registrations.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>USN</th><th>Branch</th><th>Semester</th><th></th></tr></thead>
            <tbody>
              {list.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.usn || "-"}</td>
                  <td>{u.department?.code}</td>
                  <td>{ordinal(u.semester)}</td>
                  <td>
                    <button className="btn btn-primary" onClick={() => decide(u, "approved")}>Approve</button>{" "}
                    <button className="btn btn-danger" onClick={() => decide(u, "rejected")}>Reject</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
