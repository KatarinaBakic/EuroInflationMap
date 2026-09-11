const API_URL     = 'http://localhost:8080/api/inflation';
var allData       = [];
var sortColumn    = 'inflation_rate';
var sortDirection = 'desc';

fetch(`${API_URL}/periods`)
    .then(r => r.json())
    .then(periods => {
        const select = document.getElementById('periodSelect');
        periods.forEach(p => {
            const opt = document.createElement('option');
            opt.value = p;
            opt.text = p;
            if (p === '2016-03') opt.selected = true;
            select.appendChild(opt);
        });

        select.addEventListener('change', function() {
            loadData(this.value);
        });

        loadData('2016-03');
    });

function loadData(period) {
    fetch(`${API_URL}?period=${period}`)
        .then(r => r.json())
        .then(data => {
            allData = data;
            updateSummary(data);
            renderTable(data);
        });
}

function updateSummary(data) {
    if (data.length === 0) return;
    const rates      = data.map(d => d.inflation_rate).filter(r => r != null);
    const avg= rates.reduce((a, b) => a + b, 0) / rates.length;
    const max= Math.max(...rates);
    const min= Math.min(...rates);

    document.getElementById('totalCount').textContent   = data.length;
    document.getElementById('avgInflation').textContent = avg.toFixed(2) + '%';
    document.getElementById('maxInflation').textContent = max.toFixed(2) + '%';
    document.getElementById('minInflation').textContent = min.toFixed(2) + '%';
}

function renderTable(data) {
    const tbody = document.getElementById('tableBody');

    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="no-data">Nema podataka za ovaj period</td></tr>';
        return;
    }

    const maxRate = Math.max(...data.map(d => Math.abs(d.inflation_rate || 0)));

    tbody.innerHTML = data.map((item, index) => {
        const rate            = item.inflation_rate;
        const cls      = rate > 0 ? 'inflation-positive' : rate < 0 ? 'inflation-negative' : 'inflation-neutral';
        const barWidth= maxRate > 0 ? (Math.abs(rate) / maxRate * 100) : 0;
        const barColor = rate > 0 ? '#c0392b' : '#27ae60';

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${item.country}</td>
                <td>${item.nuts_id}</td>
                <td class="${cls}">${rate != null ? rate.toFixed(2) + '%' : 'N/A'}</td>
                <td>
                    <div class="bar-container">
                        <div class="bar" style="width:${barWidth}%; background:${barColor}"></div>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function filterTable() {
    const search  = document.getElementById('searchInput').value.toLowerCase();
    const filtered= allData.filter(d => d.country.toLowerCase().includes(search));
    renderTable(filtered);
    updateSummary(filtered);
}

function sortByColumn(column) {
    if (sortColumn === column) {
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        sortColumn = column;
        sortDirection = 'asc';
    }
    sortTable();
}

function sortTable() {
    const search= document.getElementById('searchInput').value.toLowerCase();
    const col   = document.getElementById('sortSelect').value || sortColumn;
    const dir   = document.getElementById('sortDir').value || sortDirection;

    let filtered = allData.filter(d => d.country.toLowerCase().includes(search));
    filtered.sort((a, b) => {
        let valA = a[col];
        let valB = b[col];
        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();
        if (valA < valB) return dir === 'asc' ? -1 : 1;
        if (valA > valB) return dir === 'asc' ? 1 : -1;
        return 0;
    });

    renderTable(filtered);
    updateSummary(filtered);
}