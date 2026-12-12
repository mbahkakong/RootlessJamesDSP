# Overlay DLMS Pro untuk RootlessJamesDSP (flavor root)

Isi paket ini (timpa ke fork kamu, path sama persis):

- app/src/main/assets/Liveprog/dlms_pro.eel      skrip crossover + 6 band PEQ per output
- app/src/main/assets/dlms/index.html            shell + menu hamburger + halaman Crossover (WebView)
- app/src/main/assets/dlms/patch.js              Patchbay, Mixer, Aksesoris (graf modul -> skrip Liveprog)
- app/src/main/java/.../activity/DlmsActivity.kt layar baru + jembatan ke skrip
- app/src/main/java/.../fragment/PreferenceGroupFragment.kt   (diubah: tombol Parameter membuka DlmsActivity untuk skrip berawalan "DLMS")
- app/src/main/AndroidManifest.xml               (diubah: daftarkan DlmsActivity)
- .github/workflows/dlms-build.yml               build APK root di GitHub Actions

## Langkah (Termux)
1. Di github.com: Fork `timschneeb/RootlessJamesDSP` ke akunmu.
2. Termux:
   pkg install git unzip -y
   cd ~ && git clone https://github.com/USERNAME/RootlessJamesDSP.git
   cd RootlessJamesDSP
   unzip -o ~/storage/downloads/dlms-overlay.zip -d .
   git rm -f .github/workflows/build.yml
   git add -A && git commit -m "DLMS UI" && git push
   (login: username GitHub + token dengan scope repo dan workflow)
3. Tab Actions > "Build DLMS APK" (otomatis jalan setelah push). Tunggu 15-30 menit.
4. Unduh artifact JamesDSP-DLMS-apk, ambil APK universal.
5. Uninstall JamesDSP lama (james.dsp), pasang APK baru, restart aplikasi musik.
6. Liveprog > pilih "DLMS Pro Crossover" > Parameter skrip tambahan.

## Menu (hamburger kiri atas)
- Crossover : tampilan DLMS 2-way (template dlms_pro.eel)
- Mixer     : modul mixer 4 kanal (gain + mute)
- Patchbay  : kanvas kabel; sambungan kabel menjadi skrip yang benar-benar diproses
- Aksesoris : PEQ 6 band, filter HPF/LPF, crossover, gain, delay, limiter
- Slider standar : layar parameter bawaan JamesDSP

Catatan: Patchbay menulis ulang skrip aktif. Untuk kembali ke Crossover, tekan
"Aktifkan template crossover" di halaman Crossover.

## Pembaruan: tampilan hardware
- Mixer 4CH: panel bergaya mixer hardware (TRIM, EQ HIGH/MID/LOW, PAN/BAL, MUTE, LEVEL,
  7-band graphic EQ, fader MAIN L/R). Ketuk angka di bawah knob/fader untuk mengetik nilai.
- Aksesoris: PEQ digital (grafik + node), filter, crossover, gain, delay, limiter dengan knob dan tombol.
- Patchbay: modul bisa digeser dengan jari, geser area kosong untuk menggulung kanvas,
  tombol Rapikan menata otomatis, modul baru ditaruh di posisi kosong.

## Build hanya arm64-v8a
app/build.gradle.kts diubah: ndk.abiFilters hanya arm64-v8a dan ABI split dimatikan
(Gradle menolak abiFilters + splits dengan satu ABI yang sama). Hasil: satu APK saja, build lebih cepat.

## Pembaruan: kecocokan fitur DLMS
- PEQ 6 band (Bell / Low-shelf / High-shelf) + GEQ 15 band + GEQ 7 band (mixer)
- Delay / time alignment 0-100 ms (juga dalam meter) + All-pass (fase)
- Kompresor / limiter: detektor Peak atau RMS, ratio, attack, release, makeup, preset PEAK/RMS LIMITER
- Gain, polaritas, mute; routing: patchbay + Matrix 4x2
- Template Patchbay "2-way lengkap" (PEQ, crossover, HPF, PEQ, delay, polaritas, kompresor per jalur)
