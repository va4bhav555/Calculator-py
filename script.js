(() => {
  const expressionEl = document.querySelector("#expression");
  const resultEl = document.querySelector("#result");
  const historyPanel = document.querySelector("#historyPanel");
  const historyList = document.querySelector("#historyList");
  let current = "0", previous = null, operator = null, shouldReset = false;
  let history = [];

  const pretty = value => String(value).replace("*", "×").replace("/", "÷");
  const format = value => {
    if (!Number.isFinite(value)) return "Error";
    return String(Number(value.toPrecision(12)));
  };
  const render = () => {
    expressionEl.textContent = previous !== null && operator ? `${previous} ${pretty(operator)}` : " ";
    resultEl.textContent = current;
  };
  const inputNumber = n => {
    if (shouldReset || current === "Error") { current = n; shouldReset = false; }
    else if (current.length < 14) current = current === "0" ? n : current + n;
    render();
  };
  const calculate = () => {
    if (previous === null || !operator) return;
    const a = Number(previous), b = Number(current);
    let value;
    if (operator === "+") value = a + b;
    if (operator === "-") value = a - b;
    if (operator === "*") value = a * b;
    if (operator === "/") value = b === 0 ? NaN : a / b;
    const answer = format(value);
    history.unshift({ expression: `${previous} ${pretty(operator)} ${current}`, answer });
    history = history.slice(0, 12);
    renderHistory();
    current = answer; previous = null; operator = null; shouldReset = true;
    expressionEl.textContent = history[0].expression + " =";
    resultEl.textContent = current;
  };
  const chooseOperator = op => {
    if (current === "Error") return;
    if (operator && !shouldReset) calculate();
    previous = current; operator = op; shouldReset = true; render();
  };
  const action = name => {
    if (name === "clear") { current = "0"; previous = null; operator = null; shouldReset = false; }
    if (name === "decimal") { if (shouldReset) { current = "0."; shouldReset = false; } else if (!current.includes(".")) current += "."; }
    if (name === "sign" && current !== "0" && current !== "Error") current = current.startsWith("-") ? current.slice(1) : "-" + current;
    if (name === "percent" && current !== "Error") current = format(Number(current) / 100);
    if (name === "backspace" && !shouldReset) current = current.length > 1 ? current.slice(0,-1) : "0";
    if (name === "equals") { calculate(); return; }
    render();
  };
  const renderHistory = () => {
    historyList.innerHTML = "";
    if (!history.length) { historyList.innerHTML = '<p class="empty-history">Your calculations will appear here.</p>'; return; }
    history.forEach(item => {
      const row = document.createElement("div"); row.className = "history-item";
      const expr = document.createElement("span"); expr.textContent = item.expression + " =";
      const answer = document.createElement("strong"); answer.textContent = item.answer;
      row.append(expr, answer); historyList.append(row);
    });
  };
  document.querySelector("#keys").addEventListener("click", e => {
    const key = e.target.closest("button"); if (!key) return;
    if (key.dataset.number !== undefined) inputNumber(key.dataset.number);
    else if (key.dataset.op) chooseOperator(key.dataset.op);
    else if (key.dataset.action) action(key.dataset.action);
  });
  document.querySelector("#historyToggle").addEventListener("click", () => { historyPanel.hidden = !historyPanel.hidden; });
  document.querySelector("#clearHistory").addEventListener("click", () => { history = []; renderHistory(); });
  document.addEventListener("keydown", e => {
    if (/^[0-9]$/.test(e.key)) inputNumber(e.key);
    else if (["+", "-", "*", "/"].includes(e.key)) chooseOperator(e.key);
    else if (e.key === ".") action("decimal");
    else if (e.key === "Enter" || e.key === "=") { e.preventDefault(); action("equals"); }
    else if (e.key === "Backspace") action("backspace");
    else if (e.key === "Escape") action("clear");
    else if (e.key === "%") action("percent");
  });
  render();
})();