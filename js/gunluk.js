/* =========================================================
   gunluk.js - Günlük program sayfası
   Görev ekleme, düzenleme, silme ve tamamlama işlemleri
   ========================================================= */

// Form ve liste elemanlarını değişkenlere alıyoruz
const gorevFormu = document.getElementById("gorevFormu");
const baslikKutusu = document.getElementById("gorevBaslik");
const aciklamaKutusu = document.getElementById("gorevAciklama");
const tarihKutusu = document.getElementById("gorevTarih");
const saatKutusu = document.getElementById("gorevSaat");
const kaydetButonu = document.getElementById("kaydetButonu");
const vazgecButonu = document.getElementById("vazgecButonu");
const listeTarihi = document.getElementById("listeTarihi");
const oncelikKutusu = document.getElementById("gorevOncelik");
const kategoriKutusu = document.getElementById("gorevKategori");
const aramaKutusu = document.getElementById("aramaKutusu");
const durumFiltresi = document.getElementById("durumFiltresi");

// Rozetlerde görünecek yazılar
const ONCELIK_YAZILARI = { yuksek: "Yüksek", orta: "Orta", dusuk: "Düşük" };
const KATEGORI_YAZILARI = { okul: "Okul", spor: "Spor", kisisel: "Kişisel", diger: "Diğer" };

// Düzenlenen görevin id'si. null ise yeni görev ekleniyor demektir.
let duzenlenenId = null;

// Sayfa ilk açıldığında tarih kutularına bugünü yaz
tarihKutusu.value = bugununTarihi();
listeTarihi.value = bugununTarihi();

/* ---------- Listeyi ekrana çizme ---------- */

function gorevleriGoster() {
    const seciliTarih = listeTarihi.value;
    const gorevler = verileriGetir("gorevler");

    // Sadece seçilen güne ait görevleri al ve saate göre sırala
    const gununGorevleri = gorevler.filter(function (gorev) {
        return gorev.tarih === seciliTarih;
    });
    saateGoreSirala(gununGorevleri);

    // Arama kutusu ve durum filtresine göre listeyi süz.
    // Özet yazısı süzülmemiş listeyi baz alır, bu yüzden süzülmüş listeyi ayrı tutuyoruz.
    const arananYazi = aramaKutusu.value.trim().toLowerCase();
    const secilenDurum = durumFiltresi.value;
    const gosterilecekler = gununGorevleri.filter(function (gorev) {
        const baslikUyuyor = gorev.baslik.toLowerCase().includes(arananYazi);
        let durumUyuyor = true;
        if (secilenDurum === "bekleyen") {
            durumUyuyor = !gorev.tamamlandi;
        } else if (secilenDurum === "tamamlanan") {
            durumUyuyor = gorev.tamamlandi;
        }
        return baslikUyuyor && durumUyuyor;
    });

    // Başlık ve özet yazısı
    let baslik = tarihiYaziyaCevir(seciliTarih);
    if (seciliTarih === bugununTarihi()) {
        baslik = "Bugün - " + baslik;
    }
    document.getElementById("listeBaslik").textContent = baslik;

    const tamamlananSayisi = gununGorevleri.filter(function (g) { return g.tamamlandi; }).length;
    document.getElementById("listeOzet").textContent =
        gununGorevleri.length + " görev, " + tamamlananSayisi + " tamamlandı";

    const ul = document.getElementById("gorevListesi");
    ul.innerHTML = "";

    if (gosterilecekler.length === 0) {
        const li = document.createElement("li");
        li.className = "bos-mesaj";
        if (gununGorevleri.length === 0) {
            li.textContent = "Bu gün için görev yok. Formdan ekleyebilirsin.";
        } else {
            li.textContent = "Arama veya filtreye uyan görev bulunamadı.";
        }
        ul.appendChild(li);
        return;
    }

    // Her görev için bir liste elemanı oluştur
    for (let i = 0; i < gosterilecekler.length; i++) {
        ul.appendChild(gorevElemaniOlustur(gosterilecekler[i]));
    }
}

// Tek bir görev için <li> elemanı hazırlar
function gorevElemaniOlustur(gorev) {
    const li = document.createElement("li");
    li.className = "gorev";
    if (gorev.tamamlandi) {
        li.classList.add("tamamlandi");
    }

    // Tamamlandı kutucuğu
    const kutucuk = document.createElement("input");
    kutucuk.type = "checkbox";
    kutucuk.checked = gorev.tamamlandi;
    kutucuk.title = "Tamamlandı olarak işaretle";
    kutucuk.addEventListener("change", function () {
        tamamlandiDegistir(gorev.id);
    });

    // Başlık, saat ve açıklama
    const bilgi = document.createElement("div");
    bilgi.className = "gorev-bilgi";

    const baslik = document.createElement("div");
    baslik.className = "gorev-baslik";
    if (gorev.saat) {
        const saat = document.createElement("span");
        saat.className = "gorev-saat";
        saat.textContent = gorev.saat;
        baslik.appendChild(saat);
    }
    baslik.appendChild(document.createTextNode(gorev.baslik));
    bilgi.appendChild(baslik);

    if (gorev.aciklama) {
        const aciklama = document.createElement("div");
        aciklama.className = "gorev-aciklama";
        aciklama.textContent = gorev.aciklama;
        bilgi.appendChild(aciklama);
    }

    // Öncelik ve kategori rozetleri.
    // Eski kayıtlarda bu alanlar olmayabilir, o yüzden "||" ile varsayılan değer veriyoruz.
    const oncelik = gorev.oncelik || "orta";
    const kategori = gorev.kategori || "diger";
    const rozetSatiri = document.createElement("div");
    rozetSatiri.className = "rozet-satiri";

    const oncelikRozeti = document.createElement("span");
    oncelikRozeti.className = "rozet " + oncelik;
    oncelikRozeti.textContent = ONCELIK_YAZILARI[oncelik];

    const kategoriRozeti = document.createElement("span");
    kategoriRozeti.className = "rozet kategori " + kategori; // Örn: "rozet kategori spor"
    kategoriRozeti.textContent = KATEGORI_YAZILARI[kategori];

    rozetSatiri.appendChild(oncelikRozeti);
    rozetSatiri.appendChild(kategoriRozeti);
    bilgi.appendChild(rozetSatiri);

    // Düzenle ve Sil butonları
    const butonlar = document.createElement("div");
    butonlar.className = "gorev-butonlar";

    const duzenleButonu = document.createElement("button");
    duzenleButonu.className = "kucuk-buton";
    duzenleButonu.textContent = "Düzenle";
    duzenleButonu.addEventListener("click", function () {
        duzenlemeyiBaslat(gorev.id);
    });

    const silButonu = document.createElement("button");
    silButonu.className = "kucuk-buton sil";
    silButonu.textContent = "Sil";
    silButonu.addEventListener("click", function () {
        gorevSil(gorev.id);
    });

    butonlar.appendChild(duzenleButonu);
    butonlar.appendChild(silButonu);

    li.appendChild(kutucuk);
    li.appendChild(bilgi);
    li.appendChild(butonlar);
    return li;
}

/* ---------- Görev ekleme ve düzenleme ---------- */

// Form gönderildiğinde (Ekle veya Kaydet butonuna basılınca) çalışır
gorevFormu.addEventListener("submit", function (olay) {
    olay.preventDefault(); // Sayfanın yenilenmesini engelle

    const baslik = baslikKutusu.value.trim();
    if (baslik === "") {
        alert("Lütfen görev başlığı yaz.");
        return;
    }

    const gorevler = verileriGetir("gorevler");

    if (duzenlenenId === null) {
        // YENİ GÖREV: listeye yeni bir nesne ekle
        const yeniGorev = {
            id: Date.now(), // O anki zaman benzersiz bir sayı olduğu için id olarak kullanıyoruz
            baslik: baslik,
            aciklama: aciklamaKutusu.value.trim(),
            tarih: tarihKutusu.value,
            saat: saatKutusu.value,
            oncelik: oncelikKutusu.value,
            kategori: kategoriKutusu.value,
            tamamlandi: false
        };
        gorevler.push(yeniGorev);
    } else {
        // DÜZENLEME: id'si eşleşen görevi bul ve bilgilerini güncelle
        for (let i = 0; i < gorevler.length; i++) {
            if (gorevler[i].id === duzenlenenId) {
                gorevler[i].baslik = baslik;
                gorevler[i].aciklama = aciklamaKutusu.value.trim();
                gorevler[i].tarih = tarihKutusu.value;
                gorevler[i].saat = saatKutusu.value;
                gorevler[i].oncelik = oncelikKutusu.value;
                gorevler[i].kategori = kategoriKutusu.value;
            }
        }
    }

    verileriKaydet("gorevler", gorevler);

    // Görevin eklendiği günü listede göster
    listeTarihi.value = tarihKutusu.value;
    formuSifirla();
    gorevleriGoster();
});

// Düzenle butonuna basınca görevin bilgilerini forma doldurur
function duzenlemeyiBaslat(id) {
    const gorevler = verileriGetir("gorevler");
    const gorev = gorevler.find(function (g) { return g.id === id; });
    if (!gorev) {
        return;
    }

    duzenlenenId = id;
    baslikKutusu.value = gorev.baslik;
    aciklamaKutusu.value = gorev.aciklama;
    tarihKutusu.value = gorev.tarih;
    saatKutusu.value = gorev.saat;
    oncelikKutusu.value = gorev.oncelik || "orta";
    kategoriKutusu.value = gorev.kategori || "diger";

    document.getElementById("formBaslik").textContent = "Görevi Düzenle";
    kaydetButonu.textContent = "Değişiklikleri Kaydet";
    vazgecButonu.hidden = false;
    baslikKutusu.focus();
}

// Formu boşaltır ve "yeni görev" moduna döndürür
function formuSifirla() {
    duzenlenenId = null;
    gorevFormu.reset();
    tarihKutusu.value = listeTarihi.value;
    document.getElementById("formBaslik").textContent = "Yeni Görev Ekle";
    kaydetButonu.textContent = "Görevi Ekle";
    vazgecButonu.hidden = true;
}

vazgecButonu.addEventListener("click", formuSifirla);

/* ---------- Tamamlama ve silme ---------- */

// Görevin tamamlandı durumunu tersine çevirir (true <-> false)
function tamamlandiDegistir(id) {
    const gorevler = verileriGetir("gorevler");
    for (let i = 0; i < gorevler.length; i++) {
        if (gorevler[i].id === id) {
            gorevler[i].tamamlandi = !gorevler[i].tamamlandi;
        }
    }
    verileriKaydet("gorevler", gorevler);
    gorevleriGoster();
}

// Kullanıcıdan onay alıp görevi siler
function gorevSil(id) {
    if (!confirm("Bu görevi silmek istediğine emin misin?")) {
        return;
    }

    // filter ile silinecek görev dışındakileri alıyoruz
    const gorevler = verileriGetir("gorevler").filter(function (g) {
        return g.id !== id;
    });
    verileriKaydet("gorevler", gorevler);

    // Silinen görev düzenleniyorsa formu da temizle
    if (duzenlenenId === id) {
        formuSifirla();
    }
    gorevleriGoster();
}

/* ---------- Tarih seçimi ---------- */

// Listede gösterilen gün değişince listeyi yenile
listeTarihi.addEventListener("change", function () {
    if (listeTarihi.value === "") {
        listeTarihi.value = bugununTarihi();
    }
    // Yeni görev eklenecekse varsayılan tarih de seçilen gün olsun
    if (duzenlenenId === null) {
        tarihKutusu.value = listeTarihi.value;
    }
    gorevleriGoster();
});

document.getElementById("bugunButonu").addEventListener("click", function () {
    listeTarihi.value = bugununTarihi();
    if (duzenlenenId === null) {
        tarihKutusu.value = listeTarihi.value;
    }
    gorevleriGoster();
});

/* ---------- Arama ve filtre ---------- */

// Yazı yazıldıkça veya durum değişince listeyi yeniden çiz
aramaKutusu.addEventListener("input", gorevleriGoster);
durumFiltresi.addEventListener("change", gorevleriGoster);

/* ---------- Dünden kalanları bugüne taşıma ---------- */

document.getElementById("tasiButonu").addEventListener("click", function () {
    const dun = gunKaydir(-1);
    const bugun = bugununTarihi();
    const gorevler = verileriGetir("gorevler");

    // Dünün tamamlanmamış görevlerinin tarihini bugün yap (kopyalamıyoruz, taşıyoruz)
    let tasinanSayisi = 0;
    for (let i = 0; i < gorevler.length; i++) {
        if (gorevler[i].tarih === dun && !gorevler[i].tamamlandi) {
            gorevler[i].tarih = bugun;
            tasinanSayisi++;
        }
    }

    if (tasinanSayisi === 0) {
        alert("Dünden kalan tamamlanmamış görev yok.");
        return;
    }

    verileriKaydet("gorevler", gorevler);
    alert(tasinanSayisi + " görev bugüne taşındı.");

    // Bugünü göster
    listeTarihi.value = bugun;
    if (duzenlenenId === null) {
        tarihKutusu.value = bugun;
    }
    gorevleriGoster();
});

// Sayfa açılınca listeyi göster
gorevleriGoster();
