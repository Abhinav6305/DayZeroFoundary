import { useState, useEffect } from "react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "./firebase";
import { LockKeyhole } from "lucide-react";

interface Submission {
  id: string;
  name: string;
  email: string;
  role: string;
  affiliation: string;
  category: string;
  idea: string;
  castId: string;
  ip: string;
  createdAt: any;
}

export function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const adminPassword = import.meta.env.VITE_ADMIN_PASSWORD || "";

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword && password === adminPassword) {
      setIsAuthenticated(true);
      fetchSubmissions();
    } else {
      setError("Invalid password");
    }
  };

  const fetchSubmissions = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "submissions"), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      const data: Submission[] = [];
      querySnapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() } as Submission);
      });
      setSubmissions(data);
    } catch (err) {
      console.error("Error fetching submissions:", err);
      setError("Failed to fetch data. Ensure Firestore rules allow read access.");
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div style={{ minHeight: "100vh", background: "#131929", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
        <form onSubmit={handleLogin} style={{ background: "#F4EFE4", padding: "3rem", width: "100%", maxWidth: "400px", border: "1px solid rgba(168,130,44,0.4)" }}>
          <div style={{ textAlign: "center", marginBottom: "2rem" }}>
            <LockKeyhole size={32} color="#A8822C" style={{ marginBottom: "1rem" }} />
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", color: "#131929" }}>Admin Portal</h1>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.8rem", color: "#6A6355", marginTop: "0.5rem" }}>Restricted access</p>
          </div>
          
          <div style={{ marginBottom: "1.5rem" }}>
            <label style={{ display: "block", fontFamily: "'DM Sans', sans-serif", fontSize: "0.7rem", fontWeight: 500, letterSpacing: "0.15em", textTransform: "uppercase", color: "#6A6355", marginBottom: "0.5rem" }}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ width: "100%", background: "transparent", border: "none", borderBottom: "1px solid rgba(19,25,41,0.25)", padding: "0.5rem 0", fontFamily: "'DM Sans', sans-serif", fontSize: "1rem", color: "#131929", outline: "none" }}
              autoFocus
            />
          </div>

          {error && <div style={{ color: "#8B1A1A", fontFamily: "'DM Sans', sans-serif", fontSize: "0.75rem", marginBottom: "1.5rem" }}>{error}</div>}

          <button
            type="submit"
            style={{ width: "100%", background: "#131929", color: "#F4EFE4", padding: "0.8rem", border: "none", fontFamily: "'DM Sans', sans-serif", fontSize: "0.75rem", fontWeight: 500, letterSpacing: "0.15em", textTransform: "uppercase", cursor: "pointer", transition: "background 0.2s" }}
            onMouseEnter={(e) => e.currentTarget.style.background = "#1E2535"}
            onMouseLeave={(e) => e.currentTarget.style.background = "#131929"}
          >
            Authenticate
          </button>
        </form>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#F4EFE4", padding: "4rem 2rem", fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "3rem" }}>
          <div>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "2.5rem", color: "#131929", marginBottom: "0.5rem" }}>Idea Registry</h1>
            <p style={{ fontSize: "0.9rem", color: "#6A6355" }}>Secure administration panel for DayZeroFoundry</p>
          </div>
          <div style={{ display: "flex", gap: "1rem" }}>
            <button
              onClick={fetchSubmissions}
              style={{ padding: "0.6rem 1.2rem", background: "transparent", border: "1px solid #A8822C", color: "#A8822C", fontSize: "0.75rem", fontWeight: 500, letterSpacing: "0.1em", textTransform: "uppercase", cursor: "pointer" }}
            >
              Refresh
            </button>
            <button
              onClick={() => setIsAuthenticated(false)}
              style={{ padding: "0.6rem 1.2rem", background: "#131929", border: "none", color: "#F4EFE4", fontSize: "0.75rem", fontWeight: 500, letterSpacing: "0.1em", textTransform: "uppercase", cursor: "pointer" }}
            >
              Lock
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "4rem", color: "#6A6355" }}>Loading secure records...</div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", background: "#fff", boxShadow: "0 4px 20px rgba(19,25,41,0.05)" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid #131929", textAlign: "left", fontSize: "0.75rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "#131929" }}>
                  <th style={{ padding: "1.2rem 1rem" }}>Ref ID</th>
                  <th style={{ padding: "1.2rem 1rem" }}>Date</th>
                  <th style={{ padding: "1.2rem 1rem" }}>Submitter</th>
                  <th style={{ padding: "1.2rem 1rem" }}>Category</th>
                  <th style={{ padding: "1.2rem 1rem" }}>Organisation</th>
                  <th style={{ padding: "1.2rem 1rem" }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {submissions.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: "2rem", textAlign: "center", color: "#6A6355" }}>No submissions found.</td>
                  </tr>
                ) : (
                  submissions.map((sub) => (
                    <tr key={sub.id} style={{ borderBottom: "1px solid rgba(19,25,41,0.1)", fontSize: "0.85rem", color: "#3F3A30" }}>
                      <td style={{ padding: "1rem", fontFamily: "'Courier New', Courier, monospace", fontWeight: 600, color: "#A8822C" }}>{sub.castId}</td>
                      <td style={{ padding: "1rem" }}>
                        {sub.createdAt ? new Date(sub.createdAt.seconds * 1000).toLocaleDateString() : "—"}
                      </td>
                      <td style={{ padding: "1rem" }}>
                        <strong>{sub.name}</strong><br/>
                        <span style={{ fontSize: "0.75rem", color: "#6A6355" }}>{sub.email}</span>
                      </td>
                      <td style={{ padding: "1rem" }}>
                        <span style={{ background: "rgba(168,130,44,0.1)", padding: "0.3rem 0.6rem", borderRadius: "100px", fontSize: "0.7rem", fontWeight: 500, color: "#A8822C" }}>
                          {sub.category || "—"}
                        </span>
                      </td>
                      <td style={{ padding: "1rem" }}>
                        {sub.affiliation || "—"}<br/>
                        <span style={{ fontSize: "0.75rem", color: "#6A6355" }}>{sub.role}</span>
                      </td>
                      <td style={{ padding: "1rem", maxWidth: "300px" }}>
                        <div style={{ maxHeight: "100px", overflowY: "auto", padding: "0.5rem", background: "rgba(19,25,41,0.03)", fontSize: "0.75rem", whiteSpace: "pre-wrap" }}>
                          {sub.idea}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
