
import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";
import Auth from "./Auth";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const API = `${API_BASE_URL}/api/tasks`;

function App() {
  const [tasks, setTasks] = useState([]);
  const [activePage, setActivePage] = useState("dashboard");
  const [editName, setEditName] = useState(false);

  // Authentication states
  const [token, setToken] = useState(
    localStorage.getItem("token")
  );

  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user") || "null")
  );

  const [newName, setNewName] = useState(user?.name || "");

  // Notification states
  const [showNotifications, setShowNotifications] = useState(false);

  // Create task states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(false);

  // Search and filter states
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  // Edit task states
  const [editingTask, setEditingTask] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPriority, setEditPriority] = useState("Medium");
  const [editDueDate, setEditDueDate] = useState("");

  // Handle successful login
  const handleLogin = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    setToken(data.token);
    setUser(data.user);
    setNewName(data.user?.name || "");
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
    setTasks([]);
  };

  // Fetch all tasks
  const fetchTasks = async () => {
    try {
      const response = await axios.get(API);
      setTasks(response.data);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  // Authentication effect
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] =
        `Bearer ${token}`;

      fetchTasks();
    } else {
      delete axios.defaults.headers.common["Authorization"];
      setTasks([]);
    }
  }, [token]);

  // Date calculations
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const nextSevenDays = new Date(today);
  nextSevenDays.setDate(today.getDate() + 7);

  // Check overdue task
  const isOverdue = (task) => {
    if (!task.dueDate || task.status === "Completed") {
      return false;
    }

    const deadline = new Date(task.dueDate);
    deadline.setHours(0, 0, 0, 0);

    return deadline < today;
  };

  // Upcoming tasks
  const upcomingTasks = tasks
    .filter((task) => {
      if (!task.dueDate || task.status === "Completed") {
        return false;
      }

      const deadline = new Date(task.dueDate);
      deadline.setHours(0, 0, 0, 0);

      return deadline >= today && deadline <= nextSevenDays;
    })
    .sort(
      (a, b) => new Date(a.dueDate) - new Date(b.dueDate)
    );

  // Overdue tasks
  const overdueTasks = tasks.filter((task) => isOverdue(task));

  // Notifications
  const notifications = [
    ...overdueTasks.map((task) => ({
      ...task,
      notificationType: "Overdue",
    })),
    ...upcomingTasks.map((task) => ({
      ...task,
      notificationType: "Upcoming",
    })),
  ];

  // Create a new task
  const addTask = async (e) => {
    e.preventDefault();

    if (!title.trim()) return;

    try {
      setLoading(true);

      await axios.post(API, {
        title,
        description,
        priority,
        dueDate: dueDate || null,
        status: "Pending",
      });

      setTitle("");
      setDescription("");
      setPriority("Medium");
      setDueDate("");

      await fetchTasks();
    } catch (error) {
      console.error("Error adding task:", error);
      alert("Could not add task");
    } finally {
      setLoading(false);
    }
  };

  // Update task status
  const updateTask = async (id, status) => {
    try {
      await axios.put(`${API}/${id}`, { status });
      await fetchTasks();
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  // Delete task
  const deleteTask = async (id) => {
    try {
      await axios.delete(`${API}/${id}`);
      await fetchTasks();
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  // Start editing
  const startEdit = (task) => {
    setEditingTask(task._id);
    setEditTitle(task.title);
    setEditDescription(task.description || "");
    setEditPriority(task.priority || "Medium");

    setEditDueDate(
      task.dueDate
        ? new Date(task.dueDate).toISOString().split("T")[0]
        : ""
    );
  };

  // Save edited task
  const saveEdit = async (id) => {
    if (!editTitle.trim()) {
      alert("Task title is required");
      return;
    }

    try {
      await axios.put(`${API}/${id}`, {
        title: editTitle,
        description: editDescription,
        priority: editPriority,
        dueDate: editDueDate || null,
      });

      setEditingTask(null);
      await fetchTasks();
    } catch (error) {
      console.error("Error editing task:", error);
      alert("Could not update task");
    }
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingTask(null);
  };

  // Dashboard statistics
  const completed = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pending = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const inProgress = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  // Search and filter
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" ||
      task.status === filter ||
      (filter === "High Priority" && task.priority === "High");

    return matchesSearch && matchesFilter;
  });

  // Format date
  const formatDate = (date) => {
    if (!date) return "No deadline";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Show login page
  if (!token) {
    return <Auth onLogin={handleLogin} />;
  }

  // Settings page
 
if (activePage === "settings") {
  return (
    <div className="settings-page">
      <h2>Profile Settings</h2>

      <div className="profile-form">
        <label>Full Name</label>
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Enter your name"
        />

        <label>Email Address</label>
        <input
          type="email"
          value={user?.email || ""}
          disabled
        />

       
<button
  onClick={async () => {
    try {
      const response = await axios.put(
        `${API_BASE_URL}/api/auth/profile`,
        { name: newName },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const updatedUser = response.data.user;

      setUser(updatedUser);
      setNewName(updatedUser.name);

      localStorage.setItem(
        "user",
        JSON.stringify(updatedUser)
      );

      alert("Profile updated successfully!");

    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Failed to update profile"
      );
    }
  }}
>
  Save Changes
</button>

      </div>

      <button onClick={() => setActivePage("dashboard")}>
        Back to Dashboard
      </button>
    </div>
  );
}


  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">

        <h2 className="logo">
          Frigga<span>Cloud.</span>
        </h2>

        <p className="menu-title">WORKSPACE</p>

        <div className="menu active">▦ Dashboard</div>
        <div className="menu">☑ My Tasks</div>

        <div
          className="menu"
          onClick={() => setActivePage("settings")}
        >
          ⚙ Settings
        </div>

        <div className="sidebar-bottom">
          <div className="profile profile-avatar">
  {user?.name
    ? user.name.split(" ").map(word => word[0]).join("").slice(0, 2).toUpperCase()
    : "U"}
</div>
          <div>
            <strong>{user?.name || "My Workspace"}</strong>
            <p>{user?.email || "Personal Account"}</p>
          </div>
        </div>

      </aside>

      {/* Main Dashboard */}
      <main className="main">

        {/* Topbar */}
        <header className="topbar">

          <div>
            <p className="welcome">WORKSPACE / OVERVIEW</p>
            <h1>Dashboard</h1>
          </div>

          <div className="topbar-actions">

            {/* Notification Bell */}
            <div className="notification-wrapper">

              <button
                className="notification-bell"
                onClick={() =>
                  setShowNotifications(!showNotifications)
                }
                aria-label="Notifications"
              >
                🔔

                {notifications.length > 0 && (
                  <span className="notification-count">
                    {notifications.length}
                  </span>
                )}

              </button>

              {/* Notification Panel */}
              {showNotifications && (
                <div className="notification-panel">

                  <div className="notification-header">
                    <h3>Notifications</h3>

                    <button
                      onClick={() => setShowNotifications(false)}
                    >
                      ✕
                    </button>
                  </div>

                  {notifications.length === 0 ? (
                    <div className="empty">
                      <h3>All caught up!</h3>
                      <p>No upcoming or overdue tasks.</p>
                    </div>
                  ) : (
                    notifications.map((task) => (
                      <div
                        className="notification-item"
                        key={task._id}
                      >
                        <strong>{task.title}</strong>

                        <p>
                          {task.notificationType === "Overdue"
                            ? "This task is overdue!"
                            : "Upcoming deadline approaching."}
                        </p>

                        <span
                          className={
                            task.notificationType === "Overdue"
                              ? "notification-overdue"
                              : "notification-upcoming"
                          }
                        >
                          {task.notificationType}
                        </span>

                        <p>Due: {formatDate(task.dueDate)}</p>
                      </div>
                    ))
                  )}

                </div>
              )}

            </div>

            <div className="user-avatar">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>

          </div>

        </header>

        {/* Statistics */}
        <section className="stats">

          <div className="stat-card">
            <p>Total Tasks</p>
            <h2>{tasks.length}</h2>
            <span>All your tasks</span>
          </div>

          <div className="stat-card">
            <p>Pending Tasks</p>
            <h2>{pending}</h2>
            <span>Tasks waiting to start</span>
          </div>

          <div className="stat-card">
            <p>In Progress</p>
            <h2>{inProgress}</h2>
            <span>Currently working</span>
          </div>

          <div className="stat-card">
            <p>Completed Tasks</p>
            <h2>{completed}</h2>
            <span>Successfully completed</span>
          </div>

        </section>

        {/* Upcoming Deadlines */}
        <section className="task-list upcoming-section">
                
          <h2>Upcoming Deadlines</h2>

          <p className="subtitle">
            Tasks due within the next 7 days.
          </p>

          {upcomingTasks.length === 0 ? (
            <div className="empty">
              <h3>No upcoming deadlines</h3>
              <p>You have no tasks due in the next 7 days.</p>
            </div>
          ) : (
            upcomingTasks.map((task) => (
              <div className="task-item" key={task._id}>

                <div className="task-info">
                  <h3>{task.title}</h3>
                  <p>{task.description}</p>

                  <span
                    className={`priority ${
                      (task.priority || "Medium").toLowerCase()
                    }`}
                  >
                    {task.priority || "Medium"} Priority
                  </span>

                  <p className="due-date">
                    Due: {formatDate(task.dueDate)}
                  </p>
                </div>

                <div className="actions">
                  <span className="status pending">
                    {task.status}
                  </span>
                </div>

              </div>
            ))
          )}

        </section>

        {/* Overdue Tasks */}
        {overdueTasks.length > 0 && (
          <section className="task-list overdue-section">

            <h2>Overdue Tasks</h2>

            <p className="subtitle">
              These tasks have passed their deadlines.
            </p>

            {overdueTasks.map((task) => (
              <div className="task-item" key={task._id}>

                <div className="task-info">
                  <h3>{task.title}</h3>

                  <p className="due-date overdue">
                    Due: {formatDate(task.dueDate)} - OVERDUE
                  </p>
                </div>

              </div>
            ))}

          </section>
        )}

        {/* Main Content */}
        <section className="content">

          {/* Create Task */}
          <div className="task-form">

            <h2>Create New Task</h2>

            <p className="subtitle">
              Add a task to your workspace.
            </p>

            <form onSubmit={addTask}>

              <label>Task Title</label>

              <input
                type="text"
                placeholder="Enter task title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <label>Description</label>

              <textarea
                placeholder="Enter task description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <label>Task Priority</label>

              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>

              <label>Due Date</label>

              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />

              <button type="submit" disabled={loading}>
                {loading ? "Adding..." : "+ Create Task"}
              </button>

            </form>

          </div>

          {/* My Tasks */}
          <div className="task-list">

            <h2>My Tasks</h2>

            <p className="subtitle">
              Manage your daily activities.
            </p>

            <input
              type="text"
              placeholder="Search tasks by title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="filter-select"
            >
              <option value="All">All Tasks</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="High Priority">High Priority</option>
            </select>

            {filteredTasks.length === 0 ? (
              <div className="empty">
                <h3>No tasks found</h3>
                <p>Try another search or filter.</p>
              </div>
            ) : (
              filteredTasks.map((task) => (
                <div className="task-item" key={task._id}>

                  <div className="task-info">

                    {editingTask === task._id ? (
                      <div className="edit-form">

                        <label>Task Title</label>

                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) =>
                            setEditTitle(e.target.value)
                          }
                        />

                        <label>Description</label>

                        <textarea
                          value={editDescription}
                          onChange={(e) =>
                            setEditDescription(e.target.value)
                          }
                        />

                        <label>Priority</label>

                        <select
                          value={editPriority}
                          onChange={(e) =>
                            setEditPriority(e.target.value)
                          }
                        >
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                        </select>

                        <label>Due Date</label>

                        <input
                          type="date"
                          value={editDueDate}
                          onChange={(e) =>
                            setEditDueDate(e.target.value)
                          }
                        />

                        <button
                          className="save-btn"
                          onClick={() => saveEdit(task._id)}
                        >
                          Save Changes
                        </button>

                        <button
                          className="cancel-btn"
                          onClick={cancelEdit}
                        >
                          Cancel
                        </button>

                      </div>
                    ) : (
                      <>
                        <h3>{task.title}</h3>

                        <p>{task.description}</p>

                        <span
                          className={`priority ${
                            (task.priority || "Medium").toLowerCase()
                          }`}
                        >
                          {task.priority || "Medium"} Priority
                        </span>

                        <span
                          className={`status ${
                            task.status.toLowerCase().replace(" ", "-")
                          }`}
                        >
                          {task.status}
                        </span>

                        <p
                          className={`due-date ${
                            isOverdue(task) ? "overdue" : ""
                          }`}
                        >
                          Due: {formatDate(task.dueDate)}
                          {isOverdue(task) && " - OVERDUE"}
                        </p>
                      </>
                    )}

                  </div>

                  {editingTask !== task._id && (
                    <div className="actions">

                      <button
                        className="edit-btn"
                        onClick={() => startEdit(task)}
                      >
                        Edit
                      </button>

                      <select
                        value={task.status}
                        onChange={(e) =>
                          updateTask(task._id, e.target.value)
                        }
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>

                      <button
                        className="delete-btn"
                        onClick={() => deleteTask(task._id)}
                      >
                        Delete
                      </button>

                    </div>
                  )}

                </div>
              ))
            )}

          </div>

        </section>

      </main>

    </div>
  );
}

export default App;
