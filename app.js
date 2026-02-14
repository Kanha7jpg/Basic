const dashboardData = {
  monthly: [
    { month: "Jan", income: 5400, spending: 3580 },
    { month: "Feb", income: 5600, spending: 3710 },
    { month: "Mar", income: 5450, spending: 3490 },
    { month: "Apr", income: 5900, spending: 3840 },
    { month: "May", income: 6100, spending: 3980 },
    { month: "Jun", income: 6050, spending: 3760 }
  ],
  transactions: [
    { date: "2026-02-12", description: "Salary", category: "Income", amount: 2800 },
    { date: "2026-02-10", description: "Rent", category: "Housing", amount: -1450 },
    { date: "2026-02-09", description: "Groceries", category: "Food", amount: -168 },
    { date: "2026-02-07", description: "Freelance Payment", category: "Income", amount: 420 },
    { date: "2026-02-05", description: "Electric + Internet", category: "Bills", amount: -132 },
    { date: "2026-02-03", description: "ETF Auto-Invest", category: "Investing", amount: -300 }
  ]
};

const fmtCurrency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

function buildMetrics() {
  const totalIncome = dashboardData.monthly.reduce((sum, m) => sum + m.income, 0);
  const totalSpending = dashboardData.monthly.reduce((sum, m) => sum + m.spending, 0);
  const netSavings = totalIncome - totalSpending;
  const savingsRate = (netSavings / totalIncome) * 100;

  const prev = dashboardData.monthly[dashboardData.monthly.length - 2];
  const curr = dashboardData.monthly[dashboardData.monthly.length - 1];
  const incomeDelta = ((curr.income - prev.income) / prev.income) * 100;

  const metrics = [
    { label: "Total Income", value: fmtCurrency.format(totalIncome), delta: `${incomeDelta >= 0 ? "+" : ""}${incomeDelta.toFixed(1)}% vs last month`, up: incomeDelta >= 0 },
    { label: "Total Spending", value: fmtCurrency.format(totalSpending), delta: "Includes fixed + variable costs", up: true },
    { label: "Net Savings", value: fmtCurrency.format(netSavings), delta: netSavings > 0 ? "Money left after spending" : "Overspent this period", up: netSavings > 0 },
    { label: "Savings Rate", value: `${savingsRate.toFixed(1)}%`, delta: savingsRate >= 20 ? "On track for long-term goals" : "Try reducing monthly spend", up: savingsRate >= 20 }
  ];

  document.getElementById("metrics").innerHTML = metrics.map((m) => `
    <article class="card">
      <h3>${m.label}</h3>
      <div class="value">${m.value}</div>
      <div class="delta ${m.up ? "up" : "down"}">${m.delta}</div>
    </article>
  `).join("");
}

function buildChart() {
  const maxValue = Math.max(...dashboardData.monthly.flatMap((m) => [m.income, m.spending]));
  const chart = document.getElementById("cashflowChart");

  chart.innerHTML = dashboardData.monthly.map((m) => {
    const incomeHeight = Math.round((m.income / maxValue) * 170);
    const spendingHeight = Math.round((m.spending / maxValue) * 170);

    return `
      <div class="bar-group" title="${m.month}">
        <div class="bar income" style="height:${incomeHeight}px"></div>
        <div class="bar expense" style="height:${spendingHeight}px"></div>
        <div class="bar-label">${m.month}</div>
      </div>
    `;
  }).join("");

  const totalIncome = dashboardData.monthly.reduce((sum, m) => sum + m.income, 0);
  const totalSpending = dashboardData.monthly.reduce((sum, m) => sum + m.spending, 0);
  const savingsRate = ((totalIncome - totalSpending) / totalIncome) * 100;

  document.getElementById("trendTag").textContent = `${savingsRate.toFixed(1)}% savings rate`;
}

function buildTransactions() {
  const body = document.getElementById("transactionsBody");
  body.innerHTML = dashboardData.transactions.map((t) => {
    const cls = t.amount >= 0 ? "amt-pos" : "amt-neg";
    const amount = t.amount >= 0 ? fmtCurrency.format(t.amount) : `-${fmtCurrency.format(Math.abs(t.amount))}`;

    return `
      <tr>
        <td>${t.date}</td>
        <td>${t.description}</td>
        <td>${t.category}</td>
        <td class="right ${cls}">${amount}</td>
      </tr>
    `;
  }).join("");
}

buildMetrics();
buildChart();
buildTransactions();