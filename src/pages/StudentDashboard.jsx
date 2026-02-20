import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { supabase } from "../supabase"
import "./StudentDashboard.css"

function StudentDashboard({ darkMode }) {
  const navigate = useNavigate()

  const [profile, setProfile] = useState(null)
  const [updates, setUpdates] = useState([])
  const [todayDate, setTodayDate] = useState("")
  const [message, setMessage] = useState("")

  const motivationalMessages = [
    "Stay consistent. Small progress daily leads to big results.",
    "Focus on understanding, not memorizing.",
    "Discipline today builds your success tomorrow.",
    "Your effort today shapes your academic future."
  ]

  useEffect(() => {
    loadUser()
    generateMessage()
    generateDate()
    subscribeToAnnouncements()
  }, [])

  const loadUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: profileData } = await supabase
      .from("profiles")
      .select("name, institution")
      .eq("id", user.id)
      .single()

    setProfile(profileData)

    fetchAnnouncements(profileData.institution, user.id)
  }

  const fetchAnnouncements = async (institution, userId) => {
    const { data: teamMembers } = await supabase
      .from("team_members")
      .select("team_id")
      .eq("user_id", userId)

    const teamIds = teamMembers?.map(t => t.team_id) || []

    const { data } = await supabase
      .from("announcements")
      .select("title, created_at")
      .or(
        `and(target_role.eq.student,institution.eq.${institution}),
         and(target_role.eq.both,institution.eq.${institution}),
         team_id.in.(${teamIds.join(",")})`
      )
      .order("created_at", { ascending: false })
      .limit(5)

    setUpdates(data || [])
  }

  const subscribeToAnnouncements = () => {
    supabase
      .channel("student-announcements")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "announcements" },
        () => {
          loadUser()
        }
      )
      .subscribe()
  }

  const generateMessage = () => {
    const index =
      Math.floor(Date.now() / (24 * 60 * 60 * 1000)) %
      motivationalMessages.length
    setMessage(motivationalMessages[index])
  }

  const generateDate = () => {
    const today = new Date()
    setTodayDate(
      today.toLocaleDateString("en-IN", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
      })
    )
  }

  return (
    <div className={darkMode ? "dark-mode" : "light-mode"}>

      {/* Welcome Section */}
      <div className="welcome-box">

  <div className="welcome-left">
    <h3>Welcome back, {profile?.name}</h3>
    <p>Stay consistent. Guide your students with clarity.</p>
  </div>

  <div className="welcome-right">
    <h5>{profile?.institution}</h5>
    <p className="welcome-date">
      {new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
      })}
    </p>
  </div>

</div>

      {/* Main Dashboard */}
      <div className="dashboard-container">

        {/* LEFT: Dynamic Updates */}
        <div className="updates-panel">
          <h4>Academic Updates</h4>

          {updates.length === 0 && (
            <div className="update-item">
              No recent updates
            </div>
          )}

          {updates.map((u, index) => (
            <div key={index} className="update-item">
              {u.title}
            </div>
          ))}
        </div>

        {/* RIGHT: Action Cards */}
       <div className="actions-panel">

  <div
    className="action-card highlight"
    onClick={() => navigate("/teams")}
  >
    <h5>Teams</h5>
    <p>Announcements and collaboration</p>
  </div>

  <div
    className="action-card"
    onClick={() => navigate("/raise-doubt")}
  >
    <h5>Raise Doubt</h5>
    <p>Ask academic questions</p>
  </div>

  <div
    className="action-card"
    onClick={() => navigate("/query-status")}
  >
    <h5>Query Status</h5>
    <p>Track doubt resolution</p>
  </div>

</div>
      </div>
    </div>
  )
}

export default StudentDashboard