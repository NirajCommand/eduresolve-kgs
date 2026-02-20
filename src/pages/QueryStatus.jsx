import { useEffect, useState } from "react"
import { supabase } from "../supabase"
import "./QueryStatus.css"

function QueryStatus() {
  const [doubts, setDoubts] = useState([])

  useEffect(() => {
    loadDoubts()
  }, [])

  const loadDoubts = async () => {
    const { data: { user } } = await supabase.auth.getUser()

    const { data } = await supabase
      .from("doubts")
      .select("id, question, answer, status, feedback_rating, feedback_comment")
      .eq("student_id", user.id)
      .order("created_at", { ascending: false })

    setDoubts(data || [])
  }

  const submitFeedback = async (id, rating, comment) => {
    await supabase
      .from("doubts")
      .update({
        feedback_rating: rating,
        feedback_comment: comment
      })
      .eq("id", id)

    loadDoubts()
  }

  return (
    <div className="query-page">
      <h2 className="query-title">My Doubts</h2>

      <div className="query-container">
        {doubts.length === 0 && (
          <div className="empty-state">No doubts submitted yet</div>
        )}

        {doubts.map(d => (
          <DoubtCard key={d.id} doubt={d} onFeedback={submitFeedback} />
        ))}
      </div>
    </div>
  )
}

function DoubtCard({ doubt, onFeedback }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")

  return (
    <div className="doubt-card">

      <div className="doubt-header">
        <span className="doubt-question">{doubt.question}</span>
        <span className={`status-badge ${doubt.status}`}>
          {doubt.status}
        </span>
      </div>

      {doubt.status === "solved" && (
        <div className="doubt-answer-section">

          <div className="answer-box">
            {doubt.answer}
          </div>

          {!doubt.feedback_rating && (
            <div className="feedback-section">

              <div className="star-rating">
                {[1,2,3,4,5].map(star => (
                  <span
                    key={star}
                    className={star <= rating ? "star active" : "star"}
                    onClick={() => setRating(star)}
                  >
                    ★
                  </span>
                ))}
              </div>

              <textarea
                placeholder="Optional comment..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />

              <button
                onClick={() => onFeedback(doubt.id, rating, comment)}
              >
                Submit Feedback
              </button>

            </div>
          )}

          {doubt.feedback_rating && (
            <div className="submitted-feedback">
              Your Rating: {doubt.feedback_rating} ★
            </div>
          )}

        </div>
      )}

    </div>
  )
}

export default QueryStatus