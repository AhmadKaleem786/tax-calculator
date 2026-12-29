/**
 * Pakistan salaried individual tax rates in the Finance Act 2026,
 * First Schedule, Part I, Division I, clause (2).
 * Applies to tax year 2027 (income earned from 1 July 2026 to 30 June 2027).
 */
export const taxSlabs = [
  { threshold: 600_000, baseTax: 0, rate: 0 },
  { threshold: 1_200_000, baseTax: 6_000, rate: 0.11 },
  { threshold: 2_200_000, baseTax: 116_000, rate: 0.20 },
  { threshold: 3_200_000, baseTax: 316_000, rate: 0.25 },
  { threshold: 4_100_000, baseTax: 541_000, rate: 0.29 },
  { threshold: 5_600_000, baseTax: 976_000, rate: 0.32 },
  { threshold: 7_000_000, baseTax: 1_424_000, rate: 0.35 },
] as const

// Finance Act 2026 amended section 4AB to state that no surcharge is payable.
// This therefore does not add the former 9% surcharge to salaried tax liability.

export const taxSource = {
  label: 'Finance Act 2026 · First Schedule, Part I, Division I',
  url: 'https://download1.fbr.gov.pk/Docs/20266291261044366FinanceAct2026.pdf#page=54',
  taxYear: '2026–27',
}

/** Income tax payable on annual taxable salary, using the applicable marginal band. */
export function calculateAnnualTax(income: number): number {
  if (income <= 600_000) return 0
  let slab: (typeof taxSlabs)[number] = taxSlabs[0]
  for (const candidate of taxSlabs) {
    if (income > candidate.threshold) slab = candidate
    else break
  }
  return slab.baseTax + (income - slab.threshold) * slab.rate
}
