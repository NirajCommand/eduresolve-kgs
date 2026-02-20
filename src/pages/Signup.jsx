import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { supabase } from "../supabase"
import "./Auth.css"

function Signup() {
  const navigate = useNavigate()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState("")
  const [institution, setInstitution] = useState("")
  const [errorMsg, setErrorMsg] = useState("")

  const handleSignup = async (e) => {
    e.preventDefault()
    setErrorMsg("")

    const { data, error } = await supabase.auth.signUp({
      email,
      password
    })

    if (error) {
      setErrorMsg(error.message)
      return
    }

    const user = data.user

    const { error: insertError } = await supabase
      .from("profiles")
      .insert([
        {
          id: user.id,
          name,
          role,
          institution
        }
      ])

    if (insertError) {
      setErrorMsg("Error saving profile")
      return
    }

    navigate("/")
  }

  return (
    <section className="auth-section">
      <div className="auth-overlay"></div>

      <div className="auth-box register-box">

        <h2>Create Account</h2>
        <p className="auth-subtitle">
          Join your academic workspace
        </p>

        <form onSubmit={handleSignup}>

          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              placeholder="Enter full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              placeholder="Enter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
            >
              <option value="">Select role</option>
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
              <option value="hod">HOD</option>
            </select>
          </div>

          <div className="form-group">
            <label>Institution</label>
            <input
              type="text"
              placeholder="Enter institution"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="primary-btn">
            Register
          </button>

        </form>

        {errorMsg && (
          <p className="error-text">{errorMsg}</p>
        )}

        <div className="auth-footer">
          Already registered?{" "}
          <span onClick={() => navigate("/login")}>
            Login here
          </span>
        </div>

      </div>
    </section>
  )
}

export default Signup