// --- FUNGSI LOGIN (index.html) ---
function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();

    const user = dataPengguna.find(u => u.email === email && u.password === password);
    if (user) {
        sessionStorage.setItem('loggedInUser', JSON.stringify(user));
        window.location.href = 'dashboard.html';
        return;
    }

    showToast('Email atau kata sandi yang Anda masukkan salah.', 'error');
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) {
        alert(message);
        return;
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-title">Login Gagal</div>
        <div class="toast-message">${message}</div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'toastOut 0.3s ease forwards';
        toast.addEventListener('animationend', () => toast.remove());
    }, 3200);
}

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add('modal-open');
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove('modal-open');
}

function showError(message) {
    alert(message);
}

// --- FUNGSI DASHBOARD (dashboard.html) ---
function loadDashboard() {
    const user = JSON.parse(sessionStorage.getItem('loggedInUser'));
    if (!user && window.location.pathname.includes('dashboard.html')) {
        window.location.href = 'index.html';
        return;
    }

    const greetingElement = document.getElementById('greeting');
    if (greetingElement) {
        const hour = new Date().getHours();
        let waktu = 'Malam';
        if (hour >= 5 && hour < 11) waktu = 'Pagi';
        else if (hour >= 11 && hour < 15) waktu = 'Siang';
        else if (hour >= 15 && hour < 18) waktu = 'Sore';

        greetingElement.innerText = `Selamat ${waktu}, ${user ? user.nama : 'Pengguna'}`;
    }
}

function getStatusClass(status) {
    if (/dikirim/i.test(status)) return 'status-dikirim';
    if (/dalam perjalanan/i.test(status)) return 'status-dalam';
    if (/menunggu/i.test(status)) return 'status-menunggu';
    return 'status-dalam';
}

function getProgressValue(status) {
    if (/dikirim/i.test(status)) return 100;
    if (/dalam perjalanan/i.test(status)) return 60;
    if (/menunggu/i.test(status)) return 25;
    return 45;
}

// --- FUNGSI TRACKING (tracking.html) ---
function searchTracking() {
    const noDO = document.getElementById('inputDO').value.trim();
    const resultDiv = document.getElementById('trackingResult');

    // Show loading
    resultDiv.innerHTML = '<div class="spinner"></div>';

    setTimeout(() => {
        const data = dataTracking[noDO];

        if (!data) {
            resultDiv.innerHTML = `
                <div class="card tracking-card">
                    <p style="color:#C1272D; font-weight:700;">Nomor DO tidak ditemukan. Mohon periksa kembali input Anda.</p>
                </div>
            `;
            return;
        }

        const statusClass = getStatusClass(data.status);
        const progress = getProgressValue(data.status);

        let html = `
            <div class="card tracking-card">
                <h3>Data Pengiriman</h3>
                <div class="status-row">
                    <div class="status-block">
                        <p class="status-label">Nama Mahasiswa</p>
                        <p class="status-value">${data.nama}</p>
                    </div>
                    <div class="status-block">
                        <p class="status-label">Status Pengiriman</p>
                        <span class="status-badge ${statusClass}">${data.status}</span>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: 0%"></div>
                        </div>
                    </div>
                </div>
                <div class="status-row">
                    <div class="status-block">
                        <p class="status-label">Ekspedisi</p>
                        <p class="status-value">${data.ekspedisi}</p>
                    </div>
                    <div class="status-block">
                        <p class="status-label">Tanggal Kirim</p>
                        <p class="status-value">${data.tanggalKirim}</p>
                    </div>
                </div>
                <div class="status-row">
                    <div class="status-block">
                        <p class="status-label">Jenis Paket</p>
                        <p class="status-value">${data.paket}</p>
                    </div>
                    <div class="status-block">
                        <p class="status-label">Total Pembayaran</p>
                        <p class="status-value">${data.total}</p>
                    </div>
                </div>
                <div class="timeline">
        `;

        data.perjalanan.forEach((item, index) => {
            html += `
                <div class="timeline-item" style="animation-delay: ${index * 0.1}s">
                    <div class="time">${item.waktu}</div>
                    <div class="desc">${item.keterangan}</div>
                </div>
            `;
        });

        html += `</div></div>`;
        resultDiv.innerHTML = html;

        // Animate progress bar
        setTimeout(() => {
            const fill = resultDiv.querySelector('.progress-fill');
            if (fill) fill.style.width = `${progress}%`;
        }, 500);
    }, 800); // Simulate loading delay
}

// --- FUNGSI STOK (stok.html) ---
function loadStok() {
    const tableBody = document.getElementById('stokTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = '';
    dataBahanAjar.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><img src="${item.cover}" alt="Cover" class="cover-img"></td>
            <td>${item.kodeLokasi}</td>
            <td>${item.kodeBarang}</td>
            <td>${item.namaBarang}</td>
            <td>${item.jenisBarang}</td>
            <td>${item.edisi}</td>
            <td>${item.stok}</td>
        `;
        tableBody.appendChild(row);
    });
}

function tambahStok(event) {
    event.preventDefault();
    const kodeLokasi = document.getElementById('kodeLokasi').value.trim();
    const kodeBarang = document.getElementById('kodeBarang').value.trim();
    const namaBarang = document.getElementById('namaBarang').value.trim();
    const stok = document.getElementById('stokAwal').value.trim();

    if (!kodeLokasi || !kodeBarang || !namaBarang || !stok) {
        showError('Semua field wajib diisi!');
        return;
    }

    const newItem = {
        kodeLokasi,
        kodeBarang,
        namaBarang,
        jenisBarang: 'BMP',
        edisi: '1',
        stok: parseInt(stok, 10),
        cover: 'assets/pengantar_komunikasi.jpg'
    };

    dataBahanAjar.push(newItem);
    loadStok();
    closeModal('modalTambahStok');
    alert('Berhasil menambahkan bahan ajar baru!');
}

// Inisialisasi saat halaman selesai dimuat
document.addEventListener('DOMContentLoaded', () => {
    loadDashboard();
    loadStok();

    const inputDO = document.getElementById('inputDO');
    if (inputDO) {
        inputDO.addEventListener('keyup', event => {
            if (event.key === 'Enter') searchTracking();
        });
    }
});