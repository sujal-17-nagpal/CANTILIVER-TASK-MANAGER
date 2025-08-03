import React, { useState } from "react";
import { useAuth } from "./context/AuthContext";
import { useFirestore } from "./context/FirestoreContext";
import Modal from "./components/Modal";

// AuthScreen: Login/Register
const AuthScreen = () => {
  const { register, login, authError } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [isRegistering, setIsRegistering] = useState(false);
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess("");
    try {
      if (isRegistering) {
        await register(form.email, form.password);
        setSuccess("Welcome! Registration successful.");
        setForm({ email: "", password: "" });
      } else {
        await login(form.email, form.password);
        setSuccess("Login successful!");
        setForm({ email: "", password: "" });
      }
    } catch {}
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-bl from-sky-50 to-amber-50">
      <section className="bg-white/95 p-7 rounded-2xl border border-amber-400 shadow-[0_1px_40px_rgba(246,205,97,0.22)] w-full max-w-sm">
        <h1 className="text-2xl font-bold text-amber-800 mb-5 text-center tracking-tight">
          TaskMate {isRegistering ? "Sign Up" : "Sign In"}
        </h1>
        {(authError || success) && (
          <div
            className={`mb-3 py-2 px-3 rounded ${
              authError
                ? "bg-rose-50 border border-rose-400 text-rose-700"
                : "bg-lime-50 border border-lime-400 text-green-800"
            } text-sm text-center leading-5`}
            tabIndex={-1}
          >
            {authError || success}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-amber-700 text-xs font-medium uppercase">Email</span>
            <input
              type="email"
              name="email"
              autoComplete="username"
              className="block mt-1 w-full ring-1 ring-amber-300 rounded px-4 py-2 bg-white/60 focus:outline-none focus:ring-2 focus:ring-amber-400 font-sans text-base transition"
              value={form.email}
              onChange={handleChange}
              required
              placeholder="Your email"
            />
          </label>
          <label className="block">
            <span className="text-amber-700 text-xs font-medium uppercase">Password</span>
            <input
              type="password"
              name="password"
              autoComplete={isRegistering ? "new-password" : "current-password"}
              className="block mt-1 w-full ring-1 ring-amber-300 rounded px-4 py-2 bg-white/60 focus:outline-none focus:ring-2 focus:ring-amber-400 font-sans text-base transition"
              value={form.password}
              onChange={handleChange}
              required
              placeholder="Password"
            />
          </label>
          <button
            type="submit"
            className="w-full bg-amber-600 hover:bg-amber-700 text-white py-2.5 rounded-lg font-semibold tracking-wide shadow transition"
          >
            {isRegistering ? "Register" : "Log In"}
          </button>
        </form>
        <div className="mt-5 text-center">
          <button
            className="text-amber-700 font-medium hover:underline text-sm"
            onClick={() => setIsRegistering((v) => !v)}
          >
            {isRegistering ? "Already have an account? Log In" : "No account yet? Register"}
          </button>
        </div>
      </section>
    </main>
  );
};

// TaskManager: Main App
const TaskManager = () => {
  const { currentUser, logout } = useAuth();
  const { tasks, firestoreError, addTask, updateTask, deleteTask } = useFirestore();
  const [draft, setDraft] = useState("");
  const [editId, setEditId] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [filter, setFilter] = useState("all"); // 'all', 'completed', 'active'
  const [sort, setSort] = useState("latest"); // 'latest', 'oldest', 'az'
  const [modal, setModal] = useState({ show: false, message: "", type: "" });

  // --- HANDLERS ---
  const handleAdd = async (e) => {
    e.preventDefault();
    if (!draft.trim()) return setModal({
      show: true, message: "Please type a task title before adding.", type: "info"
    });
    try {
      await addTask(draft.trim());
      setDraft("");
      setModal({ show: true, message: "Task added!", type: "info" });
    } catch (e) {
      setModal({ show: true, message: "Problem adding task.", type: "error" });
    }
  };
  const handleDelete = async (id) => {
    try {
      await deleteTask(id);
      setModal({ show: true, message: "Task deleted.", type: "info" });
    } catch {
      setModal({ show: true, message: "Could not delete task.", type: "error" });
    }
  };
  const handleToggle = async (t) => {
    try {
      await updateTask(t.id, { completed: !t.completed });
    } catch {
      setModal({ show: true, message: "Could not update status.", type: "error" });
    }
  };
  const startEdit = (t) => {
    setEditId(t.id);
    setEditValue(t.title);
  };
  const doEdit = async (id) => {
    if (!editValue.trim()) return setModal({
      show: true, message: "Task title cannot be empty.", type: "info"
    });
    try {
      await updateTask(id, { title: editValue });
      setEditId(null);
      setEditValue("");
      setModal({ show: true, message: "Task updated.", type: "info" });
    } catch {
      setModal({ show: true, message: "Problem updating task.", type: "error" });
    }
  };

  // --- FILTER & SORT ---
  const filtered = tasks.filter((t) =>
    filter === "all" ? true : filter === "completed" ? t.completed : !t.completed
  );
  const sorted = [...filtered].sort((a, b) => {
    if (sort === "latest") return b.createdAt?.toDate?.() - a.createdAt?.toDate?.();
    if (sort === "oldest") return a.createdAt?.toDate?.() - b.createdAt?.toDate?.();
    if (sort === "az") return a.title.localeCompare(b.title);
    return 0;
  });

  return (
    <div className="min-h-screen bg-[#FFF8EE] font-inter px-2">
      <main className="mx-auto max-w-2xl bg-white shadow-lg rounded-3xl mt-14 mb-8 py-8 px-4 border border-amber-200">
        {/* HEADER */}
        <header className="flex flex-col sm:flex-row gap-5 justify-between items-center mb-4 border-b pb-4">
          <div className="text-center sm:text-left">
            <h2 className="text-3xl font-extrabold text-amber-900 mb-1">TaskMate</h2>
            <p className="text-md text-amber-700 font-medium">
              One List. Total Focus.
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className="text-amber-600 font-semibold">
              {currentUser?.email ?? "User"}
            </span>
            <button className="transition mt-1 text-white bg-amber-500 hover:bg-amber-600 font-bold py-2 px-6 rounded-xl shadow"
              onClick={logout}>Log Out</button>
          </div>
        </header>

        {firestoreError && (
          <div className="mb-5 bg-rose-50 border border-rose-300 text-rose-700 p-3 rounded text-sm">
            {firestoreError}
          </div>
        )}

        {/* ADD TASK */}
        <form className="flex flex-col sm:flex-row gap-3 mb-7" onSubmit={handleAdd}>
          <input
            placeholder="Your next mission…"
            className="rounded-xl px-5 py-2 border border-amber-200 focus:ring-2 focus:ring-amber-400 text-lg bg-neutral-50"
            value={draft}
            onChange={e => setDraft(e.target.value)}
          />
          <button type="submit"
            className="bg-green-700 hover:bg-green-800 text-white font-bold text-lg px-7 py-2 rounded-xl shadow"
          >Add</button>
        </form>

        {/* FILTER & SORT */}
        <section className="flex flex-wrap sm:flex-nowrap gap-4 justify-between items-center mb-6">
          <div className="flex gap-2">
            {["all", "active", "completed"].map(ft => (
              <button
                key={ft}
                onClick={() => setFilter(ft)}
                className={`px-3 py-1.5 font-medium rounded-full border transition
                  ${filter === ft
                    ? "border-amber-400 bg-amber-50 text-amber-800"
                    : "border-gray-200 bg-gray-100 text-gray-700 hover:bg-neutral-200"}`}
              >
                {ft === "all" ? "All" : ft === "active" ? "Active" : "Done"}
              </button>
            ))}
          </div>
          <select value={sort} onChange={e => setSort(e.target.value)}
            className="rounded border border-amber-300 bg-white px-3 py-1 font-medium text-amber-900 outline-none transition"
          >
            <option value="latest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="az">A–Z</option>
          </select>
        </section>

        {/* TASKS */}
        <ul className="space-y-3">
          {sorted.length === 0 ? (
            <li className="text-amber-600 text-center py-9 font-semibold text-lg">
              No tasks yet! Celebrate the calm or add your first action ✨
            </li>
          ) : sorted.map(task => (
            <li
              key={task.id}
              className={`group flex items-center justify-between bg-neutral-50 border border-amber-100
                rounded-xl px-4 py-3 shadow-sm hover:bg-amber-50 transition`}
            >
              <div className="flex-grow flex items-center gap-3">
                <button
                  title={task.completed ? "Mark as active" : "Mark as completed"}
                  className={`w-6 h-6 rounded border-2 border-amber-300 mr-1 flex items-center justify-center
                    transition shrink-0
                    ${task.completed ? "bg-green-400 border-green-400" : "bg-white"}
                    hover:scale-110`}
                  onClick={() => handleToggle(task)}
                >
                  {task.completed && (
                    <span className="block w-3 h-3 bg-white rounded-full"></span>
                  )}
                </button>
                {editId === task.id ? (
                  <input
                    className="flex-1 border border-amber-200 rounded-lg px-3 py-0.5 ml-2 text-lg focus:ring-2 focus:ring-amber-400"
                    value={editValue}
                    onChange={e => setEditValue(e.target.value)}
                    autoFocus
                  />
                ) : (
                  <span className={`flex-grow font-medium text-lg ${task.completed ? "line-through text-gray-400" : "text-amber-950"}`}>
                    {task.title}
                  </span>
                )}
              </div>
              <div className="flex gap-2 pl-3">
                {editId === task.id ? (
                  <>
                    <button
                      title="Save"
                      className="rounded text-white bg-blue-500 px-3 py-1 font-semibold hover:bg-blue-600 text-sm"
                      onClick={() => doEdit(task.id)}
                    >Save</button>
                    <button
                      title="Cancel"
                      className="rounded text-white bg-gray-400 px-3 py-1 font-semibold hover:bg-gray-600 text-sm"
                      onClick={() => { setEditId(null); setEditValue(""); }}
                    >Cancel</button>
                  </>
                ) : (
                  <>
                    <button
                      title="Edit"
                      className="rounded text-amber-700 bg-amber-100 px-3 py-1 font-semibold hover:bg-amber-200 text-sm"
                      onClick={() => startEdit(task)}
                    >Edit</button>
                    <button
                      title="Delete"
                      className="rounded text-white bg-rose-500 px-3 py-1 font-semibold hover:bg-rose-700 text-sm"
                      onClick={() => handleDelete(task.id)}
                    >Delete</button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>

        <footer className="mt-8 pt-5 border-t text-center text-amber-700 text-xs">
          User ID: <span className="font-mono">{currentUser?.uid ?? "N/A"}</span>
        </footer>
      </main>

      {/* Modal Overlay */}
      <Modal show={modal.show} message={modal.message} type={modal.type} onClose={() => setModal({ show: false, message: "", type: "" })} />
    </div>
  );
};

export default function App() {
  const { currentUser, loadingAuth } = useAuth();

  if (loadingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-yellow-50 to-white">
        <div className="text-lg text-amber-700 font-semibold">Checking session…</div>
      </div>
    );
  }

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&display=swap"
        rel="stylesheet"
      />
      <style>
        {`
          body { font-family: 'Inter', sans-serif;}
        `}
      </style>
      {currentUser && currentUser.uid ? <TaskManager /> : <AuthScreen />}
    </>
  );
}
