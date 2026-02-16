// ID format: lowercase_underscore
// Status: Menggunakan Bahasa Indonesia yang mudah dipahami

const api_url = "https://script.googleusercontent.com/macros/echo?user_content_key=AY5xjrQmw0LwcWM5nyu53tCMKCChqOPhrzK_RywxF5ciRw247iqDBEVjeO-R8Ia-Gyty8x5rYqwxFQLi5o9GCK8FXbtDtCVv6Wz7JeUE4EfI4H0EMa1xQ0l6QcPAc6jlSHZKPN8AZGMlmw56ELsd22Rm9umReP6hr2hOJYONf6M8E_xNX1veI9WfUx91qRRQS6jfopWKOQCZn_dGNM4NZYyWZsH6bTR2gV5Bu0s-ZKELEo2L9BlLyuMdz7zNgzjKNhXd9tCbdkIQZHWfQpkg3WeiUKhiGPhQ3nK8jMy6X6MQSHaq57JNCT0EGyOTHfAbFLEjOzjwAKqh&lib=MiRR2r39nLdikQil9FoAk_f4yILzaJffq";

let master_data = [];

document.addEventListener('DOMContentLoaded', () => {
    initTime();
    loadData();
    lucide.createIcons();
});

function initTime() {
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    // Menampilkan tanggal saat ini dengan format Indonesia
    document.getElementById('live_date').innerText = new Date().toLocaleDateString('id-ID', options).toUpperCase();
}

async function loadData() {
    try {
        const res = await fetch(api_url);
        const json = await res.json();
        if (json.success) {
            master_data = json.data;
            renderStats(json.ringkasan);
            renderCards(master_data);
            // Mengubah status menjadi bahasa Indonesia sesuai instruksi
            document.getElementById('api_status').innerText = "terhubung_pusat";
        }
    } catch (e) {
        document.getElementById('api_status').innerText = "koneksi_terputus";
    }
}

function renderStats(ring) {
    const grid = document.getElementById('stats_grid');
    const items = [
        { label: 'Total Lapak', val: ring.total_lapak_aktif, icon: 'store' },
        { label: 'Sesi Tercatat', val: ring.total_pertemuan_tercatat, icon: 'calendar-check' },
        { label: 'Status Sistem', val: 'Stabil', icon: 'shield-check' },
        { label: 'Server', val: 'Online', icon: 'cloud-lightning' }
    ];

    grid.innerHTML = items.map(i => `
        <div class="bg-white p-5 sm:p-7 rounded-[2rem] border border-blue-50 shadow-sm">
            <div class="flex items-center gap-3 mb-3">
                <div class="p-2 bg-blue-50 rounded-lg text-blue-600">
                    <i data-lucide="${i.icon}" class="w-5 h-5"></i>
                </div>
                <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest">${i.label}</p>
            </div>
            <h3 class="text-2xl sm:text-3xl font-extrabold text-blue-900">${i.val}</h3>
        </div>
    `).join('');
    lucide.createIcons();
}

function renderCards(data) {
    const grid = document.getElementById('lapak_grid');
    if (data.length === 0) {
        grid.innerHTML = `<div class="col-span-full py-20 text-center text-slate-400 font-bold italic">Pencarian tidak ditemukan...</div>`;
        return;
    }

    grid.innerHTML = data.map(item => {
        // Mengambil persentase dari statistik_kehadiran sesuai struktur ramadhan.gs
        const p = parseInt(item.statistik_kehadiran.persentase_kehadiran) || 0;

        return `
            <div class="card-light shadow-sm" onclick="openModal('${item.nomor_lapak}')">
                <div class="flex justify-between items-start mb-6">
                    <div class="number-badge-xl">
                        #${item.nomor_lapak}
                    </div>
                    <div class="flex flex-col items-end">
                        <span class="text-[9px] font-black text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full uppercase">Aktif</span>
                        <i data-lucide="chevron-right" class="text-blue-100 w-5 h-5 mt-2"></i>
                    </div>
                </div>

                <h3 class="vendor-name truncate uppercase tracking-tight">${item.nama_pelapak}</h3>
                <p class="product-desc mb-6 truncate">${item.jualan_spesifik || 'Pusat Kuliner'}</p>
                
                <div class="space-y-3">
                    <div class="flex justify-between items-end">
                        <span class="text-[9px] font-black text-slate-400 uppercase tracking-widest">Tingkat Kehadiran</span>
                        <span class="text-base font-black text-blue-600">${p}%</span>
                    </div>
                    <div class="progress-container">
                        <div class="progress-bar" style="width: ${p}%"></div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    lucide.createIcons();
}

window.openModal = function (no) {
    // Mencari data pelapak berdasarkan nomor_lapak
    const item = master_data.find(d => d.nomor_lapak.toString() === no.toString());
    if (!item) return;

    document.getElementById('modal_nama').innerText = item.nama_pelapak;
    document.getElementById('modal_nomor').innerText = `#${item.nomor_lapak}`;

    const list = document.getElementById('modal_history_list');
    // Menyesuaikan dengan properti 'riwayat_absensi' dari ramadhan.gs
    list.innerHTML = (item.riwayat_absensi || []).map(r => `
        <div class="flex items-center justify-between p-4 bg-blue-50/40 rounded-2xl border border-blue-50">
            <div class="flex flex-col">
                <span class="text-[10px] font-black text-slate-400 uppercase">Tanggal Sesi</span>
                <span class="text-sm font-bold text-blue-900">${r.tanggal}</span>
            </div>
            <span class="text-[10px] font-black px-3 py-1 rounded-full border ${r.status_absensi === 'hadir'
            ? 'bg-emerald-100 text-emerald-600 border-emerald-200'
            : 'bg-red-50 text-red-500 border-red-100'
        } uppercase">
                ${r.status_absensi === 'hadir' ? 'Hadir' : 'Absen'}
            </span>
        </div>
    `).join('') || `<div class="text-center py-10 text-slate-300 font-bold uppercase text-xs">Belum ada riwayat</div>`;

    document.getElementById('modal_detail').classList.remove('hidden');
    setTimeout(() => {
        document.getElementById('modal_content').classList.remove('scale-95', 'opacity-0');
    }, 10);
    lucide.createIcons();
}

window.closeModal = function () {
    document.getElementById('modal_content').classList.add('scale-95', 'opacity-0');
    setTimeout(() => {
        document.getElementById('modal_detail').classList.add('hidden');
    }, 300);
}

// Fitur Pencarian: Mendukung nama atau nomor lapak
document.getElementById('searchInput').addEventListener('input', (e) => {
    const val = e.target.value.toLowerCase();
    const filtered = master_data.filter(d =>
        d.nama_pelapak.toLowerCase().includes(val) ||
        d.nomor_lapak.toString().includes(val)
    );
    renderCards(filtered);
});