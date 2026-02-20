import { Routes, Route, useNavigate, useLocation } from "react-router-dom"
import { useEffect, useState } from "react"
import { supabase } from "./supabase"

import LandingPage from "./pages/LandingPage"
import Login from "./pages/Login"
import Signup from "./pages/Signup"
import Profile from "./pages/Profile"
import Teams from "./pages/Teams"
import TeamChat from "./pages/TeamChat"
import RaiseDoubt from "./pages/RaiseDoubt"
import QueryStatus from "./pages/QueryStatus"
import TeacherDoubts from "./pages/TeacherDoubts"
import SolutionFeedback from "./pages/SolutionFeedback"
import StudentDashboard from "./pages/StudentDashboard"
import TeacherDashboard from "./pages/TeacherDashboard"
import HOD from "./pages/HOD"

function App() {
  const [user, setUser] = useState(null)
  const [role, setRole] = useState(null)
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("darkMode") === "true"
  )

  const navigate = useNavigate()
  const location = useLocation()

  const isDashboard = location.pathname === "/"
  const showHeader =
    user &&
    location.pathname !== "/login" &&
    location.pathname !== "/signup"

  useEffect(() => {
    init()

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user || null)
        if (session?.user) getRole(session.user.id)
        else setRole(null)
      }
    )

    return () => {
      listener.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("darkMode", darkMode)

    if (darkMode) {
      document.body.classList.add("dark-mode")
      document.body.classList.remove("light-mode")
    } else {
      document.body.classList.add("light-mode")
      document.body.classList.remove("dark-mode")
    }
  }, [darkMode])

  const init = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    setUser(user)
    if (user) getRole(user.id)
  }

  const getRole = async (userId) => {
    const { data } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .single()
    if (data) setRole(data.role)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setRole(null)
    navigate("/login")
  }

  return (
    <>
      {showHeader && (
        <div className="top-header">
          {/* Left Logo */}
          <div
            className="app-logo"
            onClick={() => navigate("/")}
          >
            EduResolve
          </div>

          {/* Right Side */}
          <div className="header-right">

            {!isDashboard && (
              <button
                className="header-btn"
                onClick={() => navigate("/teams")}
              >
                Teams
              </button>
            )}

            <button
              className="header-btn"
              onClick={() => navigate("/profile")}
            >
              Profile
            </button>

            <button
              className="header-btn"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? "☀️" : "🌙"}
            </button>

            <button
              className="logout-btn"
              onClick={handleLogout}
            >
              Logout
            </button>

          </div>
        </div>
      )}

      <Routes>
        <Route
          path="/"
          element={
            user
              ? (
                  role === "student" ? <StudentDashboard /> :
                  role === "teacher" ? <TeacherDashboard /> :
                  role === "hod" ? <HOD /> :
                  <LandingPage />
                )
              : <LandingPage />
          }
        />

        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/profile" element={user ? <Profile /> : <Login />} />
        <Route path="/teams" element={user ? <Teams /> : <Login />} />
        <Route path="/teams/:teamId" element={user ? <TeamChat /> : <Login />} />
        <Route path="/raise-doubt" element={role === "student" ? <RaiseDoubt /> : <Login />} />
        <Route path="/query-status" element={role === "student" ? <QueryStatus /> : <Login />} />
        <Route path="/teacher-doubts" element={role === "teacher" ? <TeacherDoubts /> : <Login />} />
        <Route path="/solution-feedback" element={role === "teacher" ? <SolutionFeedback /> : <Login />} />
        <Route path="/hod" element={role === "hod" ? <HOD /> : <Login />} />
      </Routes>
    </>
  )
}

export default App