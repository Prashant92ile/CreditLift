
import { useState } from 'react'
import './App.css'

function App() {
  const [form, setForm] = useState({
    score: 620,
    limit: 100000,
    balance: 85000,
    income: 40000,
    missedPayments: 2
  })

  const [analyzed, setAnalyzed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [completedTasks, setCompletedTasks] = useState(() => {
  const savedTasks = localStorage.getItem('creditliftCompletedTasks')
  return savedTasks ? JSON.parse(savedTasks) : []
})
const [paidReminders, setPaidReminders] = useState(() => {
  const saved = localStorage.getItem('creditliftPaidReminders')
  return saved ? JSON.parse(saved) : []
})

const toggleReminder = (reminder) => {
  const updated = paidReminders.includes(reminder)
    ? paidReminders.filter(item => item !== reminder)
    : [...paidReminders, reminder]

  setPaidReminders(updated)
  localStorage.setItem(
    'creditliftPaidReminders',
    JSON.stringify(updated)
  )
}
  const saveCompletedTasks = (tasks) => {
  setCompletedTasks(tasks)
  localStorage.setItem(
    'creditliftCompletedTasks',
    JSON.stringify(tasks)
  )
}
  const utilization = form.limit > 0
    ? Math.round((form.balance / form.limit) * 100)
    : 0

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: Number(e.target.value)
    })

    setAnalyzed(false)
    setError('')
  }

  const analyzeCredit = async (e) => {
    e.preventDefault()

    setLoading(true)
    setError('')
    setAnalyzed(false)

    try {
      const response = await fetch(
        'https://creditlift.onrender.com/api/credit/analyze',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(form)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Analysis failed')
      }

      setAnalysis(data)
      setAnalyzed(true)

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="dashboard">

      <aside className="sidebar">
        <h2>CreditLift<span>.</span></h2>

        <p className="menu-title">MENU</p>

        <nav>
          <a className="active">Dashboard</a>
          <a>Credit Analysis</a>
          <a>Action Plan</a>
          <a>Payment Reminders</a>
          <a>Progress Tracker</a>
        </nav>

        <div className="sidebar-bottom">
          <p>Improve your financial health.</p>
          <small>Your personal credit coach</small>
        </div>
      </aside>

      <main className="main-content">

        <header>
          <div>
            <h1>Credit Dashboard</h1>
            <p>Welcome to CreditLift. Let's improve your credit health.</p>
          </div>

          <div className="profile">
            <div className="avatar">U</div>
            <span>Credit User</span>
          </div>
        </header>

        <section className="content-section">

          <div className="section-heading">
            <h2>Credit Health Analyzer</h2>
            <span>Enter your financial details</span>
          </div>

          <form className="analyzer-form" onSubmit={analyzeCredit}>

            <label>
              Current Credit Score
              <input
                type="number"
                name="score"
                min="300"
                max="900"
                value={form.score}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Total Credit Limit (₹)
              <input
                type="number"
                name="limit"
                min="1"
                value={form.limit}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Outstanding Credit Balance (₹)
              <input
                type="number"
                name="balance"
                min="0"
                value={form.balance}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Monthly Income (₹)
              <input
                type="number"
                name="income"
                min="0"
                value={form.income}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Missed Payments in Recent History
              <input
                type="number"
                name="missedPayments"
                min="0"
                value={form.missedPayments}
                onChange={handleChange}
                required
              />
            </label>

            <button type="submit" disabled={loading}>
              {loading
                ? 'Analyzing...'
                : 'Analyze My Credit Health'}
            </button>
            <button
  type="button"
  className="reset-button"
  onClick={() => {
    setForm({
      score: 620,
      limit: 100000,
      balance: 85000,
      income: 40000,
      missedPayments: 2
    })
    setAnalysis(null)
    setAnalyzed(false)
    saveCompletedTasks([])
    setError('')
  }}
>
  Reset Details
</button>

          </form>
        </section>

        <section className="score-section">

          <div className="score-card">
            <p className="card-label">YOUR CREDIT SCORE</p>

            <div className="score-number">
              {form.score} <span>/ 900</span>
            </div>

            <div className="score-status">
              {form.score >= 750 ? 'Good' : 'Needs Improvement'}
            </div>

            <p className="score-info">
              This is your entered score, not a score calculated by CreditLift.
            </p>
          </div>

          <div className="score-card">
            <p className="card-label">CREDIT UTILIZATION</p>

            <p className="health-status">
              {utilization <= 30
                ? 'Healthy Credit Utilization'
                : utilization <= 50
                ? 'Moderate Credit Utilization'
                : 'High Credit Utilization'}
            </p>

            <div className="score-number">
              {utilization}<span>%</span>
            </div>

            <div className="utilization-bar">
              <div
                className="utilization-fill"
                style={{
                  width: `${Math.min(utilization, 100)}%`,
                  backgroundColor:
                    utilization <= 30
                      ? '#16a34a'
                      : utilization <= 50
                      ? '#f59e0b'
                      : '#dc2626'
                }}
              />
            </div>

            <p className="score-info">
              Lower utilization is generally better for credit health.
            </p>
          </div>

          <div className="score-card">
            <p className="card-label">PAYMENT HISTORY</p>

            <div className="score-number">
              {form.missedPayments === 0 ? 'Good' : 'Review'}
            </div>

            <div className="score-status warning">
              {form.missedPayments === 0
                ? 'No Missed Payments Entered'
                : 'Needs Attention'}
            </div>

            <p className="score-info">
              Reported missed payments: {form.missedPayments}
            </p>
          </div>

        </section>
        <section className="content-section">
  <div className="section-heading">
    <h2>Payment Reminders</h2>
    <span>Stay on track with your credit payments</span>
  </div>

  <div className="action-card">
  <div className="action-icon orange">01</div>

  <div className="action-details">
    <h3>Credit Card Bill</h3>
    <p>
      Remember to pay your outstanding credit card bill
      before the due date.
    </p>

    <label>
      <input
        type="checkbox"
        checked={paidReminders.includes('Credit Card Bill')}
        onChange={() => toggleReminder('Credit Card Bill')}
      />
      Mark as paid
    </label>
  </div>

  <span className={`priority ${
    paidReminders.includes('Credit Card Bill')
      ? 'low'
      : 'high'
  }`}>
    {paidReminders.includes('Credit Card Bill')
      ? 'Paid'
      : 'Upcoming'}
  </span>
</div>

<div className="action-card">
  <div className="action-icon orange">02</div>

  <div className="action-details">
    <h3>Monthly EMI</h3>
    <p>
      Keep sufficient funds available for your monthly
      loan EMI payment.
    </p>

    <label>
      <input
        type="checkbox"
        checked={paidReminders.includes('Monthly EMI')}
        onChange={() => toggleReminder('Monthly EMI')}
      />
      Mark as paid
    </label>
  </div>

  <span className={`priority ${
    paidReminders.includes('Monthly EMI')
      ? 'low'
      : 'high'
  }`}>
    {paidReminders.includes('Monthly EMI')
      ? 'Paid'
      : 'Upcoming'}
  </span>
</div>
</section>
        <section className="content-section">
          <div className="progress-card">
  <h3>Credit Improvement Progress</h3>

  <p>
    Completed {completedTasks.length} of{' '}
    {analysis ? analysis.recommendations.length : 0} recommendations
  </p>

  <div className="utilization-bar">
    <div
      className="utilization-fill"
      style={{
        width: `${
          analysis && analysis.recommendations.length > 0
            ? (completedTasks.length / analysis.recommendations.length) * 100
            : 0
        }%`,
        backgroundColor: '#16a34a'
      }}
    />
  </div>
</div>
          <div className="section-heading">
            <h2>Your Personalized Action Plan</h2>
            <span>Based on your financial details</span>
          </div>

          {error && (
            <p style={{ color: 'red' }}>
              {error}
            </p>
          )}

          {analyzed && analysis && (
            <>
              <p className="score-info">
                Analysis completed by CreditLift backend.
              </p>

              <h3>
                Your Personalized Action Plan (
                {analysis.recommendations.length} recommendations)
              </h3>

              {analysis.recommendations.map((item, index) => (
  <div className="action-card" key={index}>

    <div className="action-icon orange">
      {String(index + 1).padStart(2, '0')}
    </div>

    <div className="action-details">
      <h3>{item.title}</h3>
      <p>{item.message}</p>

      <label>
        <input
          type="checkbox"
          checked={completedTasks.includes(item.title)}
          onChange={(e) => {
  if (e.target.checked) {
    saveCompletedTasks([...completedTasks, item.title])
  } else {
    saveCompletedTasks(
      completedTasks.filter(task => task !== item.title)
    )
  }
}}
        />
        Mark as completed
      </label>
    </div>

    <span className={`priority ${
      item.priority === 'High' ? 'high' : 'medium'
    }`}>
      {item.priority} Priority
    </span>

  </div>
))}
            </>
          )}

          {!analyzed && !error && (
            <p className="score-info">
              Submit your financial details to receive
              personalized recommendations.
            </p>
          )}

        </section>

        <footer>
          CreditLift © 2026 | Your Personal Credit Score Coach
        </footer>

      </main>
    </div>
  )
}

export default App
