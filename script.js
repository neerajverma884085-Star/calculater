const display = document.getElementById("display");
const previous = document.getElementById("previous");
let current = "0";
let stored = null;
let operator = null;
let resetNext = false;

function update() { display.textContent = current; }
function inputNumber(number) {
  if (current === "Error" || resetNext) { current = number; resetNext = false; }
  else if (current === "0") current = number;
  else if (current.length < 14) current += number;
  update();
}
function inputDecimal() {
  if (current === "Error" || resetNext) { current = "0"; resetNext = false; }
  if (!current.includes(".")) current += ".";
  update();
}
function calculate(a, b, op) {
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  if (op === "*") return a * b;
  if (op === "/") return b === 0 ? null : a / b;
  return b;
}
function format(value) {
  if (!Number.isFinite(value)) return "Error";
  return String(Number(value.toPrecision(11)));
}
function chooseOperator(nextOperator) {
  if (current === "Error") return;
  const value = Number(current);
  if (operator && !resetNext) {
    const result = calculate(stored, value, operator);
    if (result === null) { current = "Error"; stored = null; operator = null; previous.textContent = "Cannot divide by zero"; update(); return; }
    current = format(result);
  }
  stored = Number(current);
  operator = nextOperator;
  previous.textContent = `${current} ${symbol(nextOperator)}`;
  resetNext = true;
  update();
}
function symbol(op) { return ({ "/":"÷", "*":"×", "-":"−", "+":"+" })[op]; }
function equals() {
  if (!operator || stored === null || current === "Error") return;
  const right = Number(current);
  const expression = `${format(stored)} ${symbol(operator)} ${format(right)} =`;
  const result = calculate(stored, right, operator);
  current = result === null ? "Error" : format(result);
  previous.textContent = expression;
  stored = null; operator = null; resetNext = true;
  update();
}
function clearAll() { current = "0"; stored = null; operator = null; resetNext = false; previous.textContent = ""; update(); }
function deleteLast() {
  if (current === "Error" || resetNext) { current = "0"; resetNext = false; }
  else current = current.length > 1 ? current.slice(0, -1) : "0";
  update();
}
function toggleSign() { if (current !== "0" && current !== "Error") current = current.startsWith("-") ? current.slice(1) : "-" + current; update(); }

document.querySelector(".keys").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.number !== undefined) inputNumber(button.dataset.number);
  if (button.dataset.operator) chooseOperator(button.dataset.operator);
  const action = button.dataset.action;
  if (action === "decimal") inputDecimal();
  if (action === "equals") equals();
  if (action === "clear") clearAll();
  if (action === "delete") deleteLast();
  if (action === "sign") toggleSign();
});

document.addEventListener("keydown", event => {
  if (/^[0-9]$/.test(event.key)) inputNumber(event.key);
  else if (event.key === ".") inputDecimal();
  else if (["+", "-", "*", "/"].includes(event.key)) chooseOperator(event.key);
  else if (event.key === "Enter" || event.key === "=") { event.preventDefault(); equals(); }
  else if (event.key === "Backspace") deleteLast();
  else if (event.key === "Escape") clearAll();
});
