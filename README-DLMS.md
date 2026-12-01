# Overlay DLMS Pro untuk RootlessJamesDSP (flavor root)

Isi paket ini (timpa ke fork kamu, path sama persis):

- app/src/main/assets/Liveprog/dlms_pro.eel      skrip crossover + 6 band PEQ per output
- app/src/main/assets/dlms/index.html            tampilan DLMS (WebView)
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
