import { ArrowUpRight } from 'lucide-react'

export const amounts = [
  ['Under $10,000', '0:10000'],
  ['$10,000 – $20,000', '10000:20000'],
  ['$20,000 – $50,000', '20000:50000'],
  ['$50,000 – $100,000', '50000:100000'],
  ['$100,000 – $150,000', '100000:150000'],
  ['$150,000 – $300,000', '150000:300000'],
  ['$300,000+', '300000+'],
]
// Preserve the exact value syntax of the application URL, including its final literal plus.
export const destination =
  'https://path.wiselending.io/business-loan-w-lfr/?v=0000&aid=182&sub1=18207&business_loan_amount='
export default function Funding({ homepageUrl }: { homepageUrl?: string }) {
  const prefix = homepageUrl ? homepageUrl + '&business_loan_amount=' : destination
  return (
    <section className="finder" id="finder" aria-label="Choose a funding amount">
      <h2>How much do you need?</h2>
      <div className="choices">
        {amounts.map(([label, value]) => (
          <a
            key={value}
            href={prefix + value}
            rel="sponsored nofollow"
            aria-label={label + ' — open partner application'}
          >
            <span className="amount">{label}</span>
            <span className="compactAmount">{label.replaceAll(',000', 'K')}</span>
            <ArrowUpRight size={17} />
          </a>
        ))}
      </div>
    </section>
  )
}
