import { useEffect, useState } from "react"
import { supabase } from "../supabase"
import { useNavigate } from "react-router-dom"
import "./TeacherDashboard.css"

function TeacherDashboard() {
  const navigate = useNavigate()

  const [profile, setProfile] = useState(null)
  const [stats, setStats] = useState({
    total: 0,
    solved: 0,
    pending: 0,
    avgRating: "No ratings"
  })

  const [teams, setTeams] = useState([])
  const [announcements, setAnnouncements] = useState([])
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [selectedTeam, setSelectedTeam] = useState("")

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser()

    const { data: profileData } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single()

    setProfile(profileData)

    const { data } = await supabase
      .from("doubts")
      .select("status, feedback_rating")
      .eq("teacher_id", user.id)

    let total = 0
    let solved = 0
    let pending = 0
    let ratingSum = 0
    let ratingCount = 0

    data?.forEach(d => {
      total++
      if (d.status === "solved") solved++
      else pending++
      if (d.feedback_rating) {
        ratingSum += d.feedback_rating
        ratingCount++
      }
    })

    setStats({
      total,
      solved,
      pending,
      avgRating:
        ratingCount > 0
          ? (ratingSum / ratingCount).toFixed(2)
          : "No ratings"
    })

    const { data: teacherTeams } = await supabase
      .from("teams")
      .select("id, name")
      .eq("teacher_id", user.id)

    setTeams(teacherTeams || [])

    const teamIds = teacherTeams?.map(t => t.id) || []

    const { data: teacherAnnouncements } = await supabase
      .from("announcements")
      .select("*, profiles(name)")
      .or(`team_id.in.(${teamIds.join(",")})`)
      .order("created_at", { ascending: false })

    setAnnouncements(teacherAnnouncements || [])
  }

  const handlePostAnnouncement = async () => {
    if (!title || !content || !selectedTeam) return

    const { data: { user } } = await supabase.auth.getUser()

    await supabase.from("announcements").insert([{
      title,
      content,
      posted_by: user.id,
      team_id: selectedTeam,
      institution: profile.institution,
      target_role: "student"
    }])

    setTitle("")
    setContent("")
    setSelectedTeam("")
    loadData()
  }

  return (
    <div className="teacher-dashboard">

      <div className="welcome-section">
        <div>
          <h3>Welcome, {profile?.name}</h3>
          <p>{profile?.institution}</p>
        </div>
        <div>
          {new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
          })}
        </div>
      </div>

      <div className="dashboard-layout">

        <div className="stats-panel">
          <h4>Statistics</h4>
          <p>Total: {stats.total}</p>
          <p>Solved: {stats.solved}</p>
          <p>Pending: {stats.pending}</p>
          <p>Avg Rating: {stats.avgRating}</p>
        </div>

        <div className="right-panel">

          <div className="action-grid">

  <div
    className="action-card highlight"
    onClick={() => navigate("/teams")}
  >
    Teams
  </div>

  <div
    className="action-card"
    onClick={() => navigate("/teacher-doubts")}
  >
    Doubts
  </div>

  <div
    className="action-card"
    onClick={() => navigate("/solution-feedback")}
  >
    Solutions Feedback
  </div>

</div>

          <div className="announcement-box">
            <h4>Create Announcement</h4>

            <select
              value={selectedTeam}
              onChange={(e) => setSelectedTeam(e.target.value)}
            >
              <option value="">Select Team</option>
              {teams.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <textarea
              rows="4"
              placeholder="Content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />

            <button onClick={handlePostAnnouncement}>
              Post Announcement
            </button>
          </div>

          <div className="announcement-list">
            <h4>Recent Announcements</h4>

            {announcements.map(a => (
              <div key={a.id} className="announcement-item">
                <strong>{a.title}</strong>
                <p>{a.content}</p>
                <small>
                  {a.profiles?.name} | {new Date(a.created_at).toLocaleString()}
                </small>
              </div>
            ))}

          </div>

        </div>
      </div>
    </div>
  )
}

export default TeacherDashboard