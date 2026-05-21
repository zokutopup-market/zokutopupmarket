let orders = JSON.parse(localStorage.getItem('printerOrders')) || [];
let currentFilter = 'all';
let searchTerm = '';

// Check if admin is logged in
function checkAuth() {
    const isLoggedIn = sessionStorage.getItem('adminLoggedIn');
    if (!isLoggedIn && window.location.pathname.includes('dashboard.html')) {
        const password = prompt('Masukkan password admin:');
        if (password === 'admin123') {
            sessionStorage.setItem('adminLoggedIn', 'true');
        } else {
            alert('Password salah!');
            window.location.href = 'index.html';
        }
    }
}

function logout() {
    sessionStorage.removeItem('adminLoggedIn');
    window.location.href = 'index.html';
}

function loadOrders() {
    const filteredOrders = getFilteredOrders();
    updateStats();
    displayOrders(filteredOrders);
}

function getFilteredOrders() {
    let filtered = orders;
    
    if (currentFilter !== 'all') {
        filtered = filtered.filter(order => order.status === currentFilter);
    }
    
    if (searchTerm) {
        filtered = filtered.filter(order => 
            order.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.phone.includes(searchTerm)
        );
    }
    
    return filtered.sort((a, b) => b.id - a.id);
}

function updateStats() {
    document.getElementById('totalOrders').textContent = orders.length;
    document.getElementById('pendingOrders').textContent = orders.filter(o => o.status === 'pending').length;
    document.getElementById('processOrders').textContent = orders.filter(o => o.status === 'process').length;
    document.getElementById('completedOrders').textContent = orders.filter(o => o.status === 'completed').length;
}

function displayOrders(ordersToShow) {
    const tbody = document.getElementById('ordersTableBody');
    
    if (ordersToShow.length === 0) {
        tbody.innerHTML = '<tr><td colspan="11" class="text-center">Tidak ada pesanan</td></tr>';
        return;
    }
    
    tbody.innerHTML = ordersToShow.map(order => `
        <tr>
            <td>${order.id}</td>
            <td>${order.tanggal}</td>
            <td>${order.name}</td>
            <td>${order.email}</td>
            <td>${order.phone}</td>
            <td>${order.serviceLabel}</td>
            <td>${order.quantity}</td>
            <td>
                <button onclick="viewFile('${order.id}')" class="btn-action btn-view">Lihat File</button>
                <small><br>${order.fileName}</small>
            </td>
            <td>${order.note || '-'}</td>
            <td>
                <span class="status-badge status-${order.status}">
                    ${getStatusLabel(order.status)}
                </span>
            </td>
            <td>
                ${order.status === 'pending' ? `<button onclick="updateStatus(${order.id}, 'process')" class="btn-action btn-process">Proses</button>` : ''}
                ${order.status === 'process' ? `<button onclick="updateStatus(${order.id}, 'completed')" class="btn-action btn-complete">Selesai</button>` : ''}
                <button onclick="deleteOrder(${order.id})" class="btn-action btn-delete">Hapus</button>
            </td>
        </tr>
    `).join('');
}

function getStatusLabel(status) {
    const labels = {
        'pending': 'Pending',
        'process': 'Diproses',
        'completed': 'Selesai'
    };
    return labels[status] || status;
}

function updateStatus(orderId, newStatus) {
    const orderIndex = orders.findIndex(o => o.id === orderId);
    if (orderIndex !== -1) {
        orders[orderIndex].status = newStatus;
        localStorage.setItem('printerOrders', JSON.stringify(orders));
        loadOrders();
        alert(`Status pesanan berhasil diupdate menjadi ${getStatusLabel(newStatus)}`);
    }
}

function deleteOrder(orderId) {
    if (confirm('Apakah Anda yakin ingin menghapus pesanan ini?')) {
        orders = orders.filter(o => o.id !== orderId);
        localStorage.setItem('printerOrders', JSON.stringify(orders));
        loadOrders();
        alert('Pesanan berhasil dihapus');
    }
}

function viewFile(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (order && order.fileData) {
        const win = window.open();
        win.document.write(`
            <html>
                <head>
                    <title>${order.fileName}</title>
                    <style>
                        body { font-family: Arial; padding: 20px; }
                        .file-container { max-width: 800px; margin: 0 auto; }
                        .file-info { margin-bottom: 20px; padding: 10px; background: #f5f5f5; border-radius: 5px; }
                        iframe { width: 100%; height: 500px; border: 1px solid #ddd; }
                        button { padding: 10px 20px; margin-top: 20px; cursor: pointer; }
                    </style>
                </head>
                <body>
                    <div class="file-container">
                        <div class="file-info">
                            <h3>${order.fileName}</h3>
                            <p>Pesanan: ${order.name} - ${order.serviceLabel}</p>
                        </div>
                        ${order.fileType.includes('image') ? 
                            `<img src="${order.fileData}" style="max-width:100%;">` :
                            `<iframe src="${order.fileData}"></iframe>`
                        }
                        <button onclick="window.close()">Tutup</button>
                    </div>
                </body>
            </html>
        `);
    } else {
        alert('File tidak tersedia');
    }
}

function searchOrders() {
    searchTerm = document.getElementById('searchInput').value;
    loadOrders();
}

function filterByStatus() {
    currentFilter = document.getElementById('statusFilter').value;
    loadOrders();
}

// Auto-refresh every 5 seconds
setInterval(() => {
    orders = JSON.parse(localStorage.getItem('printerOrders')) || [];
    loadOrders();
}, 5000);

// Initialize
checkAuth();
loadOrders();