// ============================================
// APLIKASI TABUNGAN SISWA - VERSI FINAL
// ============================================

// ============ KONSTANTA ============
const STORAGE_KEY = 'tabunganSiswaFinal';
const RIWAYAT_KEY = 'riwayatHapusFinal';
const PERSENTASE_POTONGAN = 0.03; // 3%

// ============ VARIABEL GLOBAL ============
let dataSiswa = [];
let dataTransaksi = [];
let riwayatHapus = [];
let siswaYangAkanDihapus = null;

const namaBulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
                   'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const namaBulanSingkat = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 
                          'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

// ============ INISIALISASI ============
document.addEventListener('DOMContentLoaded', function() {
    // Load data
    loadData();
    
    // Inisialisasi AOS
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 1000,
            once: true
        });
    }
    
    // Set default tanggal
    setDefaultTanggal();
    
    // Inisialisasi semua komponen
    initNavbar();
    initFormTabungan();
    initEventListeners();
    
    // Tampilkan data di semua tab
    updateAllTabs();
});

// ============ FUNGSI LOAD DATA ============
function loadData() {
    // Load data siswa dan transaksi
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        try {
            const parsed = JSON.parse(stored);
            dataSiswa = parsed.siswa || [];
            dataTransaksi = parsed.transaksi || [];
        } catch (e) {
            console.error('Error loading data:', e);
            initDataDummy();
        }
    } else {
        initDataDummy();
    }
    
    // Load riwayat hapus
    const storedRiwayat = localStorage.getItem(RIWAYAT_KEY);
    if (storedRiwayat) {
        try {
            riwayatHapus = JSON.parse(storedRiwayat) || [];
        } catch (e) {
            riwayatHapus = [];
        }
    }
}

// ============ DATA DUMMY ============
function initDataDummy() {
    dataSiswa = [
        { id: 'S001', nama: 'Sheila', kelas: '5', totalSetoran: 80000, totalPotongan: 2400, saldoAkhir: 77600, jumlahTransaksi: 2 },
        { id: 'S002', nama: 'Budi', kelas: '5', totalSetoran: 50000, totalPotongan: 1500, saldoAkhir: 48500, jumlahTransaksi: 1 },
        { id: 'S003', nama: 'Ani', kelas: '6', totalSetoran: 120000, totalPotongan: 3600, saldoAkhir: 116400, jumlahTransaksi: 3 },
        { id: 'S004', nama: 'Citra', kelas: '4', totalSetoran: 30000, totalPotongan: 900, saldoAkhir: 29100, jumlahTransaksi: 1 }
    ];
    
    dataTransaksi = [
        { id: 'T1', idSiswa: 'S001', tanggal: '15', bulan: '2', tahun: '2024', setoran: 30000, potongan: 900, saldoBertambah: 29100, timestamp: '2024-02-15 08:30' },
        { id: 'T2', idSiswa: 'S001', tanggal: '16', bulan: '2', tahun: '2024', setoran: 50000, potongan: 1500, saldoBertambah: 48500, timestamp: '2024-02-16 09:15' },
        { id: 'T3', idSiswa: 'S002', tanggal: '15', bulan: '2', tahun: '2024', setoran: 50000, potongan: 1500, saldoBertambah: 48500, timestamp: '2024-02-15 10:00' },
        { id: 'T4', idSiswa: 'S003', tanggal: '10', bulan: '2', tahun: '2024', setoran: 50000, potongan: 1500, saldoBertambah: 48500, timestamp: '2024-02-10 07:45' },
        { id: 'T5', idSiswa: 'S003', tanggal: '12', bulan: '2', tahun: '2024', setoran: 30000, potongan: 900, saldoBertambah: 29100, timestamp: '2024-02-12 11:20' },
        { id: 'T6', idSiswa: 'S003', tanggal: '14', bulan: '2', tahun: '2024', setoran: 40000, potongan: 1200, saldoBertambah: 38800, timestamp: '2024-02-14 13:15' }
    ];
    
    saveData();
}

// ============ FUNGSI SIMPAN DATA ============
function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
        siswa: dataSiswa,
        transaksi: dataTransaksi
    }));
}

function saveRiwayat() {
    localStorage.setItem(RIWAYAT_KEY, JSON.stringify(riwayatHapus));
}

// ============ FUNGSI UTILITY ============
function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(angka);
}

