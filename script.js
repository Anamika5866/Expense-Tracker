 let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
        const balanceEl = document.getElementById('balance');
        const incomeEl = document.getElementById('income');
        const expenseEl = document.getElementById('expense');
        const form = document.getElementById('transaction-form');
        const transactionsTable = document.getElementById('transactions-table').getElementsByTagName('tbody')[0];
        const chartContainer = document.getElementById('chart-container');
        const clearStorageBtn = document.getElementById('clear-storage');

        function updateBalance() {
            const balance = transactions.reduce((acc, transaction) => {
                if (transaction.type === 'income') {
                    return acc + transaction.amount;
                } else {
                    return acc - transaction.amount;
                }
            }, 0);

            const income = transactions
                .filter(transaction => transaction.type === 'income')
                .reduce((acc, transaction) => acc + transaction.amount, 0);

            const expense = transactions
                .filter(transaction => transaction.type === 'expense')
                .reduce((acc, transaction) => acc + transaction.amount, 0);

            balanceEl.textContent = `$${balance.toFixed(2)}`;
            incomeEl.textContent = `$${income.toFixed(2)}`;
            expenseEl.textContent = `$${expense.toFixed(2)}`;

            
            [balanceEl, incomeEl, expenseEl].forEach(el => {
                el.style.animation = 'none';
                el.offsetHeight;
                el.style.animation = 'fadeIn 0.5s ease-out';
            });
        }

        function addTransaction(e) {
            e.preventDefault();

            const description = document.getElementById('description').value;
            const amount = parseFloat(document.getElementById('amount').value);
            const type = document.getElementById('type').value;
            const category = document.getElementById('category').value;
            const date = new Date().toISOString().split('T')[0];

            const transaction = { description, amount, type, category, date };
            transactions.push(transaction);

            localStorage.setItem('transactions', JSON.stringify(transactions));

            updateBalance();
            displayTransactions();
            updateChart();

            form.reset();

            
            form.style.animation = 'none';
            form.offsetHeight;
            form.style.animation = 'fadeIn 0.5s ease-out';
        }

        function displayTransactions() {
            transactionsTable.innerHTML = '';

            transactions.slice().reverse().forEach((transaction, index) => {
                const row = transactionsTable.insertRow();
                row.className = transaction.type === 'income' ? 'income-row' : 'expense-row';

                const descCell = row.insertCell(0);
                const amountCell = row.insertCell(1);
                const typeCell = row.insertCell(2);
                const categoryCell = row.insertCell(3);
                const dateCell = row.insertCell(4);

                descCell.textContent = transaction.description;
                amountCell.textContent = `$${transaction.amount.toFixed(2)}`;
                typeCell.textContent = transaction.type;
                categoryCell.textContent = transaction.category;
                dateCell.textContent = transaction.date;

               
                row.style.animation = `fadeIn 0.5s ease-out ${index * 0.1}s`;
            });
        }

        function updateChart() {
            const categories = {};
            transactions.forEach(transaction => {
                if (transaction.type === 'expense') {
                    if (categories[transaction.category]) {
                        categories[transaction.category] += transaction.amount;
                    } else {
                        categories[transaction.category] = transaction.amount;
                    }
                }
            });

            const labels = Object.keys(categories);
            const data = Object.values(categories);

            if (window.myChart) {
                window.myChart.destroy();
            }

            const isDarkMode = document.body.classList.contains('dark-mode');
            const chartColors = isDarkMode 
                ? ['#ff6384', '#36a2eb', '#ffce56', '#4bc0c0', '#9966ff', '#ff9f40']
                : ['#ff9ff3', '#54a0ff', '#5f27cd', '#48dbfb', '#ff6b6b', '#10ac84'];

            const ctx = document.getElementById('expense-chart').getContext('2d');
            window.myChart = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: labels,
                    datasets: [{
                        data: data,
                        backgroundColor: chartColors,
                        borderColor: isDarkMode ? '#2d3436' : 'white',
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        title: {
                            display: true,
                            text: 'Expense Breakdown by Category',
                            font: {
                                size: 18
                            },
                            color: isDarkMode ? '#e0e0e0' : '#2d3436'
                        },
                        legend: {
                            position: 'right',
                            labels: {
                                color: isDarkMode ? '#e0e0e0' : '#2d3436'
                            }
                        }
                    },
                    animation: {
                        animateScale: true,
                        animateRotate: true
                    }
                }
            });
        }

        function clearStorage() {
            if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
                localStorage.removeItem('transactions');
                transactions = [];
                updateBalance();
                displayTransactions();
                updateChart();
                alert('All data has been cleared.');
            }
        }

        form.addEventListener('submit', addTransaction);
        clearStorageBtn.addEventListener('click', clearStorage);

        const themeToggle = document.getElementById('theme-toggle');
        const body = document.body;

        themeToggle.addEventListener('click', () => {
            body.classList.toggle('dark-mode');
            localStorage.setItem('dark-mode', body.classList.contains('dark-mode'));
            updateChart();
        });

       
        if (localStorage.getItem('dark-mode') === 'true') {
            body.classList.add('dark-mode');
        }

        updateBalance();
        displayTransactions();
        updateChart();