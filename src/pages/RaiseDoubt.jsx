import { useEffect, useState } from "react"
import { supabase } from "../supabase"
import "./RaiseDoubt.css"

function RaiseDoubt() {
  const [teams, setTeams] = useState([])
  const [selectedTeam, setSelectedTeam] = useState("")
  const [question, setQuestion] = useState("")
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    loadTeams()
  }, [])

  const loadTeams = async () => {
    const { data: { user } } = await supabase.auth.getUser()

    const { data } = await supabase
      .from("team_members")
      .select("teams(id, name)")
      .eq("user_id", user.id)

    const formatted = data ? data.map(item => item.teams) : []
    setTeams(formatted)
  }

  const submitDoubt = async (e) => {
    e.preventDefault()

    if (!selectedTeam) return

    setLoading(true)
    setSuccess(false)

    const { data: { user } } = await supabase.auth.getUser()

    const { data: team } = await supabase
      .from("teams")
      .select("teacher_id")
      .eq("id", selectedTeam)
      .single()

    let fileUrl = null

    /* ✅ Upload File If Exists */
    if (file) {
      const filePath = `doubts/${user.id}_${Date.now()}_${file.name}`

      const { error: uploadError } = await supabase.storage
        .from("doubt-files")
        .upload(filePath, file)

      if (!uploadError) {
        const { data } = supabase.storage
          .from("doubt-files")
          .getPublicUrl(filePath)

        fileUrl = data.publicUrl
      }
    }

    await supabase.from("doubts").insert([
      {
        team_id: selectedTeam,
        student_id: user.id,
        teacher_id: team.teacher_id,
        question,
        attachment_url: fileUrl,
        status: "pending"
      }
    ])

    setQuestion("")
    setFile(null)
    setLoading(false)
    setSuccess(true)

    setTimeout(() => setSuccess(false), 3000)
  }

  return (
    <div className="raise-page">

      <h2 className="page-title">Raise Doubt</h2>

      <div className={`raise-container ${success ? "success-animate" : ""}`}>

        <form onSubmit={submitDoubt}>

          <label>Select Team</label>
          <select
            value={selectedTeam}
            onChange={(e) => setSelectedTeam(e.target.value)}
            required
          >
            <option value="">Choose your team</option>
            {teams.map(team => (
              <option key={team.id} value={team.id}>
                {team.name}
              </option>
            ))}
          </select>

          <label>Your Question</label>
          <textarea
            placeholder="Describe your doubt clearly..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            required
          />

          <label>Attach File (Optional)</label>
          <input
            type="file"
            onChange={(e) => setFile(e.target.files[0])}
          />

          <button
            type="submit"
            disabled={loading}
            className={loading ? "loading-btn" : ""}
          >
            {loading ? (
              <span className="spinner"></span>
            ) : (
              "Submit Doubt"
            )}
          </button>

          {success && (
            <div className="success-message">
              Doubt submitted successfully
            </div>
          )}

        </form>
      </div>
    </div>
  )
}

export default RaiseDoubt