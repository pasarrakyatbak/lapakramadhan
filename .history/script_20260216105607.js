const API_URL = "https://script.googleusercontent.com/macros/echo?user_content_key=AY5xjrQmw0LwcWM5nyu53tCMKCChqOPhrzK_RywxF5ciRw247iqDBEVjeO-R8Ia-Gyty8x5rYqwxFQLi5o9GCK8FXbtDtCVv6Wz7JeUE4EfI4H0EMa1xQ0l6QcPAc6jlSHZKPN8AZGMlmw56ELsd22Rm9umReP6hr2hOJYONf6M8E_xNX1veI9WfUx91qRRQS6jfopWKOQCZn_dGNM4NZYyWZsH6bTR2gV5Bu0s-ZKELEo2L9BlLyuMdz7zNgzjKNhXd9tCbdkIQZHWfQpkg3WeiUKhiGPhQ3nK8jMy6X6MQSHaq57JNCT0EGyOTHfAbFLEjOzjwAKqh&lib=MiRR2r39nLdikQil9FoAk_f4yILzaJffq";

let masterLapak = [];

async function fetchData() {
    try {
        const response = await fetch(API_URL);
        const json = await response.json();
        if (json.success) {
            masterLapak = json.data;
            document.getElementById('api_status').innerText = "data_terkini";
            renderStats(json.ringkasan);
            renderCards(masterLapak);
        }
    } catch (e) { document.getElementById('api_status').innerText = "error_koneksi"; }
}

function renderCards(items) {
    const grid = document.getElementById('lapak_grid');
    grid.innerHTML = items.map(item => {
        const p = parseInt(item.statistik_kehadiran.persentase_kehadiran) || 0;
        return `
            <div class="card-modern p-6 rounded-[2.5rem]" onclick="showDetail('${item.nomor_lapak}')">
                <div class="flex justify-between items-start mb-5">
                    <span class="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-black rounded-full uppercase">NO. ${item.nomor_lapak}</span>
                    <i data-lucide="chevron-right" class="w-4 h-4 text-blue-200"></i>
                </div>
                <h3 class="text-slate-800 font-black text-xl mb-1 truncate">${item.nama_pelapak}</h3>
                <p class="text-xs text-blue-400 font-bold mb-8 uppercase tracking-tighter italic">${item.jualan_spesifik || 'UMUM'}</p>
                <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div class="progress-bar-fill h-full bg-blue-600" style="width: ${p}%"></div>
                </div>
                <p class="text-[10px] font-black text-slate-400 mt-2 uppercase tracking-widest">${p}% Kehadiran</p>
            </div>
        `;
    }).join('');
    lucide.createIcons();
}

function showDetail(noLapak) {
    const lapak = masterLapak.find(l => l.nomor_lapak.toString() === noLapak.toString());
    if (!lapak) return;

    document.getElementById('modal_nama').innerText = lapak.nama_pelapak;
    document.getElementById('modal_nomor').innerText = `LAPAK #${lapak.nomor_lapak}`;

    const list = document.getElementById('modal_history_list');

    if (!lapak.riwayat_kehadiran_per_sesi || lapak.riwayat_kehadiran_per_sesi.length === 0) {
        list.innerHTML = `<p class="text-center text-slate-400 text-xs italic py-4">Belum ada riwayat absensi.</p>`;
    } else {
        list.innerHTML = lapak.riwayat_kehadiran_per_sesi.map(r => `
            <div class="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div class="flex items-center gap-3">
                    <div class="w-2 h-2 rounded-full ${r.status === 'Hadir' ? 'bg-emerald-500' : 'bg-rose-500'}"></div>
                    <span class="text-sm font-bold text-slate-600">${r.tanggal}</span>
                </div>
                <span class="text-[10px] font-black uppercase px-2 py-1 rounded-lg ${r.status === 'Hadir' ? 'text-emerald-600 bg-emerald-50' : 'text-rose-600 bg-rose-50'}">${r.status}</span>
            </div>
        `).join('');
    }

    document.getElementById('modal_detail').classList.add('active');
    lucide.createIcons();
}

function closeModal() {
    document.getElementById('modal_detail').classList.remove('active');
}

// Close modal when clicking outside
window.onclick = (e) => { if (e.target.id === 'modal_detail') closeModal(); };

document.addEventListener('DOMContentLoaded', fetchData);