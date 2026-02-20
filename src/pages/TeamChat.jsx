import { useEffect, useState, useRef } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { supabase } from "../supabase"
import "./TeamChat.css"

function TeamChat() {
  const { teamId } = useParams()
  const navigate = useNavigate()

  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState("")
  const [user, setUser] = useState(null)
  const [teamName, setTeamName] = useState("")
  const [teacherName, setTeacherName] = useState("")
  const messagesEndRef = useRef(null)

  useEffect(() => {
    let channel

    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        navigate("/login")
        return
      }

      setUser(user)

      const { data: team } = await supabase
        .from("teams")
        .select("*")
        .eq("id", teamId)
        .single()

      if (!team) {
        navigate("/teams")
        return
      }

      setTeamName(team.name)

      /* ✅ FETCH TEACHER NAME */
      const { data: teacherProfile } = await supabase
        .from("profiles")
        .select("name")
        .eq("id", team.teacher_id)
        .single()

      setTeacherName(teacherProfile?.name || "")

      /* ✅ ACCESS CHECK */
      let allowed = false

      if (team.teacher_id === user.id) {
        allowed = true
      } else {
        const { data: membership } = await supabase
          .from("team_members")
          .select("*")
          .eq("team_id", teamId)
          .eq("user_id", user.id)
          .single()

        if (membership) allowed = true
      }

      if (!allowed) {
        navigate("/teams")
        return
      }

      /* ✅ LOAD MESSAGES */
      const { data } = await supabase
        .from("messages")
        .select("*, profiles(name)")
        .eq("team_id", teamId)
        .order("created_at", { ascending: true })

      setMessages(data || [])

      /* ✅ REALTIME SUBSCRIPTION */
      channel = supabase
        .channel(`room-${teamId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "messages",
            filter: `team_id=eq.${teamId}`
          },
          async (payload) => {
            const { data: profile } = await supabase
              .from("profiles")
              .select("name")
              .eq("id", payload.new.sender_id)
              .single()

            setMessages(prev => [
              ...prev,
              {
                ...payload.new,
                profiles: { name: profile?.name }
              }
            ])
          }
        )
        .subscribe()
    }

    init()

    return () => {
      if (channel) supabase.removeChannel(channel)
    }
  }, [teamId, navigate])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const sendMessage = async (e) => {
    e.preventDefault()
    if (!newMessage.trim()) return

    await supabase.from("messages").insert([
      {
        team_id: teamId,
        sender_id: user.id,
        content: newMessage
      }
    ])

    setNewMessage("")
  }

  return (
    <div className="chat-page">

      <div className="chat-wrapper">

        <div className="chat-header">
          <h3>{teamName}</h3>
          {teacherName && (
            <p className="chat-subtitle">
              Teacher: {teacherName}
            </p>
          )}
        </div>

        <div className="chat-messages">
          {messages.map(msg => {
            const isOwn = msg.sender_id === user?.id
            return (
              <div
                key={msg.id}
                className={`message-row ${isOwn ? "own" : ""}`}
              >
                <div className="message-bubble">
                  {!isOwn && (
                    <div className="sender-name">
                      {msg.profiles?.name}
                    </div>
                  )}
                  <div>{msg.content}</div>
                </div>
              </div>
            )
          })}
          <div ref={messagesEndRef}></div>
        </div>

        <form className="chat-input" onSubmit={sendMessage}>
          <input
            type="text"
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
          />
          <button type="submit">Send</button>
        </form>

      </div>

    </div>
  )
}

export default TeamChat