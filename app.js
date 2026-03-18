// Employee Management App - Core Logic (Executive Version)
// Developed by Abafer Al-Bahrani

document.addEventListener('DOMContentLoaded', () => {
    // --- Core State ---
    const initialDummyData = [
        { id: '1', name: 'أحمد علي', role: 'مدير العمليات', dept: 'الإدارة', dailyRate: 25000, daysWorked: 22, absentDays: 1, leaveDays: 2, deductions: 5000, bonuses: 15000, status: 'active' },
        { id: '2', name: 'سارة حسن', role: 'مصممة واجهات', dept: 'التقنية', dailyRate: 20000, daysWorked: 20, absentDays: 0, leaveDays: 0, deductions: 0, bonuses: 5000, status: 'active' },
        { id: '3', name: 'محمد البحراني', role: 'مطور تطبيقات', dept: 'التقنية', dailyRate: 35000, daysWorked: 18, absentDays: 2, leaveDays: 1, deductions: 10000, bonuses: 50000, status: 'active' }
    ];

    let employees = JSON.parse(localStorage.getItem('employees')) || initialDummyData;
    let editingId = null;

    // --- DOM Elements ---
    const employeeList = document.getElementById('employee-list');
    const reportsList = document.getElementById('reports-list');
    const totalCount = document.getElementById('total-employees');
    const budgetDisplay = document.getElementById('active-employees');
    const searchInput = document.getElementById('search-input');
    const modal = document.getElementById('employee-modal');
    const employeeForm = document.getElementById('employee-form');
    const navItems = document.querySelectorAll('.nav-item');
    const exportBtn = document.getElementById('export-csv');

    // --- Functions ---
    const saveData = () => {
        localStorage.setItem('employees', JSON.stringify(employees));
        renderEmployees(searchInput.value);
        renderReports();
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('ar-IQ').format(amount) + ' د.ع';
    };

    const updateStats = () => {
        if (totalCount) totalCount.textContent = employees.length;
        const totalBudget = employees.reduce((sum, emp) => {
            const base = (emp.dailyRate || 0) * (emp.daysWorked || 0);
            return sum + (base - (emp.deductions || 0) + (emp.bonuses || 0));
        }, 0);
        
        if (budgetDisplay) budgetDisplay.textContent = formatCurrency(totalBudget);
        
        const repBudget = document.getElementById('rep-total-budget');
        const repAvg = document.getElementById('rep-avg-salary');
        if (repBudget) repBudget.textContent = formatCurrency(totalBudget);
        if (repAvg) {
            const avg = employees.length > 0 ? totalBudget / employees.length : 0;
            repAvg.textContent = formatCurrency(Math.round(avg));
        }
    };

    const renderEmployees = (filterText = '') => {
        if (!employeeList) return;
        employeeList.innerHTML = '';
        const filtered = employees.filter(emp => emp.name.toLowerCase().includes(filterText.toLowerCase()));

        filtered.forEach(emp => {
            const totalSalary = ((emp.dailyRate || 0) * (emp.daysWorked || 0)) - (emp.deductions || 0) + (emp.bonuses || 0);
            const card = document.createElement('div');
            card.className = 'emp-card glass';
            card.innerHTML = `
                <div class="emp-avatar"><i class="fa-solid fa-user-tie"></i></div>
                <div class="emp-details">
                    <h3>${emp.name}</h3>
                    <p>${emp.role}</p>
                    <div class="emp-stats-mini">
                        <span style="color:#10b981"><i class="fa-solid fa-check"></i> ${emp.daysWorked}</span>
                        <span style="color:#f59e0b"><i class="fa-solid fa-star"></i> ${formatCurrency(emp.bonuses || 0)}</span>
                    </div>
                </div>
                <div class="emp-actions-column">
                    <div class="salary-box">${formatCurrency(totalSalary)}</div>
                    <div class="action-btns">
                        <button class="btn-action edit-btn" data-id="${emp.id}"><i class="fa-solid fa-pen"></i></button>
                    </div>
                </div>
            `;
            employeeList.appendChild(card);
        });
        updateStats();
    };

    const renderReports = () => {
        if (!reportsList) return;
        reportsList.innerHTML = '';
        employees.forEach(emp => {
            const base = (emp.dailyRate || 0) * (emp.daysWorked || 0);
            const total = base - (emp.deductions || 0) + (emp.bonuses || 0);
            const card = document.createElement('div');
            card.className = 'report-card glass';
            card.innerHTML = `
                <div class="report-header"><h4>${emp.name}</h4><span class="dept-tag">${emp.dept}</span></div>
                <div class="stat-row"><span>الأساسي:</span><span>${formatCurrency(base)}</span></div>
                <div class="stat-row"><span>المكافآت:</span><span style="color:#10b981">+${formatCurrency(emp.bonuses || 0)}</span></div>
                <div class="stat-row"><span>الخصومات:</span><span style="color:#ef4444">-${formatCurrency(emp.deductions || 0)}</span></div>
                <div class="stat-row" style="border-top:1px solid #333; padding-top:5px"><span>الصافي:</span><span class="val">${formatCurrency(total)}</span></div>
                <div class="progress-bar-container">
                    <div class="progress-segment p-work" style="width: ${Math.min(emp.daysWorked * 4, 100)}%"></div>
                </div>
            `;
            reportsList.appendChild(card);
        });
    };

    // --- Export Logic ---
    if (exportBtn) {
        exportBtn.onclick = () => {
            let csv = 'الاسم,الوظيفة,القسم,الراتب اليومي,العمل,الغياب,المكافآت,الخصومات,المجموع\n';
            employees.forEach(e => {
                const total = (e.dailyRate * e.daysWorked) + (e.bonuses || 0) - (e.deductions || 0);
                csv += `${e.name},${e.role},${e.dept},${e.dailyRate},${e.daysWorked},${e.absentDays},${e.bonuses || 0},${e.deductions || 0},${total}\n`;
            });
            const blob = new Blob(["\ufeff" + csv], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.setAttribute("download", "Employees_Report_Abafer.csv");
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        };
    }

    // Nav navigation
    navItems.forEach(item => {
        item.onclick = (e) => {
            e.preventDefault();
            const view = item.dataset.view;
            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');
            document.getElementById('view-dashboard').style.display = view === 'dashboard' ? 'block' : 'none';
            document.getElementById('view-reports').style.display = view === 'reports' ? 'block' : 'none';
            if (view === 'reports') renderReports();
        };
    });

    // Event Delegation
    employeeList.addEventListener('click', (e) => {
        const btn = e.target.closest('.edit-btn');
        if (btn) {
            const emp = employees.find(x => x.id === btn.dataset.id);
            if (emp) {
                editingId = emp.id;
                document.getElementById('emp-name').value = emp.name;
                document.getElementById('emp-role').value = emp.role;
                document.getElementById('emp-dept').value = emp.dept;
                document.getElementById('emp-daily-rate').value = emp.dailyRate;
                document.getElementById('emp-days').value = emp.daysWorked;
                document.getElementById('emp-absent').value = emp.absentDays || 0;
                document.getElementById('emp-leave').value = emp.leaveDays || 0;
                document.getElementById('emp-deduction').value = emp.deductions || 0;
                document.getElementById('emp-bonus').value = emp.bonuses || 0;
                modal.classList.add('open');
            }
        }
    });

    employeeForm.onsubmit = (e) => {
        e.preventDefault();
        const data = {
            id: editingId || Date.now().toString(),
            name: document.getElementById('emp-name').value,
            role: document.getElementById('emp-role').value,
            dept: document.getElementById('emp-dept').value,
            dailyRate: parseInt(document.getElementById('emp-daily-rate').value) || 0,
            daysWorked: parseInt(document.getElementById('emp-days').value) || 0,
            absentDays: parseInt(document.getElementById('emp-absent').value) || 0,
            leaveDays: parseInt(document.getElementById('emp-leave').value) || 0,
            deductions: parseInt(document.getElementById('emp-deduction').value) || 0,
            bonuses: parseInt(document.getElementById('emp-bonus').value) || 0,
            status: 'active'
        };
        if (editingId) {
            const idx = employees.findIndex(x => x.id === editingId);
            employees[idx] = data;
        } else employees.push(data);
        saveData();
        modal.classList.remove('open');
    };

    document.getElementById('open-add-modal').onclick = () => { editingId = null; employeeForm.reset(); modal.classList.add('open'); };
    document.getElementById('close-modal').onclick = () => modal.classList.remove('open');

    renderEmployees();
});
