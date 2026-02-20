import { useEffect, useState } from "react"
import { supabase } from "../supabase"
import "./SolutionFeedback.css"

function SolutionFeedback() {
  const [feedbacks, setFeedbacks] = useState([])

  useEffect(() => {
    loadFeedback()
  }, [])

  const loadFeedback = async () => {
    const { data: { user } } = await supabase.auth.getUser()

    const { data } = await supabase
      .from("doubts")
      .select("question, feedback_rating, feedback_comment")
      .eq("teacher_id", user.id)
      .not("feedback_rating", "is", null)
      .order("created_at", { ascending: false })

    setFeedbacks(data || [])
  }

  return (
    <div className="feedback-page">

      <h2 className="page-title">Solution Feedback</h2>

      <div className="feedback-container">

        {feedbacks.length === 0 && (
          <div className="empty-state">No feedback yet</div>
        )}

        {feedbacks.map((f, index) => (
          <div key={index} className="feedback-card">

            <div className="feedback-question">
              {f.question}
            </div>

            <div className="feedback-rating">
              {[1,2,3,4,5].map(star => (
                <span
                  key={star}
                  className={star <= f.feedback_rating ? "star active" : "star"}
                >
                  ★
                </span>
              ))}
            </div>

            {f.feedback_comment && (
              <div className="feedback-comment">
                {f.feedback_comment}
              </div>
            )}

          </div>
        ))}

      </div>
    </div>
  )
}

export default SolutionFeedback