import { useEffect, useState } from "react"
import { supabase } from "../supabase"
import "./TeacherDoubts.css"

function TeacherDoubts() {
  const [doubts, setDoubts] = useState([])
  const [teacherProfile, setTeacherProfile] = useState(null)

  useEffect(() => {
    loadProfile()
    loadDoubts()
  }, [])

  const loadProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser()

    const { data } = await supabase
      .from("profiles")
      .select("name, teacher_code")
      .eq("id", user.id)
      .single()

    setTeacherProfile(data)
  }

  const loadDoubts = async () => {
    const { data: { user } } = await supabase.auth.getUser()

    const { data } = await supabase
      .from("doubts")
      .select("id, question, answer, status, teams(name)")
      .eq("teacher_id", user.id)
      .order("created_at", { ascending: false })

    setDoubts(data || [])
  }

  const answerDoubt = async (id, answer) => {
    if (!answer.trim()) return

    await supabase
      .from("doubts")
      .update({
        answer,
        status: "solved"
      })
      .eq("id", id)

    loadDoubts()
  }

  return (
    <div className="teacher-doubts-page">

      <h2 className="page-title">Teacher Doubts</h2>

      {teacherProfile && (
        <div className="teacher-info">
          <div>{teacherProfile.name}</div>
          <div className="teacher-code">
            Code: {teacherProfile.teacher_code}
          </div>
        </div>
      )}

      <div className="doubts-container">
        {doubts.length === 0 && (
          <div className="empty-state">No doubts available</div>
        )}

        {doubts.map(d => (
          <DoubtCard key={d.id} doubt={d} onAnswer={answerDoubt} />
        ))}
      </div>

    </div>
  )
}

function DoubtCard({ doubt, onAnswer }) {
  const [reply, setReply] = useState("")

  return (
    <div className="doubt-card">

      <div className="doubt-header">
        <div>
          <div className="class-name">{doubt.teams?.name}</div>
          <div className="question-text">{doubt.question}</div>
        </div>

        <span className={`status-badge ${doubt.status}`}>
          {doubt.status}
        </span>
      </div>

      {doubt.status === "pending" && (
        <div className="answer-section">
          <textarea
            placeholder="Write your answer..."
            value={reply}
            onChange={(e) => setReply(e.target.value)}
          />

          <button onClick={() => onAnswer(doubt.id, reply)}>
            Submit Answer
          </button>
        </div>
      )}

      {doubt.status === "solved" && (
        <div className="answer-box">
          {doubt.answer}
        </div>
      )}

    </div>
  )
}

export default TeacherDoubts