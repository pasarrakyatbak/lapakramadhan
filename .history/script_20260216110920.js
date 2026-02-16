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
        }
    } catch (e) { document.getElementById('api_status').innerText = "offline"; }
}

function renderStats(ring) {
    const grid = document.getElementById('stats_grid');
    const items = [
        { label: 'Lapak', val: ring.total_lapak_aktif, icon: 'store' },
        { label: 'Sesi', val: ring.total_pertemuan_tercatat, icon: 'check-circle' },
        { label: 'Sistem', val: 'Stabil', icon: 'zap' },
        { label: 'Server', val: 'Online', icon: 'server' }
    ];
    grid.innerHTML = items.map(i => `
        <div class="bg-white p-4 sm:p-6 rounded-[1.5rem] sm:rounded-[2.5rem] border border-blue-50 shadow-sm">
            <i data-lucide="${i.icon}" class="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 mb-2 sm:mb-4"></i>
            <p class="text-[8px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest">${i.label}</p>
            <h3 class="text-lg sm:text-2xl font-black text-blue-900">${i.val}</h3>
        </div>
    `).join('');
    lucide.createIcons();
}

function renderCards(data) {
    const grid = document.getElementById('lapak_grid');
    if(data.length === 0) {
        grid.innerHTML = `<div class="col-span-full py-10 text-center text-slate-400 font-bold italic">Tidak ditemukan...</div>`;
        return;
    }
    grid.innerHTML = data.map(item => {
        const p = parseInt(item.statistik_kehadiran.persentase_kehadiran) || 0;
        return `
            <div class="card-light shadow-sm" onclick="openModal('${item.nomor_lapak}')">
                <div class="flex justify-between items-start mb-4">
                    <span class="text-[9px] font-black text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">#${item.nomor_lapak}</span>
                    <i data-lucide="arrow-up-right" class="text-blue-100 w-4 h-4"></i>
                </div>
                <h3 class="text-blue-900 font-bold text-base sm:text-lg mb-0.5 truncate">${item.nama_pelapak}</h3>
                <p class="text-[9px] text-blue-400 font-bold uppercase tracking-widest mb-4 truncate">${item.jualan_spesifik || 'Umum'}</p>
                <div class="w-full h-1.5 bg-blue-50 rounded-full overflow-hidden">
                    <div class="h-full bg-blue-500 transition-all duration-1000" style="width: ${p}%"></div>
                </div>
                <div class="flex justify-between mt-2">
                    <span class="text-[8px] font-black text-slate-400 uppercase">Hadir</span>
                    <span class="text-[10px] font-black text-blue-600">${p}%</span>
                </div>
            </div>
        `;
    }).join('');
    lucide.createIcons();
}

window.openModal = function(no) {
    const item = master_data.find(d => d.nomor_lapak.toString() === no.toString());
    if(!item) return;
    document.getElementById('modal_nama').innerText = item.nama_pelapak;
    document.getElementById('modal_nomor').innerText = `#${item.nomor_lapak}`;
    
    const list = document.getElementById('modal_history_list');
    list.innerHTML = (item.riwayat_kehadiran_per_sesi || []).map(r => `
        <div class="flex items-center justify-between p-3 sm:p-4 bg-blue-50/50 rounded-xl border border-blue-50">
            <span class="text-[11px] sm:text-xs font-bold text-blue-900">${r.tanggal}</span>
            <span class="text-[9px] font-black px-2 py-0.5 rounded ${r.status === 'Hadir' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}">${r.status.toUpperCase()}</span>
        </div>
    `).join('') || `<p class="text-center text-slate-400 text-xs py-10">Kosong</p>`;
    
    document.getElementById('modal_detail').classList.remove('hidden');
    setTimeout(() => { document.getElementById('modal_content').classList.remove('scale-95', 'opacity-0'); }, 10);
    lucide.createIcons();
}

window.closeModal = function() {
    document.getElementById('modal_content').classList.add('scale-95', 'opacity-0');
    setTimeout(() => { document.getElementById('modal_detail').classList.add('hidden'); }, 300);
}

document.getElementById('searchInput').addEventListener('input', (e) => {
    const val = e.target.value.toLowerCase();
    const filtered = master_data.filter(d => d.nama_pelapak.toLowerCase().includes(val) || d.nomor_lapak.toString().includes(val));
    renderCards(filtered);
});