/* =========================================================
   haftalik.js - Haftalık rutin sayfası
   Pazartesi'den Pazar'a 7 gün kartı oluşturur.
   Her güne rutin eklenebilir, işaretlenebilir, düzenlenebilir ve silinebilir.
   ========================================================= */

// Bütün haftayı ekrana çizer
function haftayiGoster() {
    const izgara = document.getElementById("haftaIzgara");
    izgara.innerHTML = ""; // Önce eski kartları temizle

    const rutinler = verileriGetir("rutinler");
    const haftaTarihleri = buHaftaninTarihleri();
    const bugunIndeksi = haftaninGunIndeksi(new Date());

    // 7 gün için döngü (0 = Pazartesi, 6 = Pazar)
    for (let gun = 0; gun < 7; gun++) {
        // Bu güne ait rutinleri seç
        const gununRutinleri = rutinler.filter(function (rutin) {
            return rutin.gun === gun;
        });
        saateGoreSirala(gununRutinleri);

        izgara.appendChild(gunKartiOlustur(gun, gununRutinleri, haftaTarihleri[gun], gun === bugunIndeksi));
    }

    ozetiGuncelle(rutinler);
}

// Bir günün kartını (başlık + rutin listesi + ekleme formu) oluşturur
function gunKartiOlustur(gun, gununRutinleri, tarih, bugunMu) {
    const kart = document.createElement("div");
    kart.className = "gun-karti";
    if (bugunMu) {
        kart.classList.add("bugun");
    }

    /* --- Kartın üst kısmı: gün adı ve sayaç --- */
    const ust = document.createElement("div");
    ust.className = "gun-ust";

    const baslik = document.createElement("h3");
    baslik.textContent = GUN_ADLARI[gun];
    if (bugunMu) {
        const etiket = document.createElement("span");
        etiket.className = "bugun-etiketi";
        etiket.textContent = "Bugün";
        baslik.appendChild(etiket);
    }

    const tamamlanan = gununRutinleri.filter(function (r) { return r.tamamlandi; }).length;
    const sayac = document.createElement("span");
    sayac.className = "rutin-sayac";
    sayac.textContent = tamamlanan + "/" + gununRutinleri.length;

    ust.appendChild(baslik);
    ust.appendChild(sayac);
    kart.appendChild(ust);

    // Günün tarihi (örn: 9 Aralık)
    const tarihYazisi = document.createElement("div");
    tarihYazisi.className = "kucuk-yazi";
    tarihYazisi.textContent = metniTariheCevir(tarih).toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
    kart.appendChild(tarihYazisi);

    /* --- Rutin listesi --- */
    const ul = document.createElement("ul");
    ul.className = "gorev-listesi";

    if (gununRutinleri.length === 0) {
        const li = document.createElement("li");
        li.className = "bos-mesaj";
        li.textContent = "Rutin yok";
        ul.appendChild(li);
    }

    for (let i = 0; i < gununRutinleri.length; i++) {
        ul.appendChild(rutinElemaniOlustur(gununRutinleri[i]));
    }
    kart.appendChild(ul);

    /* --- Rutin ekleme formu --- */
    const form = document.createElement("form");
    form.className = "rutin-form";

    const baslikKutusu = document.createElement("input");
    baslikKutusu.type = "text";
    baslikKutusu.placeholder = "Yeni rutin (örn: Spor)";
    baslikKutusu.maxLength = 60;

    const satir = document.createElement("div");
    satir.className = "form-satir";

    const saatKutusu = document.createElement("input");
    saatKutusu.type = "time";

    const ekleButonu = document.createElement("button");
    ekleButonu.type = "submit";
    ekleButonu.className = "buton";
    ekleButonu.textContent = "Ekle";

    satir.appendChild(saatKutusu);
    satir.appendChild(ekleButonu);
    form.appendChild(baslikKutusu);
    form.appendChild(satir);

    // Form gönderilince bu güne yeni rutin ekle
    form.addEventListener("submit", function (olay) {
        olay.preventDefault();
        const rutinAdi = baslikKutusu.value.trim();
        if (rutinAdi === "") {
            alert("Lütfen rutin adını yaz.");
            return;
        }
        rutinEkle(gun, rutinAdi, saatKutusu.value);
    });

    kart.appendChild(form);
    return kart;
}

// Tek bir rutin için <li> elemanı oluşturur
function rutinElemaniOlustur(rutin) {
    const li = document.createElement("li");
    li.className = "gorev";
    if (rutin.tamamlandi) {
        li.classList.add("tamamlandi");
    }

    const kutucuk = document.createElement("input");
    kutucuk.type = "checkbox";
    kutucuk.checked = rutin.tamamlandi;
    kutucuk.title = "Tamamlandı olarak işaretle";
    kutucuk.addEventListener("change", function () {
        rutinTamamlandiDegistir(rutin.id);
    });

    const bilgi = document.createElement("div");
    bilgi.className = "gorev-bilgi";
    const baslik = document.createElement("div");
    baslik.className = "gorev-baslik";
    if (rutin.saat) {
        const saat = document.createElement("span");
        saat.className = "gorev-saat";
        saat.textContent = rutin.saat;
        baslik.appendChild(saat);
    }
    baslik.appendChild(document.createTextNode(rutin.baslik));
    bilgi.appendChild(baslik);

    const butonlar = document.createElement("div");
    butonlar.className = "gorev-butonlar";

    const duzenleButonu = document.createElement("button");
    duzenleButonu.className = "kucuk-buton";
    duzenleButonu.textContent = "✎";
    duzenleButonu.title = "Düzenle";
    duzenleButonu.addEventListener("click", function () {
        rutinDuzenle(rutin.id);
    });

    const silButonu = document.createElement("button");
    silButonu.className = "kucuk-buton sil";
    silButonu.textContent = "✕";
    silButonu.title = "Sil";
    silButonu.addEventListener("click", function () {
        rutinSil(rutin.id);
    });

    butonlar.appendChild(duzenleButonu);
    butonlar.appendChild(silButonu);

    li.appendChild(kutucuk);
    li.appendChild(bilgi);
    li.appendChild(butonlar);
    return li;
}

/* ---------- Rutin işlemleri ---------- */

// Yeni rutin ekler ve kaydeder
function rutinEkle(gun, baslik, saat) {
    const rutinler = verileriGetir("rutinler");
    rutinler.push({
        id: Date.now(),
        gun: gun,
        baslik: baslik,
        saat: saat,
        tamamlandi: false
    });
    verileriKaydet("rutinler", rutinler);
    haftayiGoster();
}

// Rutinin tamamlandı durumunu tersine çevirir
function rutinTamamlandiDegistir(id) {
    const rutinler = verileriGetir("rutinler");
    for (let i = 0; i < rutinler.length; i++) {
        if (rutinler[i].id === id) {
            rutinler[i].tamamlandi = !rutinler[i].tamamlandi;
        }
    }
    verileriKaydet("rutinler", rutinler);
    haftayiGoster();
}

// prompt penceresi ile rutinin adını ve saatini değiştirir
function rutinDuzenle(id) {
    const rutinler = verileriGetir("rutinler");
    for (let i = 0; i < rutinler.length; i++) {
        if (rutinler[i].id === id) {
            const yeniAd = prompt("Rutinin yeni adı:", rutinler[i].baslik);
            // İptal'e basılırsa prompt null döndürür, o zaman hiçbir şey yapma
            if (yeniAd === null || yeniAd.trim() === "") {
                return;
            }

            const yeniSaat = prompt("Saat (SS:DD biçiminde, boş bırakabilirsin):", rutinler[i].saat);
            if (yeniSaat === null) {
                return;
            }

            // Saat doğru biçimde değilse uyar (örn: 07:30)
            const saat = yeniSaat.trim();
            if (saat !== "" && !/^([01]\d|2[0-3]):[0-5]\d$/.test(saat)) {
                alert("Saat 07:30 gibi yazılmalı.");
                return;
            }

            rutinler[i].baslik = yeniAd.trim();
            rutinler[i].saat = saat;
        }
    }
    verileriKaydet("rutinler", rutinler);
    haftayiGoster();
}

// Onay alıp rutini siler
function rutinSil(id) {
    if (!confirm("Bu rutini silmek istediğine emin misin?")) {
        return;
    }
    const rutinler = verileriGetir("rutinler").filter(function (r) {
        return r.id !== id;
    });
    verileriKaydet("rutinler", rutinler);
    haftayiGoster();
}

// Üstteki ilerleme çubuğunu ve yazıyı günceller
function ozetiGuncelle(rutinler) {
    const tamamlanan = rutinler.filter(function (r) { return r.tamamlandi; }).length;
    let yuzde = 0;
    if (rutinler.length > 0) {
        yuzde = Math.round((tamamlanan / rutinler.length) * 100);
    }
    document.getElementById("rutinCubuk").style.width = yuzde + "%";
    document.getElementById("rutinOzet").textContent =
        rutinler.length + " rutinden " + tamamlanan + " tanesi tamamlandı (%" + yuzde + ")";
}

/* ---------- Birden fazla güne rutin ekleme ---------- */

// 7 günün kutucuklarını (Pzt ... Paz) oluşturur
function gunKutucuklariniOlustur() {
    const alan = document.getElementById("gunSecimleri");
    for (let gun = 0; gun < 7; gun++) {
        const etiket = document.createElement("label");
        etiket.className = "gun-secimi";

        const kutucuk = document.createElement("input");
        kutucuk.type = "checkbox";
        kutucuk.value = gun; // Günün numarası (0 = Pazartesi)

        etiket.appendChild(kutucuk);
        etiket.appendChild(document.createTextNode(GUN_KISALTMALARI[gun]));
        alan.appendChild(etiket);
    }
}

document.getElementById("cokluGunFormu").addEventListener("submit", function (olay) {
    olay.preventDefault();

    const baslik = document.getElementById("cokluBaslik").value.trim();
    const saat = document.getElementById("cokluSaat").value;
    if (baslik === "") {
        alert("Lütfen rutin adını yaz.");
        return;
    }

    // İşaretlenen günlerin numaralarını topla
    const secilenKutular = document.querySelectorAll("#gunSecimleri input:checked");
    if (secilenKutular.length === 0) {
        alert("En az bir gün seçmelisin.");
        return;
    }

    // Seçilen her gün için bir rutin ekle, hepsini tek seferde kaydet
    const rutinler = verileriGetir("rutinler");
    const simdi = Date.now();
    for (let i = 0; i < secilenKutular.length; i++) {
        rutinler.push({
            id: simdi + i, // Aynı anda eklendikleri için id'ler birbirine karışmasın diye i ekliyoruz
            gun: Number(secilenKutular[i].value),
            baslik: baslik,
            saat: saat,
            tamamlandi: false
        });
    }
    verileriKaydet("rutinler", rutinler);

    // Formu temizle
    document.getElementById("cokluGunFormu").reset();
    haftayiGoster();
});

// Sayfa açılınca haftayı göster
gunKutucuklariniOlustur();
haftayiGoster();
