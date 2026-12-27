
import { useState, useEffect } from "react";
import "./App.css";

const API = "http://localhost:5000/api/transactions";

function App() {
  const [transactions, setTransactions] = useState([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [type, setType] = useState("expense");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [activePage, setActivePage] = useState("Overview");

  async function loadTransactions() {
    try {
      const response = await fetch(API);
      if (!response.ok) throw new Error("Could not load transactions");
      setTransactions(await response.json());
    } catch {
      setMessage("Cannot connect to server. Please check the backend.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTransactions();
  }, []);

  const income = transactions.filter(t => t.type === "income").reduce((sum, t) => sum + Number(t.amount), 0);
  const expenses = transactions.filter(t => t.type === "expense").reduce((sum, t) => sum + Number(t.amount), 0);
  const balance = income - expenses;

  async function addTransaction(e) {
    e.preventDefault();
    setMessage("");

    if (!title.trim() || !amount || Number(amount) <= 0) {
      setMessage("Enter a valid name and amount.");
      return;
    }

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          amount: Number(amount),
          type,
          category: type === "income" ? "Income" : category
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not add transaction");

      setTransactions(previous => [data, ...previous]);
      setTitle("");
      setAmount("");
      setMessage("Transaction saved successfully!");
    } catch (error) {
      setMessage(error.message || "Could not connect to server.");
    }
  }

  async function deleteTransaction(id) {
    try {
      const response = await fetch(`${API}/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Could not delete transaction");
      setTransactions(previous => previous.filter(t => t._id !== id));
      setMessage("Transaction deleted.");
    } catch (error) {
      setMessage(error.message);
    }
  }

  function TransactionList() {
    if (loading) return <p>Loading transactions...</p>;
    if (transactions.length === 0) return <p className="muted">No transactions yet. Add your first one!</p>;

    return transactions.map(t => (
      <div className="transaction" key={t._id}>
        <div className={"transaction-icon " + t.type}>{t.type === "income" ? "↓" : "↑"}</div>
        <div className="transaction-info">
          <strong>{t.title}</strong>
          <small>{t.category} · {new Date(t.date || t.createdAt).toLocaleDateString("en-IN")}</small>
        </div>
        <div className="transaction-amount">
          <strong className={t.type === "income" ? "green" : "red"}>
            {t.type === "income" ? "+" : "-"}₹{Number(t.amount).toLocaleString("en-IN")}
          </strong>
          <button type="button" className="delete" onClick={() => deleteTransaction(t._id)}>Delete</button>
        </div>
      </div>
    ));
  }

  function AddTransactionForm() {
    return (
      <div className="card">
        <h3>Add Transaction</h3>
        <p className="muted">Record your income or expenses.</p>
        <form onSubmit={addTransaction}>
          <label>Transaction Name</label>
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Grocery shopping" required />
          <label>Amount (₹)</label>
          <input type="number" min="0.01" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Enter amount" required />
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
        {message && <p className="muted">{message}</p>}
      </div>
    );
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>₹ SpendSmart</h2>
        <p className="menu-title">MAIN MENU</p>

        {["Overview", "Transactions", "Reports", "Settings"].map((page, index) => (
          <div
            key={page}
            className={"menu " + (activePage === page ? "active" : "")}
            onClick={() => {
              setActivePage(page);
              setMessage("");
            }}
          >
            {["▦", "↔", "▤", "⚙"][index]} {page}
          </div>
        ))}

        <div className="profile">
          <div className="avatar">S</div>
          <div><strong>Student</strong><small>Personal Account</small></div>
        </div>
      </aside>

      <main className="main">
        <header>
          <div>
            <p className="eyebrow">PERSONAL FINANCE</p>
            <h1>{activePage === "Overview" ? "Dashboard" : activePage}</h1>
          </div>
          <span className="date">{new Date().toLocaleDateString("en-IN")}</span>
        </header>

        {activePage === "Overview" && <>
          <section className="hero">
            <p>WELCOME TO SPENDSMART</p>
            <h2>Make every rupee count.</h2>
            <span>Track your spending. Manage your future.</span>
          </section>

          <section className="stats">
            <div className="stat">
              <p>Total Balance</p>
              <h2>₹{balance.toLocaleString("en-IN")}</h2>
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
            <AddTransactionForm />
            <div className="card">
              <div className="list-heading">
                <div><h3>Recent Transactions</h3><p className="muted">Your latest money activity.</p></div>
                <span>{transactions.length} records</span>
              </div>
              <TransactionList />
              <button type="button" onClick={() => setActivePage("Transactions")}>View all transactions</button>
            </div>
          </section>
        </>}

        {activePage === "Transactions" && <>
          <section className="stats">
            <div className="stat"><p>All Transactions</p><h2>{transactions.length}</h2><small>Saved records</small></div>
            <div className="stat"><p>Total Income</p><h2 className="green">₹{income.toLocaleString("en-IN")}</h2></div>
            <div className="stat"><p>Total Expenses</p><h2 className="red">₹{expenses.toLocaleString("en-IN")}</h2></div>
          </section>
          <section className="content">
            <AddTransactionForm />
            <div className="card">
              <h3>All Transactions</h3>
              <p className="muted">View or delete saved records.</p>
              <TransactionList />
            </div>
          </section>
        </>}

        {activePage === "Reports" && <>
          <section className="hero">
            <p>YOUR FINANCIAL SUMMARY</p>
            <h2>Understand your money.</h2>
            <span>A quick look at your income and spending.</span>
          </section>
          <section className="stats">
            <div className="stat">
              <p>Total Income</p>
              <h2 className="green">₹{income.toLocaleString("en-IN")}</h2>
              <small>{transactions.filter(t => t.type === "income").length} income records</small>
            </div>
            <div className="stat">
              <p>Total Expenses</p>
              <h2 className="red">₹{expenses.toLocaleString("en-IN")}</h2>
              <small>{transactions.filter(t => t.type === "expense").length} expense records</small>
            </div>
            <div className="stat">
              <p>Net Balance</p>
              <h2>₹{balance.toLocaleString("en-IN")}</h2>
              <small>Income minus expenses</small>
            </div>
          </section>
          <div className="card">
            <h3>Expenses by Category</h3>
            {expenses === 0 ? <p className="muted">Add expense transactions to see your category report.</p> :
              [...new Set(transactions.filter(t => t.type === "expense").map(t => t.category || "Other"))].map(cat => {
                const total = transactions.filter(t => t.type === "expense" && (t.category || "Other") === cat).reduce((sum, t) => sum + Number(t.amount), 0);
                return (
                  <div className="transaction" key={cat}>
                    <div className="transaction-info">
                      <strong>{cat}</strong>
                      <small>{Math.round(total / expenses * 100)}% of expenses</small>
                    </div>
                    <div className="transaction-amount"><strong>₹{total.toLocaleString("en-IN")}</strong></div>
                  </div>
                );
              })}
          </div>
        </>}

        {activePage === "Settings" && <>
          <section className="hero">
            <p>ACCOUNT PREFERENCES</p>
            <h2>Your SpendSmart account</h2>
            <span>Basic information and app preferences.</span>
          </section>
          <div className="card">
            <h3>Profile</h3>
            <p className="muted">Account name</p>
            <strong>Student</strong>
            <p className="muted">Account type</p>
            <strong>Personal Account</strong>
            <p className="muted">Currency</p>
            <strong>Indian Rupee (₹ INR)</strong>
            <p className="muted">Data storage</p>
            <strong>MongoDB database</strong>
            <p className="muted">Your transactions are stored in your connected database and can be managed from the Transactions page.</p>
            <button type="button" onClick={() => setActivePage("Overview")}>Back to Overview</button>
          </div>
        </>}

        <footer>SpendSmart © 2026 · Manage money smarter.</footer>
      </main>
    </div>
  );
}

export default App;
