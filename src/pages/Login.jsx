import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { supabase } from "../supabase"
import "./Auth.css"

function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errorMsg, setErrorMsg] = useState("")

  const handleLogin = async (e) => {
    e.preventDefault()
    setErrorMsg("")

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) {
      setErrorMsg(error.message)
      return
    }

    const user = data.user

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    if (!profile) {
      setErrorMsg("User role not found")
      return
    }

    navigate("/")
  }

  return (
    <section className="auth-section">
      <div className="auth-overlay"></div>

      <div className="auth-box">

        <h2>Login</h2>
        <p className="auth-subtitle">
          Access your academic workspace
        </p>

        <form onSubmit={handleLogin}>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="primary-btn">
            Login
          </button>

        </form>

        {errorMsg && (
          <p className="error-text">{errorMsg}</p>
        )}

        <div className="auth-footer">
          New user?{" "}
          <span onClick={() => navigate("/signup")}>
            Create account
          </span>
        </div>

      </div>
    </section>
  )
}

export default Login