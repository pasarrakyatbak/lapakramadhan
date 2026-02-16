const api_url = "https://script.googleusercontent.com/macros/echo?user_content_key=AY5xjrQmw0LwcWM5nyu53tCMKCChqOPhrzK_RywxF5ciRw247iqDBEVjeO-R8Ia-Gyty8x5rYqwxFQLi5o9GCK8FXbtDtCVv6Wz7JeUE4EfI4H0EMa1xQ0l6QcPAc6jlSHZKPN8AZGMlmw56ELsd22Rm9umReP6hr2hOJYONf6M8E_xNX1veI9WfUx91qRRQS6jfopWKOQCZn_dGNM4NZYyWZsH6bTR2gV5Bu0s-ZKELEo2L9BlLyuMdz7zNgzjKNhXd9tCbdkIQZHWfQpkg3WeiUKhiGPhQ3nK8jMy6X6MQSHaq57JNCT0EGyOTHfAbFLEjOzjwAKqh&lib=MiRR2r39nLdikQil9FoAk_f4yILzaJffq";

let master_data = [];

document.addEventListener('DOMContentLoaded', () => {
    fetchData();
    lucide.createIcons();
});

async function fetchData() {
    try {
        const res = await fetch(api_url);
        const json = await res.json();
        if (json.success) {
            master_data = json.data;
            renderStats(json.ringkasan);
            renderCards(master_data);
        }
    } catch (err) { console.error(err); }
}

function renderStats(ring) {
    const grid = document.getElementById('stats_grid');
    const items = [
        { label: 'Total Lapak', val: ring.total_lapak_aktif, icon: 'store' },
        { label: 'Sesi Hadir', val: ring.total_pertemuan_tercatat, icon: 'check-circle' },
        { label: 'Network', val: 'Secure', icon: 'shield' },
        { label: 'Status', val: 'Optimal', icon: 'cpu' }
    ];
    grid.innerHTML = items.map(i => `
        <div class="card-glass flex flex-col items-center text-center">
            <div class="text-blue-400 mb-2"><i data-lucide="${i.icon}"></i></div>
            <p class="text-[9px] font-black text-blue-300/50 uppercase tracking-[0.2em] mb-1">${i.label}</p>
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
            <div class="card-glass" onclick="openModal('${item.nomor_lapak}')">
                <div class="flex justify-between items-start mb-4">
                    <span class="text-[10px] font-black text-blue-400 bg-blue-400/10 px-2 py-1 rounded">#${item.nomor_lapak}</span>
                    <i data-lucide="external-link" class="w-4 h-4 text-white/20"></i>
                </div>
                <h3 class="text-white font-bold text-lg mb-1 truncate">${item.nama_pelapak}</h3>
                <p class="text-[10px] text-slate-400 uppercase tracking-widest mb-6">${item.jualan_spesifik || 'Kategori Umum'}</p>
                <div class="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div class="h-full bg-blue-500 shadow-[0_0_10px_#3b82f6]" style="width: ${p}%"></div>
                </div>
                <div class="flex justify-between mt-2">
                    <span class="text-[9px] font-bold text-slate-500 uppercase">Attendance</span>
                    <span class="text-[9px] font-bold text-blue-400">${p}%</span>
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
    `).join('');
    const modal = document.getElementById('modal_detail');
    const content = document.getElementById('modal_content');
    modal.classList.remove('hidden');
    setTimeout(() => { content.classList.remove('scale-90', 'opacity-0'); }, 10);
    lucide.createIcons();
}

window.closeModal = function () {
    const modal = document.getElementById('modal_detail');
    const content = document.getElementById('modal_content');
    content.classList.add('scale-90', 'opacity-0');
    setTimeout(() => { modal.classList.add('hidden'); }, 300);
}

// Search Handler
document.getElementById('searchInput').addEventListener('input', (e) => {
    const val = e.target.value.toLowerCase();
    const filtered = master_data.filter(d => d.nama_pelapak.toLowerCase().includes(val) || d.nomor_lapak.toString().includes(val));
    renderCards(filtered);
});