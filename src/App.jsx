
import { useState } from "react";
import "./App.css";

function App() {
  const [transactions, setTransactions] = useState([
    { id: 1, title: "College Books", category: "Education", amount: 1200, type: "expense" },
    { id: 2, title: "Monthly Allowance", category: "Income", amount: 5000, type: "income" },
    { id: 3, title: "Lunch", category: "Food", amount: 250, type: "expense" }
  ]);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [type, setType] = useState("expense");

  const income = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  function addTransaction(e) {
    e.preventDefault();

    if (!title.trim() || !amount || Number(amount) <= 0) {
      alert("Please enter a valid name and amount.");
      return;
    }

    const newTransaction = {
      id: Date.now(),
      title: title.trim(),
      category: type === "income" ? "Income" : category,
      amount: Number(amount),
      type
    };

    setTransactions([newTransaction, ...transactions]);
    setTitle("");
    setAmount("");
  }

  function deleteTransaction(id) {
    setTransactions(transactions.filter(t => t.id !== id));
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>₹ SpendSmart</h2>
        <p className="menu-title">MAIN MENU</p>
        <div className="menu active">▦ Overview</div>
        <div className="menu">↔ Transactions</div>
        <div className="menu">▤ Reports</div>
        <div className="menu">⚙ Settings</div>
        <div className="profile">
          <div className="avatar">S</div>
          <div><strong>Student</strong><small>Personal Account</small></div>
        </div>
      </aside>

      <main className="main">
        <header>
          <div><p className="eyebrow">PERSONAL FINANCE</p><h1>Dashboard</h1></div>
          <span className="date">{new Date().toLocaleDateString("en-IN")}</span>
        </header>

        <section className="hero">
          <p>WELCOME TO SPENDSMART</p>
          <h2>Make every rupee count.</h2>
          <span>Track your spending. Manage your future.</span>
        </section>

        <section className="stats">
          <div className="stat">
            <p>Total Balance</p>
            <h2>₹{(income - expenses).toLocaleString("en-IN")}</h2>
            <small>Income minus expenses</small>
          </div>
          <div className="stat">
            <p>Total Income</p>
            <h2 className="green">₹{income.toLocaleString("en-IN")}</h2>
            <small>Money received</small>
          </div>
          <div className="stat">
            <p>Total Expenses</p>
            <h2 className="red">₹{expenses.toLocaleString("en-IN")}</h2>
            <small>Money spent</small>
          </div>
        </section>

        <section className="content">
          <div className="card">
            <h3>Add Transaction</h3>
            <p className="muted">Record your income or expenses.</p>

            <form onSubmit={addTransaction}>
              <label>Transaction Name</label>
              <input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Grocery shopping" />

              <label>Amount (₹)</label>
              <input type="number" min="0.01" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Enter amount" />

              <label>Transaction Type</label>
              <select value={type} onChange={e => setType(e.target.value)}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>

              {type === "expense" && <>
                <label>Category</label>
                <select value={category} onChange={e => setCategory(e.target.value)}>
                  <option>Food</option>
                  <option>Travel</option>
                  <option>Education</option>
                  <option>Shopping</option>
                  <option>Bills</option>
                  <option>Entertainment</option>
                  <option>Other</option>
                </select>
              </>}

              <button type="submit">+ Add Transaction</button>
            </form>
          </div>

          <div className="card">
            <div className="list-heading">
              <div><h3>Recent Transactions</h3><p className="muted">Your latest money activity.</p></div>
              <span>{transactions.length} records</span>
            </div>

            {transactions.map(t => (
              <div className="transaction" key={t.id}>
                <div className={"transaction-icon " + t.type}>
                  {t.type === "income" ? "↓" : "↑"}
                </div>
                <div className="transaction-info">
                  <strong>{t.title}</strong>
                  <small>{t.category}</small>
                </div>
                <div className="transaction-amount">
                  <strong className={t.type === "income" ? "green" : "red"}>
                    {t.type === "income" ? "+" : "-"}₹{t.amount.toLocaleString("en-IN")}
                  </strong>
                  <button className="delete" onClick={() => deleteTransaction(t.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer>SpendSmart © 2026 · Manage money smarter.</footer>
      </main>
    </div>
  );
}

export default App;
