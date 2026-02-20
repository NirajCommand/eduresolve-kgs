import { useEffect, useState } from "react"
import { supabase } from "../supabase"
import "./Teams.css"

function Teams() {
  const [profile, setProfile] = useState(null)
  const [teams, setTeams] = useState([])
  const [teamName, setTeamName] = useState("")
  const [joinCode, setJoinCode] = useState("")

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single()

    setProfile(data)

    if (data.role === "teacher") {
      loadTeacherTeams(user.id)
    } else {
      loadStudentTeams(user.id)
    }
  }

  const loadTeacherTeams = async (userId) => {
    const { data } = await supabase
      .from("teams")
      .select("*")
      .eq("teacher_id", userId)

    setTeams(data || [])
  }

  const loadStudentTeams = async (userId) => {
    const { data } = await supabase
      .from("team_members")
      .select("teams(*)")
      .eq("user_id", userId)

    const formatted = data?.map(t => t.teams) || []
    setTeams(formatted)
  }

  const generateJoinCode = () => {
    return Math.floor(100000 + Math.random() * 900000).toString()
  }

  const createTeam = async (e) => {
    e.preventDefault()

    const { data: { user } } = await supabase.auth.getUser()
    const code = generateJoinCode()

    const { data: prof } = await supabase
      .from("profiles")
      .select("institution")
      .eq("id", user.id)
      .single()

    await supabase.from("teams").insert([
      {
        name: teamName,
        teacher_id: user.id,
        join_code: code,
        institution: prof.institution
      }
    ])

    setTeamName("")
    loadTeacherTeams(user.id)
  }

  const requestJoin = async (e) => {
    e.preventDefault()

    const { data: { user } } = await supabase.auth.getUser()

    const { data: team } = await supabase
      .from("teams")
      .select("*")
      .eq("join_code", joinCode)
      .single()

    if (!team) {
      alert("Invalid join code")
      return
    }

    await supabase.from("team_join_requests").insert([
      {
        team_id: team.id,
        student_id: user.id
      }
    ])

    alert("Join request sent")
    setJoinCode("")
  }

  return (
    <div className="teams-page">

      <h2 className="page-title">Teams</h2>

      {/* Teacher Section */}
      {profile?.role === "teacher" && (
        <>
          <div className="section-block">
            <h3 className="section-title">Create Team</h3>

            <form onSubmit={createTeam} className="large-form">
              <input
                type="text"
                placeholder="Enter Team Name"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                required
              />
              <button type="submit">Create Team</button>
            </form>
          </div>

          <div className="section-block">
            <h3 className="section-title">Your Teams</h3>

            <div className="teams-grid">
              {teams.map(team => (
                <div key={team.id} className="team-card">
                  <h4>{team.name}</h4>
                  <p className="join-code">
                    Join Code: {team.join_code}
                  </p>
                  <a href={`/teams/${team.id}`} className="enter-btn">
                    Open Team
                  </a>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Student Section */}
      {profile?.role === "student" && (
        <>
          <div className="section-block">
            <h3 className="section-title">Join Team</h3>

            <form onSubmit={requestJoin} className="large-form">
              <input
                type="text"
                placeholder="Enter Join Code"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                required
              />
              <button type="submit">Request Join</button>
            </form>
          </div>

          <div className="section-block">
            <h3 className="section-title">Your Teams</h3>

            <div className="teams-grid">
              {teams.map(team => (
                <div key={team.id} className="team-card">
                  <h4>{team.name}</h4>
                  <a href={`/teams/${team.id}`} className="enter-btn">
                    Open Team
                  </a>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

    </div>
  )
}

export default Teams