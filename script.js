
const transactionForm = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balance = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");
const errorMessage = document.getElementById("errorMessage");

// Load transactions from localStorage
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// Set today's date automatically
dateInput.value = new Date().toISOString().split("T")[0];

// Add transaction
transactionForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Validation
    if (!description || !amountInput.value || !type || !category || !date) {
        errorMessage.textContent = "Please fill in all fields.";
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        errorMessage.textContent = "Amount must be greater than zero.";
        return;
    }

    if (date > new Date().toISOString().split("T")[0]) {
        errorMessage.textContent = "Date cannot be in the future.";
        return;
    }

    errorMessage.textContent = "";

    const transaction = {
        id: Date.now(),
        description,
        amount,
        type,
        category,
        date
    };

    transactions.push(transaction);

    saveTransactions();
    updateUI();

    transactionForm.reset();
    dateInput.value = new Date().toISOString().split("T")[0];
});

// Save transactions
const saveTransactions = () => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
};

// Update summary and transaction list
function updateUI() {

    let income = 0;
    let expense = 0;

    transactions.forEach(transaction => {
        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expense += transaction.amount;
        }
    });

    totalIncome.textContent = "₹" + income.toFixed(2);
    totalExpense.textContent = "₹" + expense.toFixed(2);
    balance.textContent = "₹" + (income - expense).toFixed(2);

    displayTransactions();
}

// Display transactions
function displayTransactions() {

    transactionList.innerHTML = "";

    if (transactions.length === 0) {
        transactionList.innerHTML =
            '<p class="empty-message">No transactions yet. Add your first transaction!</p>';
        return;
    }

    // Show latest transaction first
    const sortedTransactions = [...transactions].sort(
        (a, b) => b.id - a.id
    );

    sortedTransactions.forEach(transaction => {

        const item = document.createElement("div");

        item.className = `transaction-item ${
            transaction.type === "income" ? "income-item" : "expense-item"
        }`;

        const sign = transaction.type === "income" ? "+" : "-";

        item.innerHTML = `
            <div class="transaction-details">
                <strong>${escapeHTML(transaction.description)}</strong>
                <p>${escapeHTML(transaction.category)} | ${escapeHTML(transaction.date)}</p>
            </div>

            <span class="${transaction.type}-text">
                ${sign}₹${transaction.amount.toFixed(2)}
            </span>

            <button class="delete-btn" data-id="${transaction.id}">
                Delete
            </button>
        `;

        transactionList.appendChild(item);
    });
}

// Prevent HTML injection in descriptions and categories
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Delete transaction
transactionList.addEventListener("click", function(event) {

    if (event.target.classList.contains("delete-btn")) {

        const id = Number(event.target.dataset.id);

        transactions = transactions.filter(
            transaction => transaction.id !== id
        );

        saveTransactions();
        updateUI();
    }
});

// Display saved transactions when page loads
updateUI();
