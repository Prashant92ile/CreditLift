
const express = require('express')
const cors = require('cors')

const app = express()

app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
  res.json({
    message: 'CreditLift API is running successfully'
  })
})

app.post('/api/credit/analyze', (req, res) => {
  const {
    score,
    limit,
    balance,
    income,
    missedPayments
  } = req.body

  if (
    score < 300 || score > 900 ||
    limit <= 0 ||
    balance < 0 ||
    balance > limit ||
    income < 0 ||
    missedPayments < 0
  ) {
    return res.status(400).json({
      error: 'Please enter valid financial details'
    })
  }

  const utilization = Math.round((balance / limit) * 100)

  const recommendations = []

  const debtToIncome = Math.round((balance / income) * 100)

if (income > 0 && debtToIncome > 40) {
  recommendations.push({
    title: 'Review Your Debt-to-Income Ratio',
    priority: 'Medium',
    message: `Your outstanding balance is ${debtToIncome}% of your monthly income. Review your budget and avoid taking on unnecessary debt.`
  })
}

 if (utilization > 30) {
  const targetBalance = Math.round(limit * 0.30)
  const amountToReduce = balance - targetBalance

  recommendations.push({
    title: 'Reduce Credit Utilization',
    priority: 'High',
    message: `Your utilization is ${utilization}%. Aim to bring your balance near 30% of your limit. You would need to reduce it by approximately ₹${amountToReduce}.`
  })
}

  if (missedPayments > 0) {
    recommendations.push({
      title: 'Maintain Timely Payments',
      priority: 'High',
      message: 'Avoid future missed payments and review your credit report for inaccuracies.'
    })
  }

  if (score < 750) {
    recommendations.push({
      title: 'Build a Strong Credit History',
      priority: 'Medium',
      message: 'Maintain timely payments and avoid unnecessary credit applications.'
    })
  }

  if (recommendations.length === 0) {
    recommendations.push({
      title: 'Maintain Your Credit Health',
      priority: 'Low',
      message: 'Continue responsible credit usage and monitor your credit report.'
    })
  }

  res.json({
    creditScore: score,
    utilization,
    missedPayments,
    monthlyIncome: income,
    recommendations
  })
})

const PORT = 5000

app.listen(PORT, () => {
  console.log(`CreditLift server running on port ${PORT}`)
})
