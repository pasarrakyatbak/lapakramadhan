const api_url = "https://script.googleusercontent.com/macros/echo?user_content_key=AY5xjrQmw0LwcWM5nyu53tCMKCChqOPhrzK_RywxF5ciRw247iqDBEVjeO-R8Ia-Gyty8x5rYqwxFQLi5o9GCK8FXbtDtCVv6Wz7JeUE4EfI4H0EMa1xQ0l6QcPAc6jlSHZKPN8AZGMlmw56ELsd22Rm9umReP6hr2hOJYONf6M8E_xNX1veI9WfUx91qRRQS6jfopWKOQCZn_dGNM4NZYyWZsH6bTR2gV5Bu0s-ZKELEo2L9BlLyuMdz7zNgzjKNhXd9tCbdkIQZHWfQpkg3WeiUKhiGPhQ3nK8jMy6X6MQSHaq57JNCT0EGyOTHfAbFLEjOzjwAKqh&lib=MiRR2r39nLdikQil9FoAk_f4yILzaJffq";

let master_data = [];

document.addEventListener('DOMContentLoaded', () => {
    initTime();
    loadData();
    lucide.createIcons();
});

function initTime() {
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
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
            document.getElementById('api_status').innerText = "terhubung_pusat";
        }
    } catch (e) { document.getElementById('api_status').innerText = "koneksi_error"; }
}

function renderStats(ring) {
    const grid = document.getElementById('stats_grid');
    const items = [
        { label: 'Total Lapak', val: ring.total_lapak_aktif, icon: 'store', color: 'text-emerald-400' },
        { label: 'Sesi Hadir', val: ring.total_pertemuan_tercatat, icon: 'check-circle', color: 'text-blue-400' },
        { label: 'Rating', val: '9.8', icon: 'star', color: 'text-emerald-400' },
        { label: 'Uptime', val: '99.9%', icon: 'activity', color: 'text-blue-400' }
    ];
    grid.innerHTML = items.map(i => `
        <div class="card-ocean flex flex-col items-center">
            <i data-lucide="${i.icon}" class="w-5 h-5 ${i.color} mb-2"></i>
            <p class="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">${i.label}</p>
            <h3 class="text-2xl font-black text-white">${i.val}</h3>
        </div>
    `).join('');
    lucide.createIcons();
}

function renderCards(data) {
    const grid = document.getElementById('lapak_grid');
    grid.innerHTML = data.map(item => {
        const p = parseInt(item.statistik_kehadiran.persentase_kehadiran) || 0;
        return `
            <div class="card-ocean" onclick="openModal('${item.nomor_lapak}')">
                <div class="flex justify-between items-start mb-5">
                    <span class="text-[10px] font-black text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded">#${item.nomor_lapak}</span>
                    <i data-lucide="arrow-up-right" class="w-4 h-4 text-emerald-500/30"></i>
                </div>
                <h3 class="text-white font-bold text-lg mb-1 truncate">${item.nama_pelapak}</h3>
                <p class="text-[10px] text-blue-300 font-bold uppercase tracking-widest mb-6">${item.jualan_spesifik || 'Kategori Umum'}</p>
                <div class="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div class="h-full bg-gradient-to-r from-blue-500 to-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]" style="width: ${p}%"></div>
                </div>
                <div class="flex justify-between mt-3">
                    <span class="text-[9px] font-black text-slate-500 uppercase">Status Hadir</span>
                    <span class="text-[10px] font-black text-emerald-400">${p}%</span>
                </div>
            </div>
        `;
    }).join('');
    lucide.createIcons();
}

window.openModal = function (no) {
    const item = master_data.find(d => d.nomor_lapak.toString() === no.toString());
    if (!item) return;
    document.getElementById('modal_nama').innerText = item.nama_pelapak;
    document.getElementById('modal_nomor').innerText = `LAPAK #${item.nomor_lapak}`;
    const list = document.getElementById('modal_history_list');
    list.innerHTML = (item.riwayat_kehadiran_per_sesi || []).map(r => `
        <div class="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
            <span class="text-xs font-bold text-slate-300">${r.tanggal}</span>
            <span class="text-[9px] font-black px-2 py-1 rounded ${r.status === 'Hadir' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}">${r.status.toUpperCase()}</span>
        </div>
    `).join('') || `<p class="text-center text-slate-500 text-xs py-10">Data riwayat belum tersedia.</p>`;

    document.getElementById('modal_detail').classList.remove('hidden');
    setTimeout(() => { document.getElementById('modal_content').classList.remove('scale-95', 'opacity-0'); }, 10);
    lucide.createIcons();
}

window.closeModal = function () {
    document.getElementById('modal_content').classList.add('scale-95', 'opacity-0');
    setTimeout(() => { document.getElementById('modal_detail').classList.add('hidden'); }, 300);
}

// Search
document.getElementById('searchInput').addEventListener('input', (e) => {
    const val = e.target.value.toLowerCase();
    const filtered = master_data.filter(d => d.nama_pelapak.toLowerCase().includes(val) || d.nomor_lapak.toString().includes(val));
    renderCards(filtered);
});