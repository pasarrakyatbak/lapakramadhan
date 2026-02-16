const API_URL = "https://script.googleusercontent.com/macros/echo?user_content_key=AY5xjrQmw0LwcWM5nyu53tCMKCChqOPhrzK_RywxF5ciRw247iqDBEVjeO-R8Ia-Gyty8x5rYqwxFQLi5o9GCK8FXbtDtCVv6Wz7JeUE4EfI4H0EMa1xQ0l6QcPAc6jlSHZKPN8AZGMlmw56ELsd22Rm9umReP6hr2hOJYONf6M8E_xNX1veI9WfUx91qRRQS6jfopWKOQCZn_dGNM4NZYyWZsH6bTR2gV5Bu0s-ZKELEo2L9BlLyuMdz7zNgzjKNhXd9tCbdkIQZHWfQpkg3WeiUKhiGPhQ3nK8jMy6X6MQSHaq57JNCT0EGyOTHfAbFLEjOzjwAKqh&lib=MiRR2r39nLdikQil9FoAk_f4yILzaJffq";

let masterLapak = [];

// Format Tanggal Hari Ini
document.getElementById('live_date').innerText = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'full'
}).format(new Date());

async function fetchData() {
    try {
        const response = await fetch(API_URL);
        const json = await response.json();

        if (json.success) {
            masterLapak = json.data;
            updateUI(json.ringkasan);
        }
    } catch (error) {
        console.error("Fetch error:", error);
        document.getElementById('api_status').innerText = "error_koneksi";
        document.getElementById('api_status').classList.replace('text-blue-400', 'text-red-500');
    }
}

function updateUI(ringkasan) {
    document.getElementById('api_status').innerText = "data_terkini";
    document.getElementById('api_status').classList.replace('text-blue-400', 'text-emerald-500');

    renderStats(ringkasan);
    renderCards(masterLapak);
}

function renderStats(ring) {
    const container = document.getElementById('stats_grid');
    const stats = [
        { label: 'Total Lapak', val: ring.total_lapak_aktif, icon: 'store', color: 'blue' },
        { label: 'Pertemuan', val: ring.total_pertemuan_tercatat, icon: 'calendar-check', color: 'blue' },
        { label: 'Rata-rata', val: '92%', icon: 'trending-up', color: 'blue' },
        { label: 'Sesi', val: 'Ramadhan', icon: 'moon', color: 'blue' }
    ];

    container.innerHTML = stats.map(s => `
        <div class="bg-white p-5 rounded-3xl border border-blue-50 shadow-sm">
            <div class="flex items-center gap-3 mb-2">
                <div class="p-2 bg-blue-50 text-blue-600 rounded-xl">
                    <i data-lucide="${s.icon}" class="w-4 h-4"></i>
                </div>
                <span class="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">${s.label}</span>
            </div>
            <h3 class="text-2xl font-black text-slate-800">${s.val}</h3>
        </div>
    `).join('');
    lucide.createIcons();
}

function renderCards(items) {
    const grid = document.getElementById('lapak_grid');

    if (items.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full text-center py-20">
                <p class="text-slate-400 font-medium">Lapak tidak ditemukan. Coba kata kunci lain.</p>
            </div>`;
        return;
    }

    grid.innerHTML = items.map(item => {
        const s = item.statistik_kehadiran;
        const p = parseInt(s.persentase_kehadiran) || 0;

        // Warna bar berdasarkan persentase
        const barColor = p >= 80 ? 'bg-blue-600' : (p >= 50 ? 'bg-blue-400' : 'bg-sky-300');

        return `
            <div class="card-modern p-6 rounded-[2.5rem] flex flex-col">
                <div class="flex justify-between items-start mb-5">
                    <span class="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-black rounded-full uppercase">
                        NO. ${item.nomor_lapak}
                    </span>
                    <div class="flex items-center gap-1.5">
                        <span class="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                        <span class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Live</span>
                    </div>
                </div>

                <h3 class="text-slate-800 font-black text-xl leading-tight mb-1 truncate">
                    ${item.nama_pelapak}
                </h3>
                <p class="text-xs text-blue-400 font-bold mb-8 flex items-center gap-1.5 uppercase tracking-tighter">
                    <i data-lucide="shopping-bag" class="w-3.5 h-3.5"></i>
                    ${item.jualan_spesifik || 'UMUM'}
                </p>

                <div class="mt-auto space-y-5">
                    <div class="grid grid-cols-2 gap-3">
                        <div class="bg-blue-50/50 p-3 rounded-2xl border border-blue-50">
                            <p class="text-[9px] font-bold text-blue-400 uppercase">Hadir</p>
                            <p class="text-sm font-black text-blue-700">${s.total_hadir}x</p>
                        </div>
                        <div class="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                            <p class="text-[9px] font-bold text-slate-400 uppercase">Absen</p>
                            <p class="text-sm font-black text-slate-700">${s.total_tidak_hadir}x</p>
                        </div>
                    </div>

                    <div>
                        <div class="flex justify-between text-[10px] font-black mb-2">
                            <span class="text-slate-400 uppercase tracking-widest">Kehadiran</span>
                            <span class="text-blue-700 font-black">${s.persentase_kehadiran}</span>
                        </div>
                        <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                            <div class="progress-bar-fill h-full ${barColor}" style="width: ${p}%"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    lucide.createIcons();
}

// Fitur Pencarian (Berlaku untuk Mobile & Desktop)
const searchInput = document.getElementById('searchInput');
const searchInputMobile = document.getElementById('searchInputMobile');

const filterData = (e) => {
    const val = e.target.value.toLowerCase();
    const filtered = masterLapak.filter(l =>
        l.nama_pelapak.toLowerCase().includes(val) ||
        l.nomor_lapak.toString() === val
    );
    renderCards(filtered);
};

searchInput.addEventListener('input', filterData);
searchInputMobile.addEventListener('input', filterData);

// Jalankan pengambilan data
document.addEventListener('DOMContentLoaded', () => {
    fetchData();
    lucide.createIcons();
});