import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import "./LandingPage.css"

function LandingPage() {
  const navigate = useNavigate()
  const [dateTime, setDateTime] = useState("")
  const [affair1, setAffair1] = useState("")
  const [affair2, setAffair2] = useState("")
  const [techAffair, setTechAffair] = useState("")

  const currentAffairsData = [
    {
      a1: "Digital assessment tools adopted by education boards. Helps students prepare for online exams.",
      a2: "Universities promote skill based learning models. Improves practical knowledge and employability.",
      tech: "AI based academic platforms analyze student performance and feedback."
    },
    {
      a1: "Institutions strengthen student feedback mechanisms. Enhances teaching effectiveness.",
      a2: "National focus on blended learning approaches. Supports flexible education models.",
      tech: "Cloud computing enables secure academic data storage and access."
    }
  ]

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date()
      setDateTime(
        now.toLocaleDateString() + "   ||   " + now.toLocaleTimeString()
      )
    }

    const loadCurrentAffairs = () => {
      const index =
        Math.floor(Date.now() / (12 * 60 * 60 * 1000)) %
        currentAffairsData.length

      const data = currentAffairsData[index]
      setAffair1(data.a1)
      setAffair2(data.a2)
      setTechAffair(data.tech)
    }

    updateDateTime()
    loadCurrentAffairs()

    const interval = setInterval(updateDateTime, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <section className="hero-section">
      <div className="hero-content">

        <div className="brand">
          🌍 KGS ASSOCIATES PRESENTS
        </div>

        <h1 className="main-title">
          EduResolve
        </h1>

        <p className="tagline">
          A Platform to Learn, Teach, Test and Report
        </p>

        <button
          className="explore-btn"
          onClick={() => navigate("/login")}
        >
          LET’S EXPLORE
        </button>

        <div className="info">
          <div>{dateTime}</div>

          <div className="current-affairs-box">
            <h5>Today’s Current Affairs</h5>

            <ul className="affairs-list">
              <li>{affair1}</li>
              <li>{affair2}</li>
            </ul>

            <h6 className="tech-title">Tech Update</h6>
            <p className="tech-info">{techAffair}</p>
          </div>
        </div>

      </div>
    </section>
  )
}

export default LandingPage