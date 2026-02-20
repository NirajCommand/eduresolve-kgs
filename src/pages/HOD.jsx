import { useEffect, useState } from "react"
import { supabase } from "../supabase"
import "./HOD.css"

function HOD() {
  const [report, setReport] = useState([])
  const [hodInstitution, setHodInstitution] = useState("")
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [targetRole, setTargetRole] = useState("both")

  useEffect(() => {
    fetchReport()
  }, [])

  const fetchReport = async () => {
    const { data: { user } } = await supabase.auth.getUser()

    const { data: hodProfile } = await supabase
      .from("profiles")
      .select("institution")
      .eq("id", user.id)
      .single()

    if (!hodProfile) return
    setHodInstitution(hodProfile.institution)

    const oneWeekAgo = new Date()
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)

    const { data: doubts } = await supabase
      .from("doubts")
      .select("teacher_id, status, feedback_rating")
      .gte("created_at", oneWeekAgo.toISOString())

    const grouped = {}

    for (let d of doubts || []) {
      if (!grouped[d.teacher_id]) {
        const { data: teacherProfile } = await supabase
          .from("profiles")
          .select("name, teacher_code, institution")
          .eq("id", d.teacher_id)
          .single()

        if (!teacherProfile) continue
        if (teacherProfile.institution !== hodProfile.institution) continue

        grouped[d.teacher_id] = {
          teacher_name: teacherProfile.name,
          teacher_code: teacherProfile.teacher_code,
          total: 0,
          solved: 0,
          pending: 0,
          rating_sum: 0,
          rating_count: 0
        }
      }

      grouped[d.teacher_id].total += 1
      if (d.status === "solved") grouped[d.teacher_id].solved++
      else grouped[d.teacher_id].pending++

      if (d.feedback_rating) {
        grouped[d.teacher_id].rating_sum += d.feedback_rating
        grouped[d.teacher_id].rating_count++
      }
    }

    const finalReport = Object.values(grouped).map(r => ({
      ...r,
      average_rating:
        r.rating_count > 0
          ? (r.rating_sum / r.rating_count).toFixed(2)
          : "No ratings"
    }))

    setReport(finalReport)
  }

  const postAnnouncement = async (e) => {
    e.preventDefault()

    const { data: { user } } = await supabase.auth.getUser()

    await supabase.from("announcements").insert([
      {
        title,
        content,
        posted_by: user.id,
        institution: hodInstitution,
        role: "hod",
        target_role: targetRole
      }
    ])

    setTitle("")
    setContent("")
  }

  return (
    <div className="hod-dashboard">

      <div className="welcome-section">
        <div className="welcome-left">
          <h3>HOD Dashboard</h3>
          <p>Department Overview and Control Panel</p>
        </div>

        <div className="welcome-right">
          <h5>{hodInstitution}</h5>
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

      <div className="dashboard-container">

        <div className="announcement-box">
          <h4>Post Department Announcement</h4>

          <form onSubmit={postAnnouncement}>
            <input
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <textarea
              placeholder="Announcement"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />

            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
            >
              <option value="student">Students Only</option>
              <option value="teacher">Teachers Only</option>
              <option value="both">Both</option>
            </select>

            <button type="submit">Post Announcement</button>
          </form>
        </div>

        <div className="report-section">
          <h4>Weekly Teacher Report</h4>

          {report.map((r, index) => (
            <div key={index} className="report-card">
              <h5>{r.teacher_name}</h5>
              <p>Teacher Code: {r.teacher_code}</p>
              <p>Total Doubts: {r.total}</p>
              <p>Solved: {r.solved}</p>
              <p>Pending: {r.pending}</p>
              <p>Average Rating: {r.average_rating}</p>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}

export default HOD