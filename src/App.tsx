import { useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Check, Clipboard, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react'
import { calculateAnnualTax, taxSource } from './taxSlabs'

type Calculation = {
  income: number
  extra: number
  revisedIncome: number
  existingTax: number
  revisedTax: number
  additionalTax: number
  net: number
  effectiveRate: number
}

const money = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 })
const formatPkr = (value: number) => `PKR ${money.format(Math.round(value))}`
const parseAmount = (value: string) => Number(value.replace(/,/g, '').trim())
const inputDisplay = (value: string) => {
  const digits = value.replace(/[^\d]/g, '')
  return digits ? money.format(Number(digits)) : ''
}

function App() {
  const [income, setIncome] = useState('')
  const [extra, setExtra] = useState('')
  const [calculation, setCalculation] = useState<Calculation | null>(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const calculate = () => {
    const annualIncome = parseAmount(income)
    const extraAmount = parseAmount(extra)
    if (!income || !extra) {
      setError('Enter both amounts to calculate your estimate.')
      setCalculation(null)
      return
    }
    if (!Number.isSafeInteger(annualIncome) || !Number.isSafeInteger(extraAmount) || annualIncome < 0 || extraAmount < 0) {
      setError('Enter valid whole PKR amounts using digits only.')
      setCalculation(null)
      return
    }
    if (!Number.isSafeInteger(annualIncome + extraAmount)) {
      setError('The combined amount is too large to calculate.')
      setCalculation(null)
      return
    }
    const revisedIncome = annualIncome + extraAmount
    const existingTax = calculateAnnualTax(annualIncome)
    const revisedTax = calculateAnnualTax(revisedIncome)
    const additionalTax = revisedTax - existingTax
    setCalculation({
      income: annualIncome,
      extra: extraAmount,
      revisedIncome,
      existingTax,
      revisedTax,
      additionalTax,
      net: extraAmount - additionalTax,
      effectiveRate: extraAmount === 0 ? 0 : (additionalTax / extraAmount) * 100,
    })
    setError('')
    setCopied(false)
  }

  const reset = () => {
    setIncome('')
    setExtra('')
    setCalculation(null)
    setError('')
    setCopied(false)
  }

  const copyResults = async () => {
    if (!calculation) return
    const text = [
      'OGDCL Additional Income Tax Estimate',
      `Net Amount Receivable: ${formatPkr(calculation.net)}`,
      `Extra Amount: ${formatPkr(calculation.extra)}`,
      `Additional Income Tax: ${formatPkr(calculation.additionalTax)}`,
      `Effective Tax Percentage: ${calculation.effectiveRate.toFixed(2)}%`,
      `Existing Annual Taxable Income: ${formatPkr(calculation.income)}`,
      `Revised Annual Taxable Income: ${formatPkr(calculation.revisedIncome)}`,
      `Tax basis: Pakistan salaried individual rates, tax year ${taxSource.taxYear}`,
    ].join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setError('Clipboard access is unavailable in this browser. You can still read the results here.')
    }
  }

  return (
    <main className="page-shell">
      <nav className="topbar" aria-label="Main">
        <a className="brand" href="#top" aria-label="OGDCL tax calculator home">
          <img className="brand-logo" src="/ogdc-logo.avif" alt="OGDC — the energy" />
          <span className="brand-divider" aria-hidden="true" />
          <span className="brand-copy"><strong>ADDITIONAL TAX</strong><small>EMPLOYEE CALCULATOR</small></span>
        </a>
        <span className="topbar-note"><span className="live-dot" /> Personal finance · Tax year 2026–27</span>
      </nav>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> YOUR PAY, MADE CLEAR</div>
          <h1>Know what you’ll<br className="desktop-break" /> <em>take home.</em></h1>
          <p>Estimate the tax on a one-time additional payment and see your net amount in seconds.</p>
          <div className="hero-proof"><span className="proof-icon"><ShieldCheck size={16} /></span> Calculated privately on your device</div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="art-card">
            <div className="art-card-head"><span className="art-tag">EXTRA PAY</span><Sparkles size={17} /></div>
            <div className="art-amount">+ 250,000</div>
            <div className="art-card-foot"><span>Estimated take-home</span><span className="art-check"><Check size={13} /></span></div>
            <div className="art-rule"><span /></div>
            <div className="art-card-foot muted"><span>Tax calculated progressively</span><span>↗</span></div>
          </div>
          <div className="art-bubble bubble-top"><ArrowUpRight size={15} /> One-time amount</div>
          <div className="art-bubble bubble-bottom"><ArrowDownRight size={15} /> Tax on the difference</div>
          <span className="art-star star-one">✳</span><span className="art-star star-two">✳</span>
        </div>
      </section>

      <section className="calculator-layout" aria-label="Additional income tax calculator">
        <div className="form-card">
          <div className="card-heading">
            <div><span className="step-label">01 / YOUR DETAILS</span><h2>Let’s work it out.</h2></div>
            <span className="private-badge"><span /> Private</span>
          </div>
          <div className="field-group">
            <label htmlFor="annual-income">Ann. Taxable Inc. <span>(PKR)</span></label>
            <div className="input-wrap"><span className="currency-prefix">PKR</span><input id="annual-income" type="text" inputMode="numeric" autoComplete="off" placeholder="Enter annual taxable income" value={income} onChange={(event) => { setIncome(inputDisplay(event.target.value)); setError('') }} onKeyDown={(event) => { if (event.key === 'Enter') calculate() }} /></div>
            <p className="helper">Find this figure on your OGDCL salary slip under Income Tax Details.</p>
          </div>
          <div className="field-group second-field">
            <label htmlFor="extra-amount">Extra Amount <span>(PKR)</span></label>
            <div className="input-wrap"><span className="currency-prefix">PKR</span><input id="extra-amount" type="text" inputMode="numeric" autoComplete="off" placeholder="Enter expected additional amount" value={extra} onChange={(event) => { setExtra(inputDisplay(event.target.value)); setError('') }} onKeyDown={(event) => { if (event.key === 'Enter') calculate() }} /></div>
            <p className="helper">A one-time payment added to your annual taxable income.</p>
          </div>
          {error && <p className="error-message" role="alert">{error}</p>}
          <div className="actions"><button className="calculate-button" onClick={calculate}>Calculate Tax <span>↗</span></button><button className="reset-button" onClick={reset}><RotateCcw size={15} /> Reset</button></div>
          <div className="privacy-note"><ShieldCheck size={17} /><span>Your figures stay on this device. Nothing is stored or sent.</span></div>
        </div>

        <div className={`result-card ${calculation ? 'has-result' : ''}`} aria-live="polite">
          {calculation ? (
            <>
              <div className="result-top"><div><span className="step-label light">02 / YOUR ESTIMATE</span><h2>Your take-home.</h2></div><button className="copy-button" onClick={copyResults} aria-label="Copy results"><Clipboard size={15} /> {copied ? 'Copied' : 'Copy'}</button></div>
              <div className="net-block"><span className="net-label">NET AMOUNT RECEIVABLE</span><div className="net-value"><span className="net-currency">PKR</span> {money.format(Math.round(calculation.net))}</div><div className="net-caption">from your one-time payment</div></div>
              <div className="result-grid">
                <ResultItem label="Extra Amount" value={formatPkr(calculation.extra)} />
                <ResultItem label="Additional Income Tax" value={formatPkr(calculation.additionalTax)} accent />
                <ResultItem label="Effective Tax Percentage" value={`${calculation.effectiveRate.toFixed(2)}%`} />
                <ResultItem label="Existing Annual Taxable Income" value={formatPkr(calculation.income)} />
                <ResultItem label="Revised Annual Taxable Income" value={formatPkr(calculation.revisedIncome)} wide />
              </div>
              <p className="result-footnote">Estimate uses annual tax liability before and after the additional payment.</p>
            </>
          ) : (
            <>
              <div className="result-top"><div><span className="step-label light">02 / YOUR ESTIMATE</span><h2>Your take-home.</h2></div><span className="waiting-dot" /></div>
              <div className="empty-result"><span className="empty-symbol"><span>PKR</span><i>—</i></span><p>Your net amount will appear here.</p><small>Enter both amounts to get your estimate.</small></div>
              <div className="result-divider" />
              <div className="formula-note"><span className="formula-mark">∑</span><span><strong>Progressive tax, properly applied.</strong><small>Only the portion entering each tax band is charged at that band’s rate.</small></span></div>
            </>
          )}
        </div>
      </section>

      <footer className="footer"><div className="footer-left"><span className="footer-mark">O</span><span>OGDCL Additional Income Tax Calculator</span></div><div className="footer-source">Rates: <a href={taxSource.url} target="_blank" rel="noreferrer">{taxSource.label}</a> · {taxSource.taxYear}</div></footer>
      <p className="disclaimer">This is an estimate based on the statutory salaried individual slabs (for individuals whose salary income exceeds 75% of taxable income). Actual payroll withholding can differ due to your individual tax circumstances and employer adjustments.</p>
    </main>
  )
}

function ResultItem({ label, value, accent = false, wide = false }: { label: string; value: string; accent?: boolean; wide?: boolean }) {
  return <div className={`result-item ${accent ? 'accent-item' : ''} ${wide ? 'wide-item' : ''}`}><span>{label}</span><strong>{value}</strong></div>
}

export default App
