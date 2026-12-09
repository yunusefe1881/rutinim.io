/* =========================================================
   anasayfa.js - Ana sayfadaki özet bilgileri gösterir
   ========================================================= */

// Saate göre uygun selamlamayı yazar
function selamlamaYaz() {
    const saat = new Date().getHours();
    let mesaj;

    if (saat >= 5 && saat < 12) {
        mesaj = "Günaydın! ☀️";
    } else if (saat >= 12 && saat < 18) {
        mesaj = "İyi günler! 👋";
    } else {
        mesaj = "İyi akşamlar! 🌙";
    }

    document.getElementById("selamlama").textContent = mesaj;
    document.getElementById("bugunTarihi").textContent =
        "Bugün " + tarihiYaziyaCevir(bugununTarihi()) + ". Gününü planlamaya hazır mısın?";
}

// Motivasyon sözleri. Her gün listeden farklı bir söz gösterilir.
const SOZLER = [
    "Küçük adımlar, büyük yolculukların başlangıcıdır.",
    "Bugün yapabileceğini yarına bırakma.",
    "Düzenli çalışmak, yetenekten daha değerlidir.",
    "Başlamak, bitirmenin yarısıdır.",
    "Her gün biraz daha iyi ol.",
    "Planı olan, zamanı yönetir.",
    "Vazgeçmediğin sürece kaybetmiş sayılmazsın.",
    "Disiplin, hedeflerle başarı arasındaki köprüdür.",
    "Zor olan başlamaktır, devamı gelir.",
    "Bugünün emeği, yarının başarısıdır."
];

// Yılın kaçıncı günü olduğuna göre söz seçer.
// Gün boyunca aynı söz kalır, ertesi gün sıradaki söz gelir.
function gunlukSozuGoster() {
    const bugun = new Date();
    const yilBasi = new Date(bugun.getFullYear(), 0, 0);
    const yilinGunu = Math.floor((bugun - yilBasi) / (1000 * 60 * 60 * 24));
    document.getElementById("gunlukSoz").textContent = "“" + SOZLER[yilinGunu % SOZLER.length] + "”";
}

// Art arda tamamlanan gün sayısını (seri) gösterir
function seriyiGoster() {
    const seri = seriyiHesapla();
    const yazi = document.getElementById("seriYazisi");
    if (seri === 0) {
        yazi.textContent = "Seri başlatmak için bugünkü görevlerini tamamla!";
    } else {
        yazi.textContent = "🔥 " + seri + " günlük seri! Böyle devam et.";
    }
}

// Bugünün görevlerini sayar ve kutulara yazar
function gunlukOzetiGoster() {
    const gorevler = verileriGetir("gorevler");
    const bugun = bugununTarihi();

    // filter: sadece bugüne ait görevleri seçer
    const bugununGorevleri = gorevler.filter(function (gorev) {
        return gorev.tarih === bugun;
    });

    const tamamlananlar = bugununGorevleri.filter(function (gorev) {
        return gorev.tamamlandi;
    });

    document.getElementById("toplamGorev").textContent = bugununGorevleri.length;
    document.getElementById("tamamlananGorev").textContent = tamamlananlar.length;
    document.getElementById("bekleyenGorev").textContent = bugununGorevleri.length - tamamlananlar.length;

    // Henüz tamamlanmamış görevlerden ilk 3 tanesini göster
    const bekleyenler = bugununGorevleri.filter(function (gorev) {
        return !gorev.tamamlandi;
    });
    saateGoreSirala(bekleyenler);
    listeyiCiz("siradakiGorevler", bekleyenler.slice(0, 3), "Bekleyen görevin yok. Harika! 🎉");
}

// Haftalık ilerleme çubuğunu doldurur
function haftalikIlerlemeGoster() {
    const sonuc = haftalikIlerlemeHesapla();

    // Çubuğun genişliği yüzde kadar olur
    document.getElementById("haftalikCubuk").style.width = sonuc.yuzde + "%";
    document.getElementById("haftalikYazi").textContent =
        "Bu hafta " + sonuc.toplam + " görev ve rutinden " + sonuc.tamamlanan +
        " tanesini tamamladın (%" + sonuc.yuzde + ").";
}

// Haftanın bugününe ait rutinleri listeler
function bugununRutinleriniGoster() {
    const gunIndeksi = haftaninGunIndeksi(new Date());
    const rutinler = verileriGetir("rutinler").filter(function (rutin) {
        return rutin.gun === gunIndeksi;
    });
    saateGoreSirala(rutinler);

    document.getElementById("rutinBaslik").textContent = "Bugünün Rutinleri (" + GUN_ADLARI[gunIndeksi] + ")";
    listeyiCiz("bugununRutinleri", rutinler, "Bugün için rutin eklenmemiş.");
}

// Verilen listeyi ekrandaki <ul> içine basitçe yazar (sadece görüntüleme)
function listeyiCiz(listeId, liste, bosMesaj) {
    const ul = document.getElementById(listeId);
    ul.innerHTML = ""; // Önce eski içeriği temizle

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
        if (liste[i].tamamlandi) {
            li.classList.add("tamamlandi");
        }

        const bilgi = document.createElement("div");
        bilgi.className = "gorev-bilgi";

        const baslik = document.createElement("div");
        baslik.className = "gorev-baslik";

        // Saat varsa başlığın önüne küçük etiket olarak ekle
        if (liste[i].saat) {
            const saat = document.createElement("span");
            saat.className = "gorev-saat";
            saat.textContent = liste[i].saat;
            baslik.appendChild(saat);
        }
        // textContent kullanıyoruz: kullanıcı ne yazarsa yazsın düz yazı olarak görünür
        baslik.appendChild(document.createTextNode(liste[i].baslik));

        bilgi.appendChild(baslik);
        li.appendChild(bilgi);
        ul.appendChild(li);
    }
}

// Sayfa açıldığında bütün bölümleri doldur
selamlamaYaz();
gunlukSozuGoster();
seriyiGoster();
gunlukOzetiGoster();
haftalikIlerlemeGoster();
bugununRutinleriniGoster();
