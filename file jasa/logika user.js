// Data storage
let orders = JSON.parse(localStorage.getItem('printerOrders')) || [];

document.getElementById('orderForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const fileInput = document.getElementById('file');
    const file = fileInput.files[0];
    
    if (!file) {
        showMessage('Silakan pilih file!', 'error');
        return;
    }
    
    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
        showMessage('File terlalu besar! Maksimal 10MB', 'error');
        return;
    }
    
    const reader = new FileReader();
    
    reader.onload = function(event) {
        const order = {
            id: Date.now(),
            tanggal: new Date().toLocaleString('id-ID'),
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            service: document.getElementById('service').value,
            quantity: document.getElementById('quantity').value || 1,
            fileData: event.target.result,
            fileName: file.name,
            fileType: file.type,
            note: document.getElementById('note').value,
            status: 'pending',
            serviceLabel: getServiceLabel(document.getElementById('service').value)
        };
        
        orders.push(order);
        localStorage.setItem('printerOrders', JSON.stringify(orders));
        
        // Reset form
        document.getElementById('orderForm').reset();
        document.getElementById('printOptions').style.display = 'none';
        
        showMessage('Pesanan berhasil dibuat! Admin akan segera memproses.', 'success');
        
        // Optional: send email notification (simulated)
        console.log('Order created:', order);
    };
    
    reader.readAsDataURL(file);
});

document.getElementById('service').addEventListener('change', function() {
    const printOptions = document.getElementById('printOptions');
    if (this.value.includes('print')) {
        printOptions.style.display = 'block';
    } else {
        printOptions.style.display = 'none';
    }
});

function getServiceLabel(serviceValue) {
    const services = {
        'print_bw': 'Print Hitam Putih',
        'print_color': 'Print Warna',
        'laminate_a4': 'Laminating A4',
        'laminate_a3': 'Laminating A3'
    };
    return services[serviceValue] || serviceValue;
}

function showMessage(msg, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = msg;
    messageDiv.className = `message ${type}`;
    
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 5000);
}