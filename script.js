// 1. MANAJEMEN LOGOUT
function handleLogout() {
    if(confirm("Apakah Anda ingin mengunci kembali sistem kasir dan keluar?")) {
        localStorage.removeItem('kasir_akses_aktif');
        window.location.replace('login.html');
    }
}

// 2. DATA PRODUK BAWAAN
const defaultProducts = [
    { id: 1, name: "Kopi Espresso", price: 18000, icon: "fa-mug-hot" },
    { id: 2, name: "Matcha Latte", price: 22000, icon: "fa-mug-hot" },
    { id: 3, name: "Croissant Keju", price: 25000, icon: "fa-bread-slice" },
    { id: 4, name: "Red Velvet Cake", price: 28000, icon: "fa-cake-candles" },
    { id: 5, name: "Ice Thai Tea", price: 15000, icon: "fa-glass-water" },
    { id: 6, name: "Kentang Goreng", price: 17000, icon: "fa-bowl-food" }
];

let products = JSON.parse(localStorage.getItem('kasir_products')) || defaultProducts;
let cart = [];

function renderProducts() {
    const grid = document.getElementById('productsGrid');
    if(!grid) return;
    grid.innerHTML = '';
    
    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.onclick = () => addToCart(product.id);
        card.innerHTML = `
            <i class="fa-solid ${product.icon} product-icon"></i>
            <h3>${product.name}</h3>
            <p class="price">Rp ${product.price.toLocaleString('id-ID')}</p>
        `;
        grid.appendChild(card);
    });
    renderAdminProductList();
}

function addNewProduct(event) {
    event.preventDefault();
    const nameInput = document.getElementById('newProdName');
    const priceInput = document.getElementById('newProdPrice');
    const iconInput = document.getElementById('newProdIcon');
    const trimmedName = nameInput.value.trim();

    const isDuplicate = products.some(product => product.name.toLowerCase() === trimmedName.toLowerCase());
    if (isDuplicate) {
        alert(`Gagal! Produk "${trimmedName}" sudah ada.`);
        return; 
    }

    const newProduct = { id: Date.now(), name: trimmedName, price: parseInt(priceInput.value), icon: iconInput.value };
    products.push(newProduct);
    localStorage.setItem('kasir_products', JSON.stringify(products));
    nameInput.value = ''; priceInput.value = '';
    renderProducts();
}

function deleteProduct(id) {
    if (confirm("Hapus item dari etalase?")) {
        products = products.filter(p => p.id !== id);
        localStorage.setItem('kasir_products', JSON.stringify(products));
        cart = cart.filter(item => item.id !== id);
        updateCartUI();
        renderProducts();
    }
}

function renderAdminProductList() {
    const listContainer = document.getElementById('adminProductList');
    if (!listContainer) return;
    listContainer.innerHTML = '';
    products.forEach(product => {
        const row = document.createElement('div');
        row.style = "display:flex; justify-content:space-between; align-items:center; background:rgba(255,255,255,0.05); padding:10px; border-radius:8px;";
        row.innerHTML = `
            <span><i class="fa-solid ${product.icon}"></i> ${product.name} - Rp ${product.price.toLocaleString('id-ID')}</span>
            <button onclick="deleteProduct(${product.id})" style="background:none; border:none; color:#ef4444; cursor:pointer;"><i class="fa-solid fa-trash-can"></i></button>
        `;
        listContainer.appendChild(row);
    });
}

function openAdminModal() { document.getElementById('adminModal').classList.add('active'); }
function closeAdminModal() { document.getElementById('adminModal').classList.remove('active'); }

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) { existingItem.qty++; } else { cart.push({ ...product, qty: 1 }); }
    updateCartUI();
}

function changeQty(productId, amount) {
    const item = cart.find(p => p.id === productId);
    if (!item) return;
    item.qty += amount;
    if (item.qty <= 0) { cart = cart.filter(p => p.id !== productId); }
    updateCartUI();
}

function updateCartUI() {
    const cartItemsContainer = document.getElementById('cartItems');
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<div class="empty-cart-msg">Keranjang masih kosong</div>';
        document.getElementById('subtotal').innerText = "Rp 0";
        document.getElementById('tax').innerText = "Rp 0";
        document.getElementById('total').innerText = "Rp 0";
        return;
    }
    cartItemsContainer.innerHTML = '';
    let subtotal = 0;
    cart.forEach(item => {
        const itemTotal = item.price * item.qty;
        subtotal += itemTotal;
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <div class="item-info"><h4>${item.name}</h4><span>${item.qty}x - Rp ${itemTotal.toLocaleString('id-ID')}</span></div>
            <div class="item-qty-controls">
                <button class="qty-btn" onclick="changeQty(${item.id}, -1)">-</button>
                <span>${item.qty}</span>
                <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
            </div>
        `;
        cartItemsContainer.appendChild(div);
    });
    const tax = subtotal * 0.1;
    const total = subtotal + tax;
    document.getElementById('subtotal').innerText = `Rp ${subtotal.toLocaleString('id-ID')}`;
    document.getElementById('tax').innerText = `Rp ${tax.toLocaleString('id-ID')}`;
    document.getElementById('total').innerText = `Rp ${total.toLocaleString('id-ID')}`;
}

function openPaymentModal() {
    if (cart.length === 0) { alert("Keranjang masih kosong!"); return; }
    document.getElementById('paymentModal').classList.add('active');
    document.getElementById('paymentDetails').innerHTML = ''; 
}
function closePaymentModal() { document.getElementById('paymentModal').classList.remove('active'); }

// LOGIKA PEMBAYARAN - DENGAN GAMBAR QRIS ASLI
function selectPayment(method) {
    const detailsContainer = document.getElementById('paymentDetails');
    const totalPay = document.getElementById('total').innerText;
    let content = `<h4>Pembayaran Menggunakan ${method}</h4>`;
    
    if (method === 'QRIS') {
        content += `
            <p>Silahkan scan QRIS Merchant resmi kami sebesar <strong style="color: #10b981;">${totalPay}</strong></p>
            <div class="qris-container">
                <img src="qris.jpg" alt="QRIS Merchant" class="qris-image">
            </div>
            <p style="font-size:0.85rem; color: var(--text-muted); margin-bottom: 10px;">QRIS a/n: <strong>TOKO OWNER KASIR</strong></p>
            <button class="btn btn-primary" style="display:inline-block; width:auto; padding:10px 20px;" onclick="processSimulation()">Konfirmasi Sudah Bayar</button>
        `;
    } else if (method === 'DANA' || method === 'GOPAY') {
        content += `
            <div style="background:rgba(255,255,255,0.08); padding: 15px; border-radius:12px; margin: 15px 0; text-align:left;">
                <p>Nomor HP ${method}: <strong style="color:#10b981;">0822-5730-8558</strong></p>
                <p>Atas Nama: <strong>ARYA PUTRA DEWANTARA</strong></p>
            </div>
            <p style="margin-bottom:10px;">Total: <strong>${totalPay}</strong></p>
            <button class="btn btn-primary" style="display:inline-block; width:auto; padding:10px 20px;" onclick="processSimulation()">Konfirmasi Sudah Bayar</button>
        `;
    } else if (method === 'SeaBank') {
        content += `
            <div style="background:rgba(255,255,255,0.08); padding: 15px; border-radius:12px; margin: 15px 0; text-align: left;">
                <p>Bank: <strong>SeaBank</strong></p>
                <p>No. Rekening: <strong style="color:#ff5722;">9013 2545 8106</strong></p>
                <p>A/N: <strong>ARYA PUTRA DEWANTARA</strong></p>
            </div>
            <p style="margin-bottom:10px;">Total Transfer: <strong style="color:#10b981;">${totalPay}</strong></p>
            <button class="btn btn-primary" style="display:inline-block; width:auto; padding:10px 20px;" onclick="processSimulation()">Konfirmasi Transfer</button>
        `;
    }
    detailsContainer.innerHTML = content;
}

function processSimulation() { alert("Transaksi Selesai!"); cart = []; updateCartUI(); closePaymentModal(); }

// EXPORT EXCEL & KIRIM EMAIL PENGELOLA LANGSUNG (TANPA EMAILJS)
function exportToExcel() {
    if (cart.length === 0) { alert("Tidak ada data transaksi!"); return; }

    const excelData = cart.map((item, index) => ({
        "No": index + 1, "Nama Produk": item.name, "Harga Satuan (IDR)": item.price, "Jumlah Beli": item.qty, "Total (IDR)": item.price * item.qty
    }));
    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
    const pajak = subtotal * 0;
    const totalAkhir = subtotal + pajak;

    excelData.push({});
    excelData.push({ "Nama Produk": "Subtotal", "Total (IDR)": subtotal });
    excelData.push({ "Nama Produk": "Pajak (0%)", "Total (IDR)": pajak });
    excelData.push({ "Nama Produk": "Total Akhir", "Total (IDR)": totalAkhir });

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Transaksi");

    const tglSkarang = new Date().toLocaleDateString('id-ID');
    const fileName = `Laporan_Kasir_${Date.now()}.xlsx`;
    XLSX.writeFile(workbook, fileName); // Simpan arsip file lokal

    // TRIGGER EMAIL KE PENGELOLA
    const emailPengelola = "ap06092007@gmail.com"; // 👈 GANTI DENGAN EMAIL OWNER
    const subjekEmail = encodeURIComponent(`LAPORAN PENJUALAN KASIR - ${tglSkarang}`);
    
    let pesanEmail = `Halo Pengelola,\n\nBerikut ringkasan omset masuk sistem POS tanggal ${tglSkarang}:\n`;
    pesanEmail += `-----------------------------------------\n`;
    pesanEmail += `TOTAL OMSET MASUK : Rp ${totalAkhir.toLocaleString('id-ID')}\n`;
    pesanEmail += `-----------------------------------------\n\n`;
    pesanEmail += `File penuh (${fileName}) sudah otomatis terunduh di folder 'Downloads' komputer kasir ini. Silakan lampirkan saat mengirim pesan.`;
    
    const isiEmail = encodeURIComponent(pesanEmail);
    alert("Excel diunduh! Aplikasi email akan terbuka otomatis untuk mengirim rekap.");
    window.location.href = `mailto:${emailPengelola}?subject=${subjekEmail}&body=${isiEmail}`;
}

window.onload = renderProducts;