/**
 * Konfigurasi API
 */
const api_url = "https://script.googleusercontent.com/macros/echo?user_content_key=AY5xjrQmw0LwcWM5nyu53tCMKCChqOPhrzK_RywxF5ciRw247iqDBEVjeO-R8Ia-Gyty8x5rYqwxFQLi5o9GCK8FXbtDtCVv6Wz7JeUE4EfI4H0EMa1xQ0l6QcPAc6jlSHZKPN8AZGMlmw56ELsd22Rm9umReP6hr2hOJYONf6M8E_xNX1veI9WfUx91qRRQS6jfopWKOQCZn_dGNM4NZYyWZsH6bTR2gV5Bu0s-ZKELEo2L9BlLyuMdz7zNgzjKNhXd9tCbdkIQZHWfQpkg3WeiUKhiGPhQ3nK8jMy6X6MQSHaq57JNCT0EGyOTHfAbFLEjOzjwAKqh&lib=MiRR2r39nLdikQil9FoAk_f4yILzaJffq";

let master_data = [];

/**
 * Inisialisasi Aplikasi
 */
document.addEventListener('DOMContentLoaded', () => {
    initDate();
    loadDashboardData();
    lucide.createIcons();
});

function initDate() {
    const options = { dateStyle: 'full' };
    const dateStr = new Intl.DateTimeFormat('id-ID', options).format(new Date());
    document.getElementById('live_date').innerText = dateStr.toUpperCase();
}

/**
 * Mengambil Data dari Pusat
 */
async function loadDashboardData() {
    try {
        const response = await fetch(api_url);
        const result = await response.json();

        if (result.success) {
            master_data = result.data;
            updateStatusUI("terhubung_pusat", "emerald");
            renderStats(result.ringkasan);
            renderCards(master_data);
        }
    } catch (err) {
        updateStatusUI("gangguan_koneksi", "rose");
        console.error("Fetch Error:", err);
    }
}

function updateStatusUI(label, color) {
    const el = document.getElementById('api_status');
    el.innerText = label;
    el.className = `status-label text-[10px] font-bold text-${color}-500 uppercase tracking-widest mt-1`;
}

/**
 * Render Komponen UI
 */
function renderStats(ring) {
    const container = document.getElementById('stats_grid');
    const statsConfig = [
        { label: 'Total Lapak', val: ring.total_lapak_aktif, icon: 'store' },
        { label: 'Sesi Tercatat', val: ring.total_pertemuan_tercatat, icon: 'calendar-check-2' },
        { label: 'Keaktifan', val: 'Aktif', icon: 'zap' },
        { label: 'Server', val: 'Online', icon: 'shield-check' }
    ];

    container.innerHTML = statsConfig.map(s => `
        <div class="bg-white p-6 rounded-[2rem] border border-blue-50 shadow-sm">
            <div class="bg-blue-50 text-blue-600 w-10 h-10 rounded-xl flex items-center justify-center mb-3">
                <i data-lucide="${s.icon}" class="w-5 h-5"></i>
            </div>
            <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest">${s.label}</p>
            <h3 class="text-2xl font-black text-slate-800">${s.val}</h3>
        </div>
    `).join('');
    lucide.createIcons();
}

function renderCards(data) {
    const grid = document.getElementById('lapak_grid');

    if (data.length === 0) {
        grid.innerHTML = `<div class="col-span-full py-20 text-center text-slate-400 font-bold italic">Data tidak ditemukan...</div>`;
        return;
    }

    grid.innerHTML = data.map(item => {
        const s = item.statistik_kehadiran;
        const p = parseInt(s.persentase_kehadiran) || 0;
        const barColor = p >= 80 ? 'bg-blue-600' : (p >= 50 ? 'bg-blue-400' : 'bg-sky-300');

        return `
        <div class="card-modern p-6 rounded-[2.5rem]" onclick="openModal('${item.nomor_lapak}')">
            <div class="flex justify-between items-start mb-6">
                <span class="bg-blue-50 text-blue-600 text-[10px] font-black px-3 py-1 rounded-full">#${item.nomor_lapak}</span>
                <div class="flex items-center gap-1">
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span class="text-[9px] font-black text-slate-300 uppercase">Live</span>
                </div>
            </div>

            <h3 class="text-slate-800 font-black text-lg mb-1 leading-tight truncate">${item.nama_pelapak}</h3>
            <p class="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-6">${item.jualan_spesifik || 'Kategori Umum'}</p>
            
            <div class="space-y-4">
                <div class="flex justify-between items-end text-[10px] font-black uppercase tracking-tighter">
                    <span class="text-slate-400">Kehadiran</span>
                    <span class="text-slate-800">${s.persentase_kehadiran}</span>
                </div>
                <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div class="progress-bar-fill h-full ${barColor}" style="width: ${p}%"></div>
                </div>
            </div>
        </div>
        `;
    }).join('');
    lucide.createIcons();
}

/**
 * Modal Logic
 */
window.openModal = function (no) {
    const item = master_data.find(d => d.nomor_lapak.toString() === no.toString());
    if (!item) return;

    document.getElementById('modal_nama').innerText = item.nama_pelapak;
    document.getElementById('modal_nomor').innerText = `LAPAK #${item.nomor_lapak}`;
    document.getElementById('modal_total_hadir').innerText = `${item.statistik_kehadiran.total_hadir} HADIR`;

    const list = document.getElementById('modal_history_list');
    const riwayat = item.riwayat_kehadiran_per_sesi || [];

    if (riwayat.length === 0) {
        list.innerHTML = `<p class="text-center text-slate-400 text-xs italic py-10">Belum ada riwayat absensi untuk pelapak ini.</p>`;
    } else {
        list.innerHTML = riwayat.map(r => `
            <div class="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div class="flex items-center gap-3">
                    <div class="w-2 h-2 rounded-full ${r.status === 'Hadir' ? 'bg-emerald-500' : 'bg-rose-500'}"></div>
                    <span class="text-xs font-extrabold text-slate-600">${r.tanggal}</span>
                </div>
                <span class="text-[9px] font-black uppercase px-2 py-1 rounded-lg ${r.status === 'Hadir' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}">${r.status}</span>
            </div>
        `).join('');
    }

    const modal = document.getElementById('modal_detail');
    const content = document.getElementById('modal_content_wrapper');

    modal.classList.add('modal-active');
    setTimeout(() => {
        content.classList.replace('scale-90', 'scale-100');
        content.classList.replace('opacity-0', 'opacity-100');
    }, 10);
    lucide.createIcons();
}

window.closeModal = function () {
    const modal = document.getElementById('modal_detail');
    const content = document.getElementById('modal_content_wrapper');

    content.classList.replace('scale-100', 'scale-90');
    content.classList.replace('opacity-100', 'opacity-0');
    setTimeout(() => modal.classList.remove('modal-active'), 300);
}

/**
 * Search Handler
 */
const searchHandler = (e) => {
    const val = e.target.value.toLowerCase();
    const filtered = master_data.filter(d =>
        d.nama_pelapak.toLowerCase().includes(val) ||
        d.nomor_lapak.toString().includes(val)
    );
    renderCards(filtered);
};

document.getElementById('searchInput').addEventListener('input', searchHandler);
document.getElementById('searchInputMobile').addEventListener('input', searchHandler);

// Close modal on backdrop click
window.onclick = (e) => {
    if (e.target.id === 'modal_detail') closeModal();
};