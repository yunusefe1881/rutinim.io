/* =========================================================
   ortak.js
   Bütün sayfaların kullandığı ortak fonksiyonlar bu dosyada.
   Her HTML sayfası önce bu dosyayı, sonra kendi JS dosyasını yükler.
   ========================================================= */

// Haftanın günleri (Pazartesi'den başlıyor)
const GUN_ADLARI = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
const GUN_KISALTMALARI = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

/* ---------- LocalStorage işlemleri ---------- */

// LocalStorage'dan veri okur. Veri yoksa boş dizi döndürür.
// LocalStorage sadece yazı (string) sakladığı için JSON.parse ile diziye çeviriyoruz.
function verileriGetir(anahtar) {
    const kayitliVeri = localStorage.getItem(anahtar);
    if (kayitliVeri === null) {
        return [];
    }
    return JSON.parse(kayitliVeri);
}

// Diziyi JSON yazısına çevirip LocalStorage'a kaydeder.
// Böylece sayfa yenilense bile veriler kaybolmaz.
function verileriKaydet(anahtar, veri) {
    localStorage.setItem(anahtar, JSON.stringify(veri));
}

/* ---------- Tarih işlemleri ---------- */

// Sayıyı iki haneli yapar: 5 -> "05"
function ikiHane(sayi) {
    return String(sayi).padStart(2, "0");
}

// Date nesnesini "2026-12-09" biçiminde yazıya çevirir
function tarihiMetneCevir(tarih) {
    return tarih.getFullYear() + "-" + ikiHane(tarih.getMonth() + 1) + "-" + ikiHane(tarih.getDate());
}

// "2026-12-09" yazısını tekrar Date nesnesine çevirir
function metniTariheCevir(metin) {
    const parcalar = metin.split("-");
    return new Date(Number(parcalar[0]), Number(parcalar[1]) - 1, Number(parcalar[2]));
}

// Bugünün tarihini "2026-12-09" biçiminde verir
function bugununTarihi() {
    return tarihiMetneCevir(new Date());
}

// Tarihi okunabilir hale getirir: "9 Aralık 2026 Çarşamba"
function tarihiYaziyaCevir(metin) {
    const tarih = metniTariheCevir(metin);
    return tarih.toLocaleDateString("tr-TR", {
        day: "numeric",
        month: "long",
        year: "numeric",
        weekday: "long"
    });
}

// Bugünden birkaç gün önceki/sonraki tarihi "2026-12-09" biçiminde verir.
// Örn: gunKaydir(-1) dünü, gunKaydir(1) yarını verir.
function gunKaydir(gunSayisi) {
    const tarih = new Date();
    tarih.setDate(tarih.getDate() + gunSayisi);
    return tarihiMetneCevir(tarih);
}

// Haftanın kaçıncı günü olduğunu verir (Pazartesi = 0 ... Pazar = 6)
// JavaScript'te getDay() Pazar için 0 verir, bu yüzden düzeltme yapıyoruz.
function haftaninGunIndeksi(tarih) {
    const gun = tarih.getDay();
    if (gun === 0) {
        return 6;
    }
    return gun - 1;
}

// Bu haftanın pazartesi gününü Date olarak verir
function buHaftaninPazartesisi() {
    const bugun = new Date();
    const pazartesi = new Date(bugun.getFullYear(), bugun.getMonth(), bugun.getDate());
    pazartesi.setDate(pazartesi.getDate() - haftaninGunIndeksi(bugun));
    return pazartesi;
}

// Bu haftanın 7 gününü "2026-12-07" gibi yazılar olarak bir dizide verir
function buHaftaninTarihleri() {
    const pazartesi = buHaftaninPazartesisi();
    const tarihler = [];
    for (let i = 0; i < 7; i++) {
        const gun = new Date(pazartesi.getFullYear(), pazartesi.getMonth(), pazartesi.getDate() + i);
        tarihler.push(tarihiMetneCevir(gun));
    }
    return tarihler;
}

/* ---------- Haftalık sıfırlama ---------- */

// Yeni bir haftaya geçildiyse rutinlerin "tamamlandı" işaretlerini kaldırır.
// Böylece her hafta rutinler yeniden takip edilebilir.
function haftalikSifirlamaKontrol() {
    const buHafta = tarihiMetneCevir(buHaftaninPazartesisi());
    const kayitliHafta = localStorage.getItem("haftaBaslangici");

    if (kayitliHafta !== buHafta) {
        const rutinler = verileriGetir("rutinler");
        for (let i = 0; i < rutinler.length; i++) {
            rutinler[i].tamamlandi = false;
        }
        verileriKaydet("rutinler", rutinler);
        localStorage.setItem("haftaBaslangici", buHafta);
    }
}

/* ---------- Hesaplamalar ---------- */

// Bu haftanın tamamlanma bilgisini hesaplar.
// Bu haftaki görevler + tüm haftalık rutinler birlikte sayılır.
function haftalikIlerlemeHesapla() {
    const haftaTarihleri = buHaftaninTarihleri();
    const gorevler = verileriGetir("gorevler");
    const rutinler = verileriGetir("rutinler");

    let toplam = 0;
    let tamamlanan = 0;

    // Sadece bu haftaya ait görevleri say
    for (let i = 0; i < gorevler.length; i++) {
        if (haftaTarihleri.includes(gorevler[i].tarih)) {
            toplam++;
            if (gorevler[i].tamamlandi) {
                tamamlanan++;
            }
        }
    }

    // Rutinler her hafta tekrarlandığı için hepsini say
    for (let i = 0; i < rutinler.length; i++) {
        toplam++;
        if (rutinler[i].tamamlandi) {
            tamamlanan++;
        }
    }

    // Sıfıra bölme hatası olmasın diye kontrol ediyoruz
    let yuzde = 0;
    if (toplam > 0) {
        yuzde = Math.round((tamamlanan / toplam) * 100);
    }

    return { toplam: toplam, tamamlanan: tamamlanan, yuzde: yuzde };
}

// Art arda kaç gün bütün görevlerin tamamlandığını (seri) hesaplar.
// Kural: Bir günde en az 1 görev olmalı ve hepsi tamamlanmış olmalı.
// Bugün henüz bitmediyse seri bozulmaz, dünden saymaya başlarız.
function seriyiHesapla() {
    const gorevler = verileriGetir("gorevler");

    // Her tarih için toplam ve tamamlanan görev sayısını bir nesnede topla
    const gunler = {};
    for (let i = 0; i < gorevler.length; i++) {
        const tarih = gorevler[i].tarih;
        if (!gunler[tarih]) {
            gunler[tarih] = { toplam: 0, tamamlanan: 0 };
        }
        gunler[tarih].toplam++;
        if (gorevler[i].tamamlandi) {
            gunler[tarih].tamamlanan++;
        }
    }

    // Bir gün "başarılı" mı? (görev var ve hepsi tamamlanmış)
    function gunBasariliMi(tarih) {
        const gun = gunler[tarih];
        return gun !== undefined && gun.toplam > 0 && gun.toplam === gun.tamamlanan;
    }

    let seri = 0;
    let kacGunGeri = 0;

    // Bugün başarılıysa seriye ekle, değilse bugünü atla (henüz gün bitmedi)
    if (gunBasariliMi(gunKaydir(0))) {
        seri = 1;
    }

    // Dünden başlayıp geriye doğru, başarısız bir güne rastlayana kadar say
    kacGunGeri = 1;
    while (kacGunGeri <= 365 && gunBasariliMi(gunKaydir(-kacGunGeri))) {
        seri++;
        kacGunGeri++;
    }
    return seri;
}

// Görevleri saate göre sıralar (saati olmayanlar en sona)
function saateGoreSirala(liste) {
    return liste.sort(function (a, b) {
        const saatA = a.saat || "99:99";
        const saatB = b.saat || "99:99";
        return saatA.localeCompare(saatB);
    });
}

/* ---------- Sayfa açılınca her sayfada çalışanlar ---------- */

// Menüde bulunduğumuz sayfanın linkini vurgular
function aktifMenuyuIsaretle() {
    let sayfaAdi = window.location.pathname.split("/").pop();
    if (sayfaAdi === "") {
        sayfaAdi = "index.html";
    }
    const linkler = document.querySelectorAll(".menu a");
    for (let i = 0; i < linkler.length; i++) {
        if (linkler[i].getAttribute("href") === sayfaAdi) {
            linkler[i].classList.add("aktif");
        }
    }
}

/* ---------- Karanlık tema ---------- */

// Kayıtlı tema seçimine göre sayfayı koyu veya açık yapar
function temayiUygula() {
    const koyuMu = localStorage.getItem("tema") === "karanlik";
    document.body.classList.toggle("karanlik", koyuMu);

    const dugme = document.getElementById("temaButonu");
    if (dugme) {
        dugme.textContent = koyuMu ? "☀️" : "🌙";
        dugme.title = koyuMu ? "Açık temaya geç" : "Karanlık temaya geç";
    }
}

// Tema düğmesine basılınca temayı değiştirir ve seçimi kaydeder
function temaDugmesiniHazirla() {
    const dugme = document.getElementById("temaButonu");
    if (!dugme) {
        return;
    }
    dugme.addEventListener("click", function () {
        const koyuMu = localStorage.getItem("tema") === "karanlik";
        localStorage.setItem("tema", koyuMu ? "acik" : "karanlik");
        temayiUygula();
    });
}

haftalikSifirlamaKontrol();
aktifMenuyuIsaretle();
temayiUygula();
temaDugmesiniHazirla();
