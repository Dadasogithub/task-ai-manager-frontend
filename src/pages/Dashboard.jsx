import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import AiGuide from "./AiGuide"; // adjust import path if needed
import "./Dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState({ title: "", description: "" });
  const [editId, setEditId] = useState(null);

  // AI states
  const [selectedTask, setSelectedTask] = useState(null);
  const [aiOutput, setAiOutput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    if (!user) {
      navigate("/");
    } else {
      fetchTasks();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await axios.get(
        `http://localhost:8080/api/tasks/user/${user.userId}`
      );
      setTasks(res.data);
    } catch (err) {
      console.error("Error fetching tasks:", err);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await axios.put(`http://localhost:8080/api/tasks/${editId}`, form);
      } else {
        await axios.post(
          `http://localhost:8080/api/tasks/add/${user.userId}`,
          form
        );
      }
      setForm({ title: "", description: "" });
      setEditId(null);
      fetchTasks();
    } catch (err) {
      console.error("Error saving task:", err);
    }
  };

  const handleEdit = (task) => {
    setEditId(task.id);
    setForm({ title: task.title, description: task.description });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      await axios.delete(`http://localhost:8080/api/tasks/${id}`);
      fetchTasks();
      // If deleted task was selected for AI, clear panel
      if (selectedTask?.id === id) {
        setSelectedTask(null);
        setAiOutput("");
      }
    } catch (err) {
      console.error("Error deleting task:", err);
    }
  };

  // ---------- AI Guide: call backend GET endpoint ----------
  const handleAIGuideClick = async (task) => {
    setSelectedTask(task);
    setAiOutput("");
    setAiError("");
    setAiLoading(true);

    try {
      const res = await axios.get(
        `http://localhost:8080/api/ai/guide/${task.id}`
      );
      // backend returns { "guide": "<text>" } per your controller
      const guide = res.data?.guide ?? res.data;
      setAiOutput(guide);
    } catch (err) {
      console.error("AI Guide error:", err);
      // If backend requires auth, you can attach token in headers (optional)
      // Example for token usage:
      // const token = localStorage.getItem("token");
      // axios.get(url, { headers: { Authorization: `Bearer ${token}` } })
      setAiError(
        err.response?.data || err.message || "Failed to fetch AI guide."
      );
      setAiOutput("");
    } finally {
      setAiLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="dashboard-wrapper">
      <div className="task-list-section">
        <div className="dashboard-header">
          <h1>Welcome, {user?.username}</h1>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>

        <form onSubmit={handleSubmit} className="task-form">
          <input
            name="title"
            placeholder="Task title"
            value={form.title}
            onChange={handleChange}
            required
          />
          <input
            name="description"
            placeholder="Task description"
            value={form.description}
            onChange={handleChange}
            required
          />
          <button type="submit">{editId ? "Update Task" : "Add Task"}</button>
        </form>

        <ul className="task-list">
          {tasks.map((t) => (
            <li key={t.id} className="task-item">
              <div className="task-main">
                <div>
                  <strong>{t.title}</strong> — {t.description}
                  {t.deadline && <div className="deadline">Deadline: {t.deadline}</div>}
                </div>
                <div className="task-actions">
                  <button onClick={() => handleEdit(t)}>Edit</button>
                  <button onClick={() => handleDelete(t.id)}>Delete</button>
                  <button onClick={() => handleAIGuideClick(t)}>AI Guide</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="ai-guide-section">
        <AiGuide
          selectedTask={selectedTask}
          aiOutput={aiOutput}
          loading={aiLoading}
          error={aiError}
        />
      </div>
    </div>
  );
}
