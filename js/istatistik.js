/* =========================================================
   istatistik.js - İstatistikler sayfası
   Görev ve rutin verilerinden sayılar, yüzdeler ve grafik üretir.
   ========================================================= */

// Bugünün tamamlanan ve bekleyen görev sayılarını yazar
function bugununSayilariniGoster() {
    const bugun = bugununTarihi();
    const bugununGorevleri = verileriGetir("gorevler").filter(function (g) {
        return g.tarih === bugun;
    });

    let tamamlanan = 0;
    for (let i = 0; i < bugununGorevleri.length; i++) {
        if (bugununGorevleri[i].tamamlandi) {
            tamamlanan++;
        }
    }

    document.getElementById("bugunTamamlanan").textContent = tamamlanan;
    document.getElementById("bugunBekleyen").textContent = bugununGorevleri.length - tamamlanan;
}

// Seriyi yazar (hesaplama ortak.js içinde)
function seriyiGoster() {
    document.getElementById("seriSayisi").textContent = seriyiHesapla() + " gün";
}

// Haftalık tamamlanma yüzdesini yazar (hesaplama ortak.js içinde)
function haftalikYuzdeyiGoster() {
    const sonuc = haftalikIlerlemeHesapla();
    document.getElementById("haftalikYuzde").textContent = "%" + sonuc.yuzde;
    document.getElementById("haftalikCubuk").style.width = sonuc.yuzde + "%";
    document.getElementById("haftalikDetay").textContent =
        sonuc.toplam + " işten " + sonuc.tamamlanan + " tanesi tamamlandı";
}

// Haftanın her günü için bir çubuk çizer.
// Çubuğun yüksekliği o günün tamamlanma yüzdesi kadardır.
function grafigiCiz() {
    const grafik = document.getElementById("grafik");
    grafik.innerHTML = "";

    const gorevler = verileriGetir("gorevler");
    const rutinler = verileriGetir("rutinler");
    const haftaTarihleri = buHaftaninTarihleri();
    const bugunIndeksi = haftaninGunIndeksi(new Date());

    for (let gun = 0; gun < 7; gun++) {
        let toplam = 0;
        let tamamlanan = 0;

        // O tarihe ait görevler
        for (let i = 0; i < gorevler.length; i++) {
            if (gorevler[i].tarih === haftaTarihleri[gun]) {
                toplam++;
                if (gorevler[i].tamamlandi) {
                    tamamlanan++;
                }
            }
        }

        // O güne ait rutinler
        for (let i = 0; i < rutinler.length; i++) {
            if (rutinler[i].gun === gun) {
                toplam++;
                if (rutinler[i].tamamlandi) {
                    tamamlanan++;
                }
            }
        }

        let yuzde = 0;
        if (toplam > 0) {
            yuzde = Math.round((tamamlanan / toplam) * 100);
        }

        // Sütunu oluştur: değer yazısı + çubuk + gün adı
        const sutun = document.createElement("div");
        sutun.className = "grafik-sutun";
        if (gun === bugunIndeksi) {
            sutun.classList.add("bugun");
        }
        sutun.title = GUN_ADLARI[gun] + ": " + tamamlanan + "/" + toplam + " tamamlandı";

        const deger = document.createElement("span");
        deger.className = "grafik-deger";
        deger.textContent = tamamlanan + "/" + toplam;

        const alan = document.createElement("div");
        alan.className = "grafik-cubuk-alan";
        const cubuk = document.createElement("div");
        cubuk.className = "grafik-cubuk";
        cubuk.style.height = yuzde + "%";
        alan.appendChild(cubuk);

        const gunAdi = document.createElement("span");
        gunAdi.className = "grafik-gun";
        gunAdi.textContent = GUN_KISALTMALARI[gun]; // Örn: "Pzt"

        sutun.appendChild(deger);
        sutun.appendChild(alan);
        sutun.appendChild(gunAdi);
        grafik.appendChild(sutun);
    }
}

// Bu haftanın görevlerini ve rutinlerini "tamamlanan" ve "bekleyen" olarak iki listeye ayırır
function listeleriGoster() {
    const haftaTarihleri = buHaftaninTarihleri();
    const tamamlananlar = [];
    const bekleyenler = [];

    // Görevler: yanında tarihi yazsın
    const gorevler = verileriGetir("gorevler");
    for (let i = 0; i < gorevler.length; i++) {
        const gunIndeksi = haftaTarihleri.indexOf(gorevler[i].tarih);
        if (gunIndeksi === -1) {
            continue; // Bu haftaya ait değilse atla
        }
        const oge = { baslik: gorevler[i].baslik, etiket: GUN_ADLARI[gunIndeksi] + " · Görev" };
        if (gorevler[i].tamamlandi) {
            tamamlananlar.push(oge);
        } else {
            bekleyenler.push(oge);
        }
    }

    // Rutinler
    const rutinler = verileriGetir("rutinler");
    for (let i = 0; i < rutinler.length; i++) {
        const oge = { baslik: rutinler[i].baslik, etiket: GUN_ADLARI[rutinler[i].gun] + " · Rutin" };
        if (rutinler[i].tamamlandi) {
            tamamlananlar.push(oge);
        } else {
            bekleyenler.push(oge);
        }
    }

    document.getElementById("tamamlananSayi").textContent = tamamlananlar.length;
    document.getElementById("bekleyenSayi").textContent = bekleyenler.length;
    basitListeCiz("tamamlananListe", tamamlananlar, "Bu hafta henüz tamamlanan yok.");
    basitListeCiz("bekleyenListe", bekleyenler, "Bekleyen iş yok. Tebrikler! 🎉");
}

// Başlık + küçük etiketten oluşan basit bir liste çizer
function basitListeCiz(listeId, liste, bosMesaj) {
    const ul = document.getElementById(listeId);
    ul.innerHTML = "";

    if (liste.length === 0) {
        const li = document.createElement("li");
        li.className = "bos-mesaj";
        li.textContent = bosMesaj;
        ul.appendChild(li);
        return;
    }

    for (let i = 0; i < liste.length; i++) {
        const li = document.createElement("li");
        li.className = "gorev";

        const bilgi = document.createElement("div");
        bilgi.className = "gorev-bilgi";

        const baslik = document.createElement("div");
        baslik.className = "gorev-baslik";
        baslik.textContent = liste[i].baslik;

        const etiket = document.createElement("div");
        etiket.className = "gorev-aciklama";
        etiket.textContent = liste[i].etiket;

        bilgi.appendChild(baslik);
        bilgi.appendChild(etiket);
        li.appendChild(bilgi);
        ul.appendChild(li);
    }
}

// "Tüm Verileri Sil" butonu: onay alınırsa görevleri ve rutinleri siler
document.getElementById("sifirlaButonu").addEventListener("click", function () {
    if (!confirm("Bütün görevler ve rutinler silinecek. Emin misin?")) {
        return;
    }
    localStorage.removeItem("gorevler");
    localStorage.removeItem("rutinler");
    sayfayiYenile();
    alert("Bütün veriler silindi.");
});

// Sayfadaki bütün bölümleri yeniden hesaplar
function sayfayiYenile() {
    bugununSayilariniGoster();
    seriyiGoster();
    haftalikYuzdeyiGoster();
    grafigiCiz();
    listeleriGoster();
}

// Sayfa açılınca her şeyi göster
sayfayiYenile();
