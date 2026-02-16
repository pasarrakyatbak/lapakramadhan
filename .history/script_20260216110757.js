const api_url = "https://script.googleusercontent.com/macros/echo?user_content_key=AY5xjrQmw0LwcWM5nyu53tCMKCChqOPhrzK_RywxF5ciRw247iqDBEVjeO-R8Ia-Gyty8x5rYqwxFQLi5o9GCK8FXbtDtCVv6Wz7JeUE4EfI4H0EMa1xQ0l6QcPAc6jlSHZKPN8AZGMlmw56ELsd22Rm9umReP6hr2hOJYONf6M8E_xNX1veI9WfUx91qRRQS6jfopWKOQCZn_dGNM4NZYyWZsH6bTR2gV5Bu0s-ZKELEo2L9BlLyuMdz7zNgzjKNhXd9tCbdkIQZHWfQpkg3WeiUKhiGPhQ3nK8jMy6X6MQSHaq57JNCT0EGyOTHfAbFLEjOzjwAKqh&lib=MiRR2r39nLdikQil9FoAk_f4yILzaJffq";

let master_data = [];

document.addEventListener('DOMContentLoaded', () => {
    initTime();
    loadData();
    lucide.createIcons();
});

function initTime() {
    const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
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
        }
    } catch (e) { console.error("API Error"); }
}

function renderStats(ring) {
    const grid = document.getElementById('stats_grid');
    const items = [
        { label: 'Total Lapak', val: ring.total_lapak_aktif, icon: 'store', color: 'text-blue-600', bg: 'bg-blue-50' },
        { label: 'Sesi Hadir', val: ring.total_pertemuan_tercatat, icon: 'check-circle', color: 'text-emerald-600', bg: 'bg-emerald-50' },
        { label: 'Sistem', val: 'Stabil', icon: 'zap', color: 'text-blue-600', bg: 'bg-blue-50' },
        { label: 'Database', val: 'Online', icon: 'database', color: 'text-emerald-600', bg: 'bg-emerald-50' }
    ];
    grid.innerHTML = items.map(i => `
        <div class="bg-white p-6 rounded-[2.5rem] border border-blue-50 shadow-sm">
            <div class="w-10 h-10 ${i.bg} ${i.color} rounded-xl flex items-center justify-center mb-4">
                <i data-lucide="${i.icon}" class="w-5 h-5"></i>
            </div>
            <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">${i.label}</p>
            <h3 class="text-2xl font-black text-blue-900">${i.val}</h3>
        </div>
    `).join('');
    lucide.createIcons();
}

function renderCards(data) {
    const grid = document.getElementById('lapak_grid');
    grid.innerHTML = data.map(item => {
        const p = parseInt(item.statistik_kehadiran.persentase_kehadiran) || 0;
        const barColor = p >= 80 ? 'bg-emerald-500' : 'bg-blue-500';
        return `
            <div class="card-light" onclick="openModal('${item.nomor_lapak}')">
                <div class="flex justify-between items-start mb-6">
                    <span class="text-[10px] font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-full uppercase">Lapak #${item.nomor_lapak}</span>
                    <i data-lucide="chevron-right" class="text-blue-200 w-5 h-5"></i>
                </div>
                <h3 class="text-blue-900 font-bold text-lg mb-1 truncate">${item.nama_pelapak}</h3>
                <p class="text-[10px] text-blue-400 font-bold uppercase tracking-widest mb-6">${item.jualan_spesifik || 'Kategori Umum'}</p>
                <div class="space-y-3">
                    <div class="flex justify-between text-[9px] font-black uppercase">
                        <span class="text-slate-400 italic">Kehadiran</span>
                        <span class="text-blue-900">${p}%</span>
                    </div>
                    <div class="w-full h-2 bg-blue-50 rounded-full overflow-hidden border border-blue-100/50">
                        <div class="h-full ${barColor} shadow-lg transition-all duration-1000" style="width: ${p}%"></div>
                    </div>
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
    document.getElementById('modal_nomor').innerText = `#${item.nomor_lapak}`;
    document.getElementById('modal_total_hadir').innerText = `${item.statistik_kehadiran.total_hadir} SESI`;

    const list = document.getElementById('modal_history_list');
    list.innerHTML = (item.riwayat_kehadiran_per_sesi || []).map(r => `
        <div class="flex items-center justify-between p-4 bg-blue-50/30 rounded-2xl border border-blue-50">
            <span class="text-xs font-bold text-blue-900">${r.tanggal}</span>
            <span class="text-[9px] font-black px-2 py-1 rounded-lg ${r.status === 'Hadir' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}">${r.status.toUpperCase()}</span>
        </div>
    `).join('') || `<p class="text-center text-slate-400 text-xs py-10 italic">Data kosong.</p>`;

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