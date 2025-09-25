import { useEffect, useState } from "react";
import api from "../services/api";

export default function Notes() {
  const [notes, setNotes] = useState([]);      
  const [title, setTitle] = useState("");       
  const [text, setText] = useState("");         
  const [plan, setPlan] = useState("free");    
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role") || "member";

  // Redirect to login if no token
  useEffect(() => {
    if (!token) {
      window.location.href = "/login";
    }
  }, [token]);

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const res = await api.get("/notes"); // token auto-attached
      console.log("Fetched notes:", res.data);
      setNotes(res.data.notes || []);      
      setPlan(res.data.plan || "free");    
      setError("");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.msg || "Failed to fetch notes");
      setNotes([]);                        
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim() || !text.trim()) return;

    try {
      await api.post("/notes", { title, content: text });
      setTitle("");
      setText("");
      fetchNotes();
    } catch (err) {
      setError(err.response?.data?.msg || "Cannot create note");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/notes/${id}`);
      fetchNotes();
    } catch (err) {
      setError(err.response?.data?.msg || "Cannot delete note");
    }
  };

  const handleUpgrade = async () => {
    try {
      await api.post("/tenants/upgrade"); // adjust if needed
      setPlan("pro");
      fetchNotes();
    } catch (err) {
      setError(err.response?.data?.msg || "Upgrade failed");
    }
  };

  return (
    <div className="container">
      <h1>My Notes</h1>
      <p>Role: {role}</p>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {loading && <p>Loading notes...</p>}

      <form onSubmit={handleCreate} style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ display: "block", marginBottom: "5px" }}
        />
        <input
          type="text"
          placeholder="Content"
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={{ display: "block", marginBottom: "5px" }}
        />
        <button type="submit" disabled={!title.trim() || !text.trim()}>
          Add Note
        </button>
      </form>

      {notes.length > 0 ? (
        notes.map((note) => (
          <div
            key={note._id}
            className="note"
            style={{
              marginBottom: "10px",
              border: "1px solid #ccc",
              padding: "10px",
              borderRadius: "8px",
            }}
          >
            <h3 style={{ margin: "0 0 5px 0" }}>{note.title}</h3>
            <p style={{ margin: 0 }}>{note.content}</p>
            <button
              style={{ marginTop: "5px", cursor: "pointer" }}
              onClick={() => handleDelete(note._id)}
            >
              Delete
            </button>
          </div>
        ))
      ) : (
        <p>No notes yet</p>
      )}

      {/* Upgrade button */}
      {plan === "free" && notes.length >= 3 && role === "admin" && (
        <button
          onClick={handleUpgrade}
          style={{
            marginTop: "20px",
            background: "orange",
            color: "white",
            padding: "10px 20px",
            borderRadius: "8px",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          Upgrade to Pro
        </button>
      )}

      {/* Pro plan message */}
      {plan === "pro" && (
        <p
          style={{
            marginTop: "20px",
            color: "green",
            fontWeight: "bold",
            fontSize: "16px",
          }}
        >
          Pro Plan: Unlimited notes
        </p>
      )}

      {/* Logout button */}
      <button
        style={{ marginTop: "20px", cursor: "pointer" }}
        onClick={() => {
          localStorage.clear();
          window.location.href = "/login";
        }}
      >
        Logout
      </button>
    </div>
  );
}
