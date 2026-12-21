document.addEventListener('DOMContentLoaded', () => {
    // State management
    let records = JSON.parse(localStorage.getItem('market_records')) || [];
    let editIndex = null;
    let priceChart = null;

    //DOM Elements
    const form = document.getElementById('price-form');
    const container = document.getElementById('price-container');
    const searchInput = document.getElementById('searchInput');
    const filterCategory = document.getElementById('filterCategory');
    const importFile = document.getElementById('importFile');
    const btnImport = document.getElementById('btnImport');
    const btnExport = document.getElementById('btnExport');

    //Edit Modal Elements
    const editModal = document.getElementById('editModal');
    const editForm = document.getElementById('edit-form');
    const btnCancel = document.getElementById('btnCancel');

    //Default Date
    document.getElementById('date').valueAsDate = new Date();

    //Initialize UI
    function init() {
        populateCategories();
        updateAll();
    }

    // --- Core Actions ---

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const newRecord = {
            id: Date.now(),
            itemName: document.getElementById('itemName').value.trim(),
            price: parseFloat(document.getElementById('price').value),
            market: document.getElementById('market').value.trim, 
            category: document.getElementById('category').value.trim().toUpperCase(),
            date: document.getElementById('date').value
        };

        records.push(newRecord);
        saveData();
        form.reset();
        document.getElementById('date').valueAsDate = new Date();
    });

    window.deleteRecord = (id) => {
        records = records.filter(rec => rec.id !== id);
        saveData();
    };

    window.openEditModal = (index) => {
        editIndex = index;
        const rec = records[index];
        document.getElementById('edit-itemName').value = rec.itemName;
        document.getElementById('edit-price').value = rec.price;
        document.getElementById('edit-market').value = rec.market;
        document.getElementById('edit-category').value = rec.category;
        document.getElementById('edit-date').value = rec.date;
        editModal.classList.add('active');
    };

    btnCancel.addEventListener('click', () => {
        editModal.classList.remove('active');
        editIndex = null;
    });

    editForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (editIndex !== null) {
            records[editIndex] = {
                id: records[editIndex].id,
                itemName: document.getElementById('edit-itemName').value.trim(),
                price: parseFloat(document.getElementById('edit-price').value),
                market: document.getElementById('edit-market').value.trim(),
                category: document.getElementById('edit-category').value.trim().toUpperCase(),
                date: document.getElementById('edit-date').value
            };
            saveData();
            editModal.classList.remove('active');
            editIndex = null;
        }
    });

    // --- State & Storage ---
    function saveData() {
        localStorage.setItem('market_records', JSON.stringify(records));
        updateAll();
    }

    function updateAll(){
        populateCategories();
        updateKPIs();
        renderTable();
        renderChart();
    }

    // --- UI Layouts ---

    function populateCategories() {
        const currentSelected = filterCategory.value;
        const categories = [...new Set(records.map(r => r.category))];

        filterCategory.innerHTML = '<option value="ALL">All Categories</option>';
        categories.forEach(cat => {
            const opt = document.createElement('option');
            opt.value = cat;
            opt.textContent = cat;
            filterCategory.appendChild(opt);
        });

        if (categories.includes(currentSelected)) {
            filterCategory.value = currentSelected;
        }
    }

    function updateKPIs() {
        document.getElementById('kpi-total').textContent = records.length;
        const uniqueItems = new Set(records.map(r => r.itemName.toLowerCase()));
        document.getElementById('kpi-unique').textContent = uniqueItems.size;

        if (records.length > 0) {
            const sum = records.reduce((acc, curr) => acc + curr.price, 0);
            const avg = (sum / records.length).toFixed(2);
            document.getElementById('kpi-avg').textContent = `KES ${Number(avg).toLoacaleString()}`;
        } else {
            document.getElementById('kpi-avg').textContent = 'KES 0';
        }
    }

    function renderTable() {
        const searchTerm = searchInput.value.toLowerCase();
        const selectedCat = filterCategory.value;

        const filtered = records.filter(rec => {
            const matchSearch = rec.itemName.toLowerCase().includes(searchTerm) ||
                                rec.market.toLowerCase().includes(searchTerm);
            const matchesCat = selectedCat === 'ALL' || rec.category === selectedCat;
            return matchesSearch && matchesCat;
        }).sort((a, b) => new Date(b.date) - new Date(a.date));

        if (filtered.length === 0) {
            container.innerHTML = '<p style="padding: 1rem; text-align: center;">No matching records found.</p>';
            return;
        }

        let html = `
            <table>
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Item Name</th>
                        <th>Category</th>
                        <th>Market</th>
                        <th>Price</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody
        `;

        filtered.forEach(rec => {
            //Find orginal index for editing
            const originalIndex = records.findIndex(r => r.id === rec.id);
            html += `
                 <tr>
                    <td>${rec.date}</td>
                    <td><strong>${rec.itemName}</strong></td>
                    <td>${rec.category}</td>
                    <td>${rec.market}</td>
                    <td>${Number(rec.price).toLocalStorage()}</td>
                    <td class="actions">
                        <button class="edit-btn" onclick="openEditModal(${originalIndex})">Edit</button>
                        <buttton class="delete-btn" onclick="deleteRecord(${rec.id})">Delete</button>
                    </td>
                </tr>
            `;
        });

        html += `</tbody></table>`;
        container.innerHTML = html;
    }

    function renderChart() {
        const ctx = document.getElementById('priceChart').getContext('2d');

        if(priceChart) {
           priceChart.destroy();
        }

        if (records.length === 0) {
            priceChart = new Chart(ctx, {
                type: 'line',
                data: { datasets: [] },
                options: { responsive: true }
            });
            return;
        }

        //Group by item name
        const grouped = records.reduce((acc, rec) => {
            if (!acc[rec.itemName]) acc[rec.itemName] =[];
            acc[rec.itemName].push({ x: rec.date, y: rec.price });
            return acc;
        }, {});

        const colors = ['#2563eb', '#059669', '#d97706', '#dc2626', '#7c3aed'];
        let colorIndex = 0;

        const datasets = Object.keys(grouped).map((itemName) => {
            const sortedData = grouped[itemName].sort((a, b) => new Date(a.x)- new Date(b.x));
            const color = colors[colorIndex++ % colors.length];
            return {
                label: itemName,
                data: sortedData,
                borderColor: color,
                backgroundColor: color,
                tension: 0.1
            };
        });

        priceChart = new Chart(ctx, {
            type: 'line',
            data: { datasets },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { type: 'category', title: { display: true, text: 'Date' } },
                    y: { title: { display: true, text: 'Price (KES)' } }
                }
            }
        });
    }

    // --- Search & Filters ---

    searchInput.addEventListener('input', renderTable);
    filterCategory.addEventListener('change', renderTable);

    // --- Import / Export ---

    btnExport.addEventListener('click', () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponenet(JSON.stringify(records, null,));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", "market_basket_data.json");
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
    });

    btnImport.addEventListener('click', () => importFile.click());

    importFile.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(evt) {
            try{
                const iported = JSON.parse(evt.target.result);
                if (Array.isArray(imported)) {
                    records = imported;
                    saveData();
                } else {
                    alert('Invalid JSON file format.');
                }
            }  catch (err) {
                alert('Error parsing JSON file.')
            }
        };
        reader.readAsText(file);
    });

    //Start App
    init();
});