function showNotification(message, type = 'success') {
    const notif = document.getElementById('notification');
    notif.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    notif.className = `notification ${type === 'error' ? 'notification-error' : ''}`;
    notif.classList.add('show');
    
    setTimeout(() => {
        notif.classList.remove('show');
    }, 3000);
}

function setDefaultTanggal() {
    const today = new Date();
    const tglInput = document.getElementById('tanggal');
    const bulanInput = document.getElementById('bulan');
    const tahunInput = document.getElementById('tahun');
    
    if (tglInput) tglInput.value = today.getDate();
    if (bulanInput) bulanInput.value = today.getMonth() + 1;
    if (tahunInput) tahunInput.value = today.getFullYear();
}

// ============ NAVBAR ============
function initNavbar() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('show');
        });
    }
}

// ============ TAB NAVIGATION ============
function showTab(tabName) {
    // Sembunyikan semua tab
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Tampilkan tab yang dipilih
    document.getElementById(tabName).classList.add('active');
    
    // Update active class di navbar
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.classList.remove('active');
    });
    
    // Cari link yang sesuai dan beri class active
    document.querySelectorAll('.nav-menu a').forEach(link => {
        if (link.textContent.toLowerCase().includes(tabName) || 
            (tabName === 'home' && link.textContent === 'Home')) {
            link.classList.add('active');
        }
    });
    
    // Update data sesuai tab
    if (tabName === 'home') updateHomeStats();
    if (tabName === 'dashboard') updateDashboard();
    if (tabName === 'rekap') updateRekapSiswa();
    if (tabName === 'histori') updateHistori();
}

// ============ UPDATE ALL TABS ============
function updateAllTabs() {
    updateHomeStats();
    updateDashboard();
    updateRekapSiswa();
    updateHistori();
}

// ============ HOME STATS ============
function updateHomeStats() {
    const totalSiswa = dataSiswa.length;
    const totalTabungan = dataSiswa.reduce((sum, s) => sum + s.saldoAkhir, 0);
    const totalPotongan = dataSiswa.reduce((sum, s) => sum + s.totalPotongan, 0);
    
    document.getElementById('homeTotalSiswa').textContent = totalSiswa;
    document.getElementById('homeTotalTabungan').textContent = formatRupiah(totalTabungan);
    document.getElementById('homeDanaSosial').textContent = formatRupiah(totalPotongan);
}

// ============ DASHBOARD ============
function updateDashboard() {
    const totalSiswa = dataSiswa.length;
    const totalTabungan = dataSiswa.reduce((sum, s) => sum + s.saldoAkhir, 0);
    const totalTransaksi = dataTransaksi.length;
    const totalPotongan = dataSiswa.reduce((sum, s) => sum + s.totalPotongan, 0);
    
    document.getElementById('dashboardTotalSiswa').textContent = totalSiswa;
    document.getElementById('dashboardTotalTabungan').textContent = formatRupiah(totalTabungan);
    document.getElementById('dashboardTotalTransaksi').textContent = totalTransaksi;
    document.getElementById('dashboardDanaSosial').textContent = formatRupiah(totalPotongan);
    
    updateRecentTransactions();
    initCharts();
}

function updateRecentTransactions() {
    const recent = getHistori().slice(0, 5);
    const tbody = document.getElementById('recentTransactions');
    
    if (recent.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">Belum ada transaksi</td></tr>';
        return;
    }
    
    let html = '';
    recent.forEach((item, index) => {
        html += `
            <tr>
                <td>${index + 1}</td>
                <td><span class="badge">${item.namaSiswa}</span></td>
                <td>${item.tanggal} ${namaBulan[parseInt(item.bulan)-1]} ${item.tahun}</td>
                <td>${formatRupiah(item.setoran)}</td>
                <td>${formatRupiah(item.potongan)}</td>
                <td>${formatRupiah(item.saldoBertambah)}</td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
}

function initCharts() {
    // Chart 7 hari
    const ctx7Hari = document.getElementById('chart7Hari')?.getContext('2d');
    if (ctx7Hari) {
        const data7Hari = getLast7DaysData();
        
        new Chart(ctx7Hari, {
            type: 'line',
            data: {
                labels: data7Hari.map(d => d.date),
                datasets: [{
                    label: 'Total Tabungan (Rp)',
                    data: data7Hari.map(d => d.total),
                    borderColor: '#4361ee',
                    backgroundColor: 'rgba(67, 97, 238, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: value => 'Rp ' + value.toLocaleString()
                        }
                    }
                }
            }
        });
    }
    
    // Chart dana sosial
    const ctxDana = document.getElementById('chartDanaSosial')?.getContext('2d');
    if (ctxDana) {
        const chartData = getDataChart();
        
        new Chart(ctxDana, {
            type: 'bar',
            data: {
                labels: chartData.labels,
                datasets: [{
                    label: 'Dana Sosial (Rp)',
                    data: chartData.data,
                    backgroundColor: 'rgba(6, 214, 160, 0.5)',
                    borderColor: '#06d6a0',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: value => 'Rp ' + value.toLocaleString()
                        }
                    }
                }
            }
        });
    }
}

function getLast7DaysData() {
    const today = new Date();
    const last7Days = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        
        const dayData = dataTransaksi.filter(t => {
            return parseInt(t.tanggal) === date.getDate() &&
                   parseInt(t.bulan) === date.getMonth() + 1 &&
                   parseInt(t.tahun) === date.getFullYear();
        });
        
        const total = dayData.reduce((sum, t) => sum + t.saldoBertambah, 0);
        
        last7Days.push({
            date: `${date.getDate()} ${namaBulanSingkat[date.getMonth()]}`,
            total: total
        });
    }
    
    return last7Days;
}

// ============ FORM TABUNGAN ============
function initFormTabungan() {
    const form = document.getElementById('formTabungan');
    const searchInput = document.getElementById('searchSiswa');
    const dropdown = document.getElementById('siswaDropdown');
    const jumlahInput = document.getElementById('jumlah');
    
    if (!form) return;
    
    // Search dropdown
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const term = this.value.toLowerCase();
            const results = dataSiswa.filter(s => s.nama.toLowerCase().includes(term));
            
            if (results.length > 0 && term.length > 0) {
                dropdown.innerHTML = results.map(s => 
                    `<div class="dropdown-item" data-nama="${s.nama}" data-kelas="${s.kelas}">
                        <i class="fas fa-user-graduate"></i>
                        <div>
                            <strong>${s.nama}</strong>
                            <small>Kelas ${s.kelas || '-'} | Saldo: ${formatRupiah(s.saldoAkhir)}</small>
                        </div>
                    </div>`
                ).join('');
                dropdown.classList.add('show');
            } else {
                dropdown.classList.remove('show');
            }
        });
        
        dropdown.addEventListener('click', function(e) {
            const item = e.target.closest('.dropdown-item');
            if (item) {
                searchInput.value = item.dataset.nama;
                dropdown.classList.remove('show');
            }
        });
        
        document.addEventListener('click', function(e) {
            if (!searchInput.contains(e.target) && !dropdown.contains(e.target)) {
                dropdown.classList.remove('show');
            }
        });
    }
    
    // Kalkulator potongan
    if (jumlahInput) {
        jumlahInput.addEventListener('input', function() {
            const setoran = parseInt(this.value) || 0;
            const potongan = Math.round(setoran * PERSENTASE_POTONGAN);
            const saldoBertambah = setoran - potongan;
            
            document.getElementById('calcSetoran').textContent = formatRupiah(setoran);
            document.getElementById('calcPotongan').textContent = formatRupiah(potongan);
            document.getElementById('calcSaldo').textContent = formatRupiah(saldoBertambah);
        });
    }
    
    // Submit form
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const nama = document.getElementById('searchSiswa').value;
        const tanggal = document.getElementById('tanggal').value;
        const bulan = document.getElementById('bulan').value;
        const tahun = document.getElementById('tahun').value;
        const setoran = parseInt(document.getElementById('jumlah').value);
        
        if (!nama) {
            showNotification('Nama siswa harus diisi!', 'error');
            return;
        }
        
        if (setoran < 1000) {
            showNotification('Minimal setoran Rp 1.000', 'error');
            return;
        }
        
        // Tambah tabungan
        tambahTabungan(nama, '', tanggal, bulan, tahun, setoran);
        
        // Reset form
        form.reset();
        setDefaultTanggal();
        
        // Reset kalkulator
        document.getElementById('calcSetoran').textContent = 'Rp 0';
        document.getElementById('calcPotongan').textContent = 'Rp 0';
        document.getElementById('calcSaldo').textContent = 'Rp 0';
        
        showNotification('Tabungan berhasil ditambahkan!');
        
        // Update semua tampilan
        updateAllTabs();
    });
}

function tambahTabungan(namaSiswa, kelas, tanggal, bulan, tahun, setoran) {
    const potongan = Math.round(setoran * PERSENTASE_POTONGAN);
    const saldoBertambah = setoran - potongan;
    
    // Cari siswa
    let siswa = dataSiswa.find(s => s.nama.toLowerCase() === namaSiswa.toLowerCase());
    
    if (siswa) {
        // Update siswa yang sudah ada
        siswa.totalSetoran += setoran;
        siswa.totalPotongan += potongan;
        siswa.saldoAkhir += saldoBertambah;
        siswa.jumlahTransaksi = (siswa.jumlahTransaksi || 0) + 1;
    } else {
        // Buat siswa baru
        siswa = {
            id: 'S' + Date.now() + Math.random().toString(36).substr(2, 5),
            nama: namaSiswa,
            kelas: kelas || '-',
            totalSetoran: setoran,
            totalPotongan: potongan,
            saldoAkhir: saldoBertambah,
            jumlahTransaksi: 1
        };
        dataSiswa.push(siswa);
    }
    
    // Buat transaksi
    const transaksi = {
        id: 'T' + Date.now() + Math.random().toString(36).substr(2, 5),
        idSiswa: siswa.id,
        tanggal,
        bulan,
        tahun,
        setoran,
        potongan,
        saldoBertambah,
        timestamp: new Date().toLocaleString('id-ID')
    };
    
    dataTransaksi.push(transaksi);
    saveData();
    
    return { siswa, transaksi };
}

// ============ REKAP SISWA ============
function updateRekapSiswa() {
    const searchTerm = document.getElementById('searchSiswaRekap')?.value || '';
    const filterKelas = document.getElementById('filterKelas')?.value || '';
    const sortBy = document.getElementById('sortBy')?.value || 'nama';
    
    let siswa = [...dataSiswa];
    
    // Filter
    if (searchTerm) {
        siswa = siswa.filter(s => s.nama.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    
    if (filterKelas) {
        siswa = siswa.filter(s => s.kelas === filterKelas);
    }
    
    // Sort
    if (sortBy === 'nama') {
        siswa.sort((a, b) => a.nama.localeCompare(b.nama));
    } else if (sortBy === 'saldo') {
        siswa.sort((a, b) => b.saldoAkhir - a.saldoAkhir);
    } else if (sortBy === 'setoran') {
        siswa.sort((a, b) => b.totalSetoran - a.totalSetoran);
    }
    
    // Update summary
    const totalSiswa = siswa.length;
    const totalTabungan = siswa.reduce((sum, s) => sum + s.saldoAkhir, 0);
    const totalPotongan = siswa.reduce((sum, s) => sum + s.totalPotongan, 0);
    
    document.getElementById('rekapTotalSiswa').textContent = totalSiswa;
    document.getElementById('rekapTotalTabungan').textContent = formatRupiah(totalTabungan);
    document.getElementById('rekapTotalPotongan').textContent = formatRupiah(totalPotongan);
    document.getElementById('rekapDanaSosial').textContent = formatRupiah(totalPotongan);
    
    // Update tabel
    const tbody = document.getElementById('rekapTbody');
    
    if (siswa.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">Tidak ada data siswa</td></tr>';
        return;
    }
    
    let html = '';
    siswa.forEach((s, index) => {
        html += `
            <tr>
                <td>${index + 1}</td>
                <td><strong>${s.nama}</strong></td>
                <td>Kelas ${s.kelas || '-'}</td>
                <td>${formatRupiah(s.totalSetoran)}</td>
                <td>${formatRupiah(s.totalPotongan)}</td>
                <td><span class="badge">${formatRupiah(s.saldoAkhir)}</span></td>
                <td>
                    <button class="btn btn-small btn-outline" onclick="lihatDetailSiswa('${s.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
                <td>
                    <button class="btn btn-small btn-danger" onclick="tampilModalHapus('${s.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
}

function lihatDetailSiswa(id) {
    const siswa = dataSiswa.find(s => s.id === id);
    if (!siswa) return;
    
    const transaksi = dataTransaksi
        .filter(t => t.idSiswa === id)
        .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    
    let message = `DETAIL SISWA: ${siswa.nama}\n`;
    message += `Kelas: ${siswa.kelas || '-'}\n`;
    message += `Total Setoran: ${formatRupiah(siswa.totalSetoran)}\n`;
    message += `Total Potongan: ${formatRupiah(siswa.totalPotongan)}\n`;
    message += `Saldo Akhir: ${formatRupiah(siswa.saldoAkhir)}\n`;
    message += `Jumlah Transaksi: ${siswa.jumlahTransaksi || 0}\n\n`;
    message += `HISTORI TRANSAKSI:\n`;
    
    transaksi.forEach((t, i) => {
        message += `${i+1}. ${t.tanggal} ${namaBulan[parseInt(t.bulan)-1]} ${t.tahun}: Setor ${formatRupiah(t.setoran)} (Potong ${formatRupiah(t.potongan)}) → Saldo +${formatRupiah(t.saldoBertambah)}\n`;
    });
    
    alert(message);
}

// ============ HISTORI ============
function updateHistori() {
    const filterSiswa = document.getElementById('filterSiswaHistori')?.value || '';
    const filterBulan = document.getElementById('filterBulanHistori')?.value || '';
    const filterTahun = document.getElementById('filterTahunHistori')?.value || '';
    
    const histori = getHistori(filterSiswa, filterBulan, filterTahun);
    
    // Update filter siswa dropdown
    updateFilterSiswaDropdown();
    
    // Update filter tahun dropdown
    updateFilterTahunDropdown();
    
    // Update summary
    const totalSetoran = histori.reduce((sum, t) => sum + t.setoran, 0);
    const totalPotongan = histori.reduce((sum, t) => sum + t.potongan, 0);
    const rataRata = histori.length > 0 ? totalSetoran / histori.length : 0;
    
    document.getElementById('historiTotalTransaksi').textContent = histori.length;
    document.getElementById('historiTotalSetoran').textContent = formatRupiah(totalSetoran);
    document.getElementById('historiTotalPotongan').textContent = formatRupiah(totalPotongan);
    document.getElementById('historiRataRata').textContent = formatRupiah(rataRata);
    
    // Update tabel
    const tbody = document.getElementById('historiTbody');
    
    if (histori.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">Tidak ada data transaksi</td></tr>';
        return;
    }
    
    let html = '';
    histori.forEach((t, index) => {
        html += `
            <tr>
                <td>${index + 1}</td>
                <td>${t.tanggal} ${namaBulan[parseInt(t.bulan)-1]} ${t.tahun}</td>
                <td><strong>${t.namaSiswa}</strong></td>
                <td>Kelas ${t.kelas || '-'}</td>
                <td>${formatRupiah(t.setoran)}</td>
                <td>${formatRupiah(t.potongan)}</td>
                <td class="highlight">${formatRupiah(t.saldoBertambah)}</td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
}

function getHistori(filterSiswa = '', filterBulan = '', filterTahun = '') {
    let result = [...dataTransaksi];
    
    if (filterSiswa) {
        result = result.filter(t => t.idSiswa === filterSiswa);
    }
    
    if (filterBulan) {
        result = result.filter(t => t.bulan === filterBulan);
    }
    
    if (filterTahun) {
        result = result.filter(t => t.tahun === filterTahun);
    }
    
    // Gabung dengan data siswa
    result = result.map(t => {
        const siswa = dataSiswa.find(s => s.id === t.idSiswa);
        return {
            ...t,
            namaSiswa: siswa ? siswa.nama : 'Unknown',
            kelas: siswa ? siswa.kelas : '-'
        };
    });
    
    return result.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

function updateFilterSiswaDropdown() {
    const select = document.getElementById('filterSiswaHistori');
    if (!select) return;
    
    const options = ['<option value="">Semua Siswa</option>'];
    dataSiswa.forEach(s => {
        options.push(`<option value="${s.id}">${s.nama} (Kelas ${s.kelas || '-'})</option>`);
    });
    
    select.innerHTML = options.join('');
}

function updateFilterTahunDropdown() {
    const select = document.getElementById('filterTahunHistori');
    if (!select) return;
    
    const tahunSekarang = new Date().getFullYear();
    let options = ['<option value="">Semua Tahun</option>'];
    
    for (let tahun = tahunSekarang + 1; tahun >= 2020; tahun--) {
        options.push(`<option value="${tahun}">${tahun}</option>`);
    }
    
    select.innerHTML = options.join('');
}

// ============ FUNGSI FILTER ============
function applyFilter() {
    updateRekapSiswa();
}

function resetFilterRekap() {
    document.getElementById('searchSiswaRekap').value = '';
    document.getElementById('filterKelas').value = '';
    document.getElementById('sortBy').value = 'nama';
    updateRekapSiswa();
}

function filterHistori() {
    updateHistori();
}

function resetFilterHistori() {
    document.getElementById('filterSiswaHistori').value = '';
    document.getElementById('filterBulanHistori').value = '';
    document.getElementById('filterTahunHistori').value = '';
    updateHistori();
}

// ============ FUNGSI CHART ============
function getDataChart() {
    const bulanNama = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const perBulan = bulanNama.map((_, index) => {
        const bulan = (index + 1).toString();
        const total = dataTransaksi
            .filter(t => t.bulan === bulan)
            .reduce((sum, t) => sum + t.potongan, 0);
        return total;
    });
    
    return {
        labels: bulanNama,
        data: perBulan
    };
}

// ============ FUNGSI HAPUS SISWA ============
function tampilModalHapus(idSiswa) {
    const siswa = dataSiswa.find(s => s.id === idSiswa);
    if (!siswa) return;
    
    siswaYangAkanDihapus = idSiswa;
    
    document.getElementById('hapusNamaSiswa').textContent = siswa.nama;
    document.getElementById('hapusKelasSiswa').textContent = `Kelas ${siswa.kelas || '-'}`;
    document.getElementById('hapusSetoranSiswa').textContent = formatRupiah(siswa.totalSetoran);
    document.getElementById('hapusSaldoSiswa').textContent = formatRupiah(siswa.saldoAkhir);
    document.getElementById('hapusTransaksiSiswa').textContent = siswa.jumlahTransaksi || 0;
    
    document.getElementById('hapusModal').style.display = 'block';
}

function tutupModalHapus() {
    document.getElementById('hapusModal').style.display = 'none';
    siswaYangAkanDihapus = null;
}

function konfirmasiHapusSiswa() {
    if (!siswaYangAkanDihapus) {
        tutupModalHapus();
        return;
    }
    
    const siswa = dataSiswa.find(s => s.id === siswaYangAkanDihapus);
    if (!siswa) return;
    
    // Simpan ke riwayat
    const riwayatItem = {
        id: 'R' + Date.now(),
        idSiswa: siswa.id,
        nama: siswa.nama,
        kelas: siswa.kelas,
        totalSetoran: siswa.totalSetoran,
        totalPotongan: siswa.totalPotongan,
        saldoAkhir: siswa.saldoAkhir,
        jumlahTransaksi: siswa.jumlahTransaksi || 0,
        tanggalHapus: new Date().toLocaleString('id-ID'),
        timestamp: Date.now()
    };
    
    riwayatHapus.push(riwayatItem);
    
    // Hapus dari data aktif
    dataSiswa = dataSiswa.filter(s => s.id !== siswaYangAkanDihapus);
    dataTransaksi = dataTransaksi.filter(t => t.idSiswa !== siswaYangAkanDihapus);
    
    saveData();
    saveRiwayat();
    
    tutupModalHapus();
    showNotification(`Akun ${siswa.nama} berhasil dihapus`);
    
    // Update semua tampilan
    updateAllTabs();
}

// ============ RIWAYAT HAPUS ============
function tampilRiwayatHapus() {
    const tbody = document.getElementById('riwayatHapusTbody');
    
    if (riwayatHapus.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">Tidak ada riwayat penghapusan</td></tr>';
    } else {
        let html = '';
        riwayatHapus.sort((a, b) => b.timestamp - a.timestamp).forEach((r, index) => {
            html += `
                <tr>
                    <td>${index + 1}</td>
                    <td><strong>${r.nama}</strong></td>
                    <td>Kelas ${r.kelas || '-'}</td>
                    <td>${r.tanggalHapus}</td>
                    <td>${formatRupiah(r.saldoAkhir)}</td>
                    <td>
                        <button class="btn btn-small btn-success" onclick="pulihkanSiswa('${r.id}')">
                            <i class="fas fa-undo"></i>
                        </button>
                        <button class="btn btn-small btn-danger" onclick="hapusRiwayatPermanen('${r.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
        tbody.innerHTML = html;
    }
    
    document.getElementById('riwayatHapusModal').style.display = 'block';
}

function tutupRiwayatHapus() {
    document.getElementById('riwayatHapusModal').style.display = 'none';
}

function pulihkanSiswa(idRiwayat) {
    const riwayatItem = riwayatHapus.find(r => r.id === idRiwayat);
    if (!riwayatItem) return;
    
    // Cek apakah sudah ada siswa dengan nama sama
    const exist = dataSiswa.find(s => s.nama.toLowerCase() === riwayatItem.nama.toLowerCase());
    if (exist) {
        showNotification('Siswa dengan nama ini sudah ada di data aktif', 'error');
        return;
    }
    
    // Pulihkan siswa
    const siswaBaru = {
        id: 'S' + Date.now(),
        nama: riwayatItem.nama,
        kelas: riwayatItem.kelas,
        totalSetoran: riwayatItem.totalSetoran,
        totalPotongan: riwayatItem.totalPotongan,
        saldoAkhir: riwayatItem.saldoAkhir,
        jumlahTransaksi: 0
    };
    
    dataSiswa.push(siswaBaru);
    
    // Hapus dari riwayat
    riwayatHapus = riwayatHapus.filter(r => r.id !== idRiwayat);
    
    saveData();
    saveRiwayat();
    
    showNotification(`Siswa ${riwayatItem.nama} berhasil dipulihkan`);
    tampilRiwayatHapus();
    updateAllTabs();
}

function hapusRiwayatPermanen(idRiwayat) {
    if (confirm('Hapus riwayat ini secara permanen?')) {
        riwayatHapus = riwayatHapus.filter(r => r.id !== idRiwayat);
        saveRiwayat();
        tampilRiwayatHapus();
        showNotification('Riwayat dihapus permanen');
    }
}

function hapusSemuaRiwayat() {
    if (confirm('PERINGATAN! Semua riwayat akan dihapus permanen. Lanjutkan?')) {
        riwayatHapus = [];
        saveRiwayat();
        tampilRiwayatHapus();
        showNotification('Semua riwayat dihapus');
    }
}

// ============ FUNGSI EXCEL / COPY ============
function copyTableToExcel(tableId, title) {
    const table = document.getElementById(tableId);
    if (!table) return;
    
    let text = `${title}\n`;
    text += `Dicetak: ${new Date().toLocaleString('id-ID')}\n\n`;
    
    const rows = table.querySelectorAll('tr');
    rows.forEach(row => {
        const cols = row.querySelectorAll('td, th');
        const rowData = [];
        cols.forEach(col => {
            let cellText = col.innerText || col.textContent;
            // Bersihkan dari format Rupiah
            cellText = cellText.replace(/[Rp\s]/g, '').trim();
            rowData.push(cellText);
        });
        text += rowData.join('\t') + '\n';
    });
    
    navigator.clipboard.writeText(text).then(() => {
        showNotification('Data berhasil disalin!');
    }).catch(() => {
        // Fallback
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showNotification('Data berhasil disalin!');
    });
}

function copyRekapSiswa() {
    const siswa = dataSiswa;
    
    let text = "REKAP TABUNGAN SISWA\n";
    text += "=".repeat(50) + "\n";
    text += `Tanggal: ${new Date().toLocaleString('id-ID')}\n\n`;
    text += "No\tNama\tKelas\tTotal Setoran\tPotongan 3%\tSaldo Akhir\n";
    
    siswa.forEach((s, index) => {
        text += `${index+1}\t${s.nama}\t${s.kelas || '-'}\t${s.totalSetoran}\t${s.totalPotongan}\t${s.saldoAkhir}\n`;
    });
    
    const totalSetoran = siswa.reduce((sum, s) => sum + s.totalSetoran, 0);
    const totalPotongan = siswa.reduce((sum, s) => sum + s.totalPotongan, 0);
    const totalSaldo = siswa.reduce((sum, s) => sum + s.saldoAkhir, 0);
    
    text += "\n" + "=".repeat(50) + "\n";
    text += `TOTAL\t\t\t${totalSetoran}\t${totalPotongan}\t${totalSaldo}\n`;
    
    navigator.clipboard.writeText(text).then(() => {
        showNotification('Rekap siswa berhasil disalin!');
    });
}

function copyHistori() {
    const histori = getHistori();
    
    let text = "HISTORI TRANSAKSI TABUNGAN SISWA\n";
    text += "=".repeat(70) + "\n";
    text += `Tanggal: ${new Date().toLocaleString('id-ID')}\n\n`;
    text += "No\tTanggal\tNama\tKelas\tSetoran\tPotongan\tSaldo Bertambah\n";
    
    histori.forEach((t, index) => {
        const tgl = `${t.tanggal} ${namaBulan[parseInt(t.bulan)-1]} ${t.tahun}`;
        text += `${index+1}\t${tgl}\t${t.namaSiswa}\t${t.kelas || '-'}\t${t.setoran}\t${t.potongan}\t${t.saldoBertambah}\n`;
    });
    
    const totalSetoran = histori.reduce((sum, t) => sum + t.setoran, 0);
    const totalPotongan = histori.reduce((sum, t) => sum + t.potongan, 0);
    const totalBertambah = histori.reduce((sum, t) => sum + t.saldoBertambah, 0);
    
    text += "\n" + "=".repeat(70) + "\n";
    text += `TOTAL\t\t\t\t${totalSetoran}\t${totalPotongan}\t${totalBertambah}\n`;
    
    navigator.clipboard.writeText(text).then(() => {
        showNotification('Histori berhasil disalin!');
    });
}

function exportSiswaToExcel() {
    const siswa = dataSiswa;
    let csv = "No,Nama Siswa,Kelas,Total Setoran,Total Potongan,Saldo Akhir\n";
    
    siswa.forEach((s, index) => {
        csv += `${index+1},${s.nama},${s.kelas || '-'},${s.totalSetoran},${s.totalPotongan},${s.saldoAkhir}\n`;
    });
    
    downloadCSV(csv, 'rekap_siswa.csv');
}

function exportHistoriToExcel() {
    const histori = getHistori();
    let csv = "No,Tanggal,Nama Siswa,Kelas,Setoran,Potongan,Saldo Bertambah\n";
    
    histori.forEach((t, index) => {
        const tgl = `${t.tanggal} ${namaBulan[parseInt(t.bulan)-1]} ${t.tahun}`;
        csv += `${index+1},${tgl},${t.namaSiswa},${t.kelas || '-'},${t.setoran},${t.potongan},${t.saldoBertambah}\n`;
    });
    
    downloadCSV(csv, 'histori_transaksi.csv');
}

function downloadCSV(csv, filename) {
    const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// ============ EVENT LISTENERS ============
function initEventListeners() {
    // Search input di rekap
    const searchRekap = document.getElementById('searchSiswaRekap');
    if (searchRekap) {
        searchRekap.addEventListener('input', applyFilter);
    }
    
    // Filter kelas di rekap
    const filterKelas = document.getElementById('filterKelas');
    if (filterKelas) {
        filterKelas.addEventListener('change', applyFilter);
    }
    
    // Sort by di rekap
    const sortBy = document.getElementById('sortBy');
    if (sortBy) {
        sortBy.addEventListener('change', applyFilter);
    }
}

// ============ EXPOSE KE GLOBAL ============
window.showTab = showTab;
window.applyFilter = applyFilter;
window.resetFilterRekap = resetFilterRekap;
window.filterHistori = filterHistori;
window.resetFilterHistori = resetFilterHistori;
window.lihatDetailSiswa = lihatDetailSiswa;
window.tampilModalHapus = tampilModalHapus;
window.tutupModalHapus = tutupModalHapus;
window.konfirmasiHapusSiswa = konfirmasiHapusSiswa;
window.tampilRiwayatHapus = tampilRiwayatHapus;
window.tutupRiwayatHapus = tutupRiwayatHapus;
window.pulihkanSiswa = pulihkanSiswa;
window.hapusRiwayatPermanen = hapusRiwayatPermanen;
window.hapusSemuaRiwayat = hapusSemuaRiwayat;
window.copyTableToExcel = copyTableToExcel;
window.copyRekapSiswa = copyRekapSiswa;
window.copyHistori = copyHistori;
window.exportSiswaToExcel = exportSiswaToExcel;
window.exportHistoriToExcel = exportHistoriToExcel;
