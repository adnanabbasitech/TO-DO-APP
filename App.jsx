 import { useEffect, useState } from "react";
import "./App.css";

function App() {
  // ✅ persistent state (NO LOSS ON REFRESH)
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem("tasks");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [task, setTask] = useState("");
  const [reminder, setReminder] = useState("");
  const [editId, setEditId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [dragId, setDragId] = useState(null);

  // 💾 SAVE
  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  // ⏰ REMINDER (alert version)
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date().toTimeString().slice(0, 5);

      tasks.forEach((t) => {
        if (t.reminder === now && !t.completed) {
          alert("⏰ Reminder: " + t.text);
        }
      });
    }, 30000);

    return () => clearInterval(interval);
  }, [tasks]);

  // ➕ ADD / UPDATE
  const addTask = () => {
    if (task.trim() === "") return;

    if (editId !== null) {
      setTasks(
        tasks.map((t) =>
          t.id === editId
            ? { ...t, text: task, reminder }
            : t
        )
      );
      setEditId(null);
    } else {
      setTasks([
        ...tasks,
        {
          id: Date.now(),
          text: task,
          completed: false,
          reminder,
        },
      ]);
    }

    setTask("");
    setReminder("");
  };

  // ❌ DELETE
  const deleteTask = (id) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  // ✏️ EDIT
  const editTask = (id) => {
    const found = tasks.find((t) => t.id === id);
    setTask(found.text);
    setReminder(found.reminder || "");
    setEditId(id);
  };

  // ✔️ COMPLETE / UNDO (FIXED)
  const toggleComplete = (id) => {
    setTasks(
      tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      )
    );
  };

  // 🎯 FILTER
  const filteredTasks = tasks.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  // 🟡 DRAG START (FIXED)
  const handleDragStart = (id) => {
    setDragId(id);
  };

  // 🟢 DROP (FIXED)
  const handleDrop = (id) => {
    const fromIndex = tasks.findIndex((t) => t.id === dragId);
    const toIndex = tasks.findIndex((t) => t.id === id);

    const updated = [...tasks];
    const draggedItem = updated[fromIndex];

    updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, draggedItem);

    setTasks(updated);
    setDragId(null);
  };

  return (
    <div className="container">
      <div className="card">

        <h1 className="title">manage daily tasks</h1>

        {/* TASK INPUT */}
        <input
          className="input"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTask()}
          placeholder="Enter task..."
        />

        {/* REMINDER + BUTTON */}
        <div className="reminder-row">

          <input
            type="time"
            value={reminder}
            onChange={(e) => setReminder(e.target.value)}
            className="reminder-input"
          />

          <button className="add-btn" onClick={addTask}>
            {editId !== null ? "Update" : "Add Task"}
          </button>

        </div>

        {/* FILTER */}
        <div className="filter-container">
          <button
            className={`filter-btn ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All
          </button>

          <button
            className={`filter-btn ${filter === "active" ? "active" : ""}`}
            onClick={() => setFilter("active")}
          >
            Active
          </button>

          <button
            className={`filter-btn ${filter === "completed" ? "active" : ""}`}
            onClick={() => setFilter("completed")}
          >
            Completed
          </button>
        </div>

        {/* LIST */}
        <ul className="list">
          {filteredTasks.map((t) => (
            <li
              key={t.id}
              className="list-item"
              draggable
              onDragStart={() => handleDragStart(t.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(t.id)}
            >
              <div style={{ flex: 1 }}>
                <span
                  style={{
                    textDecoration: t.completed
                      ? "line-through"
                      : "none",
                    color: t.completed ? "gray" : "black",
                  }}
                >
                  {t.text}
                </span>

                {t.reminder && (
                  <div className="rem-time">
                    ⏰ {t.reminder}
                  </div>
                )}
              </div>

              <div>
                <button
                  className="add-btn"
                  onClick={() => toggleComplete(t.id)}
                >
                  {t.completed ? "✔ Completed" : "✔ Done"}
                </button>

                <button
                  className="add-btn"
                  onClick={() => editTask(t.id)}
                  style={{ marginLeft: "5px" }}
                >
                  ✏️
                </button>

                <button
                  className="delete-btn"
                  onClick={() => deleteTask(t.id)}
                  style={{ marginLeft: "5px" }}
                >
                  ❌
                </button>
              </div>
            </li>
          ))}
        </ul>

      </div>
    </div>
  );
}

export default App;