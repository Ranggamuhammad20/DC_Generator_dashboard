API LOKAL XAMPP - DC GENERATOR

A. INSTALASI DATABASE
1. Jalankan Apache dan MySQL dari XAMPP Control Panel.
2. Buka http://localhost/phpmyadmin
3. Pilih tab Import.
4. Pilih file database.sql dari paket ini, lalu klik Import/Go.

B. PASANG FILE API
1. Salin folder dc_generator_xampp_api ke C:\xampp\htdocs\
   (hasil akhirnya: C:\xampp\htdocs\dc_generator_xampp_api\api\latest.php)
2. Buka api/config.php.
3. Ganti GANTI_DENGAN_TOKEN_RAHASIA_2026 dengan token rahasia sendiri.
4. Jika MySQL Anda memakai password, ubah DB_PASS.

C. UJI API
Buka:
http://localhost/dc_generator_xampp_api/api/latest.php
Respons awal yang diharapkan:
{"success":true,"data":null,"message":"Belum ada data"}

D. ALAMAT IP LAPTOP
1. Buka Command Prompt, jalankan: ipconfig
2. Cari IPv4 Address pada adaptor Wi-Fi yang sedang digunakan, misalnya 192.168.1.10.
3. ESP32 dan laptop harus terhubung ke jaringan Wi-Fi yang sama.
4. URL API ESP32:
   http://192.168.1.10/dc_generator_xampp_api/api/insert.php
   Ganti IP contoh dengan IPv4 laptop Anda.

E. DASHBOARD
Untuk uji lokal tanpa kendala browser, salin folder dashboard (index.html, style.css,
app.js) ke:
C:\xampp\htdocs\DC_Generator_dashboard\
Kemudian buka:
http://localhost/DC_Generator_dashboard/

Di app.js ubah CONFIG menjadi:
mode: "api",
apiUrl: "http://localhost/dc_generator_xampp_api/api/latest.php",
pollIntervalMs: 2000

Jangan gunakan URL localhost dari HP/perangkat lain. Gunakan IP laptop jika membuka
dashboard dari perangkat lain. Dashboard dan API harus berada pada origin yang sama
atau server perlu mengatur CORS. GitHub Pages HTTPS tidak dapat memanggil API lokal
HTTP karena mixed content. Untuk website GitHub Pages publik, API nantinya perlu
dipasang di hosting publik yang mendukung HTTPS.

F. FORMAT DATA ESP32
POST JSON:
{"voltage":5.12,"current":0.158,"power":0.81}
Header:
Content-Type: application/json
X-API-Key: TOKEN_YANG_SAMA_DENGAN_CONFIG_PHP

Nilai current harus dalam Ampere. Contoh 158 mA dikirim sebagai 0.158 A.
