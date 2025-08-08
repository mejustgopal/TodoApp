// App.jsx
import { useState, useEffect, useRef } from "react";
import Navbar from "./components/Navbar";
import { FaEdit } from "react-icons/fa";
import { AiFillDelete } from "react-icons/ai";
import { v4 as uuidv4 } from "uuid";
import { AnimatePresence, motion } from "framer-motion";
import "./App.css"; // import the CSS with .progress-bar stripes

function App() {
  const [todo, setTodo] = useState("");
  const [todos, setTodos] = useState([]);
  const [showFinished, setShowFinished] = useState(true);
  const [displayProgress, setDisplayProgress] = useState(0); // animated counter
  const isFirstLoad = useRef(true);

  // Load todos from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("todos");
    if (saved) setTodos(JSON.parse(saved));
  }, []);

  // Save todos to localStorage when they change, but skip immediate save on first mount
  useEffect(() => {
    if (isFirstLoad.current) {
      isFirstLoad.current = false;
      return;
    }
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  // Counters + progress
  const totalTodos = todos.length;
  const completedTodos = todos.filter((t) => t.isCompleted).length;
  const progress = totalTodos === 0 ? 0 : Math.round((completedTodos / totalTodos) * 100);

  // Animated numeric display using requestAnimationFrame
  useEffect(() => {
    let rafId;
    const start = displayProgress;
    const end = progress;
    const duration = 350; // ms
    let startTime = null;

    const step = (time) => {
      if (!startTime) startTime = time;
      const elapsed = time - startTime;
      const t = Math.min(1, elapsed / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3);
      const value = Math.round(start + (end - start) * eased);
      setDisplayProgress(value);
      if (t < 1) rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress]);

  // Get color class for the progress fill
  const getProgressColor = () => {
    if (progress < 30) return "bg-red-500";
    if (progress < 70) return "bg-yellow-400";
    return "bg-green-500";
  };

  // Handlers
  const toggleFinished = () => setShowFinished((s) => !s);

  const handleAdd = () => {
    if (todo.trim().length <= 3) return;
    const newTodo = { id: uuidv4(), todo: todo.trim(), isCompleted: false };
    setTodos((t) => [...t, newTodo]);
    setTodo("");
  };

  const handleChange = (e) => setTodo(e.target.value);

  const handleCheckbox = (id) => {
    setTodos((t) => t.map((item) => (item.id === id ? { ...item, isCompleted: !item.isCompleted } : item)));
  };

  const handleEdit = (id) => {
    const t = todos.find((x) => x.id === id);
    if (!t) return;
    setTodo(t.todo);
    setTodos((cur) => cur.filter((x) => x.id !== id));
  };

  const handleDelete = (id) => {
    setTodos((cur) => cur.filter((x) => x.id !== id));
  };

  const clearCompleted = () => {
    setTodos((cur) => cur.filter((x) => !x.isCompleted));
  };

  return (
    <>
      <Navbar />
      <div className="mx-3 md:container md:mx-auto my-5 rounded-xl p-5 bg-violet-100 min-h-[80vh] md:w-[35%]">
        <h1 className="font-bold text-center text-3xl">iTask - Manage your todos at one place</h1>

        {/* Add Todo */}
        <div className="addTodo my-5 flex flex-col gap-4">
          <h2 className="text-2xl font-bold">Add a Todo</h2>
          <div className="flex">
            <input
              onChange={handleChange}
              value={todo}
              type="text"
              className="w-full rounded-full px-5 py-1"
              placeholder="Enter your task..."
            />
            <button
              onClick={handleAdd}
              disabled={todo.trim().length <= 3}
              className="bg-violet-800 mx-2 rounded-full hover:bg-violet-950 disabled:bg-violet-500 p-4 py-2 text-sm font-bold text-white"
            >
              Save
            </button>
          </div>
        </div>

        {/* Show finished */}
        <div className="flex items-center gap-2 my-4">
          <input id="show" onChange={toggleFinished} type="checkbox" checked={showFinished} />
          <label htmlFor="show">Show Finished</label>
        </div>

        <div className="h-[1px] bg-black opacity-15 w-[90%] mx-auto my-2"></div>

        {/* Header: counters + clear */}
        <div className="flex items-center justify-between mb-2">
          <div>
            <h2 className="text-2xl font-bold">
              Your Todos
              <span className="text-sm font-normal text-gray-600 ml-2">
                ({totalTodos} total • {completedTodos} completed)
              </span>
            </h2>
            <div className="text-sm text-gray-600 mt-1">{displayProgress}% done</div>
          </div>

          {completedTodos > 0 && (
            <button onClick={clearCompleted} className="bg-red-600 hover:bg-red-800 px-3 py-1 rounded-md text-white text-sm font-bold">
              Clear Completed
            </button>
          )}
        </div>

        {/* Progress bar (wave-striped + color-coded) */}
        <div className="w-full bg-gray-300 rounded-full h-4 overflow-hidden mb-4">
          <div
            className={`${getProgressColor()} progress-bar h-4 transition-all duration-600 ease-out`}
            style={{ width: `${progress}%` }}
            aria-valuenow={progress}
            aria-valuemin="0"
            aria-valuemax="100"
          />
        </div>

        {/* Todos list with Framer Motion */}
        <div className="todos">
          {todos.length === 0 && (
            <motion.div className="m-5 text-center text-gray-600" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              No Todos to display
            </motion.div>
          )}

          <AnimatePresence>
            {todos
              .filter((item) => showFinished || !item.isCompleted)
              .map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -12, scale: 0.995 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 12, scale: 0.995 }}
                  transition={{ duration: 0.28 }}
                  className="todo flex my-3 justify-between items-center"
                >
                  <div className="flex gap-5 items-center">
                    <input onChange={() => handleCheckbox(item.id)} type="checkbox" checked={item.isCompleted} />
                    <div className={item.isCompleted ? "line-through text-gray-500" : ""}>{item.todo}</div>
                  </div>

                  <div className="buttons flex h-full">
                    <button onClick={() => handleEdit(item.id)} className="bg-violet-800 hover:bg-violet-950 p-2 py-1 text-sm font-bold text-white rounded-md mx-1">
                      <FaEdit />
                    </button>
                    <button onClick={() => handleDelete(item.id)} className="bg-violet-800 hover:bg-violet-950 p-2 py-1 text-sm font-bold text-white rounded-md mx-1">
                      <AiFillDelete />
                    </button>
                  </div>
                </motion.div>
              ))}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}

export default App;
