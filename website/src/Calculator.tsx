import { useMemo, useState } from 'react'

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

type YearRow = {
  year: number
  principalPaid: number
  interestPaid: number
  balance: number
}

function computeLoan(amount: number, annualRatePct: number, termYears: number) {
  const months = termYears * 12
  const monthlyRate = annualRatePct / 100 / 12

  const monthlyPayment =
    monthlyRate === 0
      ? amount / months
      : (amount * monthlyRate) / -Math.expm1(-months * Math.log1p(monthlyRate))

  const schedule: YearRow[] = []
  let balance = amount
  let yearPrincipal = 0
  let yearInterest = 0
  let totalInterest = 0

  for (let month = 1; month <= months; month++) {
    const interest = balance * monthlyRate
    const principal = Math.min(monthlyPayment - interest, balance)
    balance -= principal
    yearPrincipal += principal
    yearInterest += interest
    totalInterest += interest

    if (month % 12 === 0 || month === months) {
      schedule.push({
        year: Math.ceil(month / 12),
        principalPaid: yearPrincipal,
        interestPaid: yearInterest,
        balance: Math.max(balance, 0),
      })
      yearPrincipal = 0
      yearInterest = 0
    }
  }

  return {
    monthlyPayment,
    totalInterest,
    totalRepayment: amount + totalInterest,
    schedule,
  }
}

export default function Calculator() {
  const [principal, setPrincipal] = useState('50000')
  const [interest, setInterest] = useState('10')
  const [years, setYears] = useState(5)
  const result = useMemo(() => {
    if (
      !principal ||
      !interest ||
      +principal <= 0 ||
      +principal > 1000000000 ||
      +interest < 0 ||
      +interest > 100
    )
      return null
    return computeLoan(+principal, +interest, years)
  }, [principal, interest, years])
  return (
    <section id="calculator">
      <h3>Term loan calculator</h3>
      <p>Estimate equal monthly payments at a fixed annual rate, excluding fees.</p>
      <div className="fields">
        <label>
          Loan amount ($)
          <input
            type="number"
            inputMode="decimal"
            min="0.01"
            max="1000000000"
            step="0.01"
            value={principal}
            onChange={(e) => setPrincipal(e.target.value)}
          />
        </label>
        <label>
          Annual rate (%)
          <input
            type="number"
            inputMode="decimal"
            min="0"
            max="100"
            step="any"
            value={interest}
            onChange={(e) => setInterest(e.target.value)}
          />
        </label>
        <label>
          Term
          <select value={years} onChange={(e) => setYears(+e.target.value)}>
            {Array.from({ length: 25 }, (_, n) => (
              <option key={n} value={n + 1}>
                {n + 1} {n ? 'years' : 'year'}
              </option>
            ))}
          </select>
        </label>
      </div>
      <output aria-live="polite">
        {result ? (
          <>
            <span>
              Monthly payment <b>{currency.format(result.monthlyPayment)}</b>
            </span>
            <span>
              Total interest <b>{currency.format(result.totalInterest)}</b>
            </span>
            <span>
              Total repaid <b>{currency.format(result.totalRepayment)}</b>
            </span>
          </>
        ) : (
          'Enter a positive amount up to $1 billion and an annual rate between 0% and 100%.'
        )}
      </output>
      {result && (
        <details>
          <summary>Annual payment breakdown</summary>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Year</th>
                  <th>Principal</th>
                  <th>Interest</th>
                  <th>Balance</th>
                </tr>
              </thead>
              <tbody>
                {result.schedule.map((r) => (
                  <tr key={r.year}>
                    <td>{r.year}</td>
                    <td>{currency.format(r.principalPaid)}</td>
                    <td>{currency.format(r.interestPaid)}</td>
                    <td>{currency.format(r.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </section>
  )
}
