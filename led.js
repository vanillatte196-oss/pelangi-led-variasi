// BOOKING SYSTEM STORAGE (VERSI BERSIH / TANPA BENTROK)
const LED_ADMIN_PHONE =
  typeof ADMIN_PHONE !== "undefined" ? ADMIN_PHONE : "6285741706459";

function getBookings() {
  const saved = localStorage.getItem("pelangi_bookings");
  return saved ? JSON.parse(saved) : [];
}

function saveBookings(bookings) {
  localStorage.setItem("pelangi_bookings", JSON.stringify(bookings));
  renderBookingList();
}

function checkSlotAvailability() {
  const dateEl = document.getElementById("b-date");
  if (!dateEl || !dateEl.value) return;

  const dateVal = dateEl.value;
  const bookings = getBookings();
  const countForDate = bookings.filter((b) => b.date === dateVal).length;
  const alertBox = document.getElementById("slot-alert");
  const submitBtn = document.getElementById("btn-submit-booking");
  if (!alertBox || !submitBtn) return;

  if (countForDate >= 2) {
    alertBox.className =
      "p-3 rounded-xl text-xs bg-rose-50 border border-rose-200 text-rose-600 font-bold";
    alertBox.innerHTML = `<i class="fa-solid fa-circle-xmark me-1"></i> Slot Penuh (${countForDate}/2 Kendaraan). Silakan pilih tanggal lain.`;
    submitBtn.disabled = true;
    submitBtn.classList.add("opacity-50", "cursor-not-allowed");
  } else {
    alertBox.className =
      "p-3 rounded-xl text-xs bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold";
    alertBox.innerHTML = `<i class="fa-solid fa-circle-check me-1"></i> Slot Tersedia (${2 - countForDate} kuota tersisa untuk tanggal ini).`;
    submitBtn.disabled = false;
    submitBtn.classList.remove("opacity-50", "cursor-not-allowed");
  }
}

function handleBooking(e) {
  e.preventDefault();
  const name = document.getElementById("b-name").value;
  const phone = document.getElementById("b-phone").value;
  const vehicle = document.getElementById("b-vehicle").value;
  const date = document.getElementById("b-date").value;
  const service = document.getElementById("b-service").value;

  const bookings = getBookings();
  if (bookings.filter((b) => b.date === date).length >= 2) {
    alert(
      "Maaf, slot di tanggal tersebut sudah penuh (maksimal 2 kendaraan per hari).",
    );
    return;
  }

  bookings.push({ id: Date.now(), name, phone, vehicle, date, service });
  saveBookings(bookings);

  const waText = `Halo Pelangi LED Variasi, saya ingin konfirmasi Booking Jadwal Pemasangan:\n\n- Nama: ${name}\n- No HP/WA: ${phone}\n- Kendaraan: ${vehicle}\n- Tanggal: ${date}\n- Layanan: ${service}\n\nMohon konfirmasi ketersediaannya. Terima kasih!`;
  window.open(
    `https://wa.me/${LED_ADMIN_PHONE}?text=${encodeURIComponent(waText)}`,
    "_blank",
  );

  document.getElementById("booking-form").reset();
  const alertBox = document.getElementById("slot-alert");
  if (alertBox) {
    alertBox.className =
      "p-3 rounded-xl text-xs bg-sky-50 border border-sky-200 text-slate-600";
    alertBox.innerText =
      "Silakan pilih tanggal untuk mengecek ketersediaan kuota slot pengerjaan.";
  }
}

function renderBookingList() {
  const container = document.getElementById("booking-list-container");
  if (!container) return;
  const bookings = getBookings();
  container.innerHTML = "";

  if (bookings.length === 0) {
    container.innerHTML = `<p class="text-slate-400 italic text-[11px]">Belum ada data booking masuk.</p>`;
    return;
  }

  const adminActive =
    typeof isAdminLoggedIn !== "undefined" ? isAdminLoggedIn : false;

  bookings.forEach((b) => {
    const item = document.createElement("div");
    item.className =
      "p-2.5 bg-sky-50/70 border border-sky-100 rounded-xl flex justify-between items-center gap-2";
    item.innerHTML = `
      <div>
        <span class="font-bold text-slate-800 block text-xs">${b.name} (${b.vehicle})</span>
        <span class="text-[10px] text-emerald-600 font-semibold"><i class="fa-regular fa-calendar me-1"></i>${b.date} • ${b.service}</span>
      </div>
      ${adminActive ? `<button onclick="deleteBooking(${b.id})" class="text-rose-500 hover:text-rose-700 text-xs px-2" title="Hapus Booking"><i class="fa-solid fa-trash"></i></button>` : ""}
    `;
    container.appendChild(item);
  });
}

function deleteBooking(id) {
  const adminActive =
    typeof isAdminLoggedIn !== "undefined" ? isAdminLoggedIn : false;
  if (!adminActive) return;
  if (confirm("Batalkan & hapus data booking ini dari antrean?")) {
    saveBookings(getBookings().filter((b) => b.id !== id));
  }
}
