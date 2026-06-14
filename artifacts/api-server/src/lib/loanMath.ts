const ANNUAL_RATE = 0.10;

export interface LoanCalcResult {
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
  interestRate: number;
}

export interface AmortizationRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

export function calculateLoan(principal: number, years: number): LoanCalcResult {
  const monthlyRate = ANNUAL_RATE / 12;
  const n = years * 12;
  const monthlyPayment =
    (principal * monthlyRate * Math.pow(1 + monthlyRate, n)) /
    (Math.pow(1 + monthlyRate, n) - 1);
  const totalPayment = monthlyPayment * n;
  const totalInterest = totalPayment - principal;

  return {
    monthlyPayment: round2(monthlyPayment),
    totalPayment: round2(totalPayment),
    totalInterest: round2(totalInterest),
    interestRate: ANNUAL_RATE,
  };
}

export function buildAmortizationSchedule(principal: number, years: number): AmortizationRow[] {
  const monthlyRate = ANNUAL_RATE / 12;
  const n = years * 12;
  const { monthlyPayment } = calculateLoan(principal, years);

  const rows: AmortizationRow[] = [];
  let balance = principal;

  for (let month = 1; month <= n; month++) {
    const interest = round2(balance * monthlyRate);
    const principalPaid = round2(monthlyPayment - interest);
    balance = round2(Math.max(0, balance - principalPaid));
    rows.push({
      month,
      payment: round2(monthlyPayment),
      principal: principalPaid,
      interest,
      balance,
    });
  }

  return rows;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
