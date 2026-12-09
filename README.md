# Rutinim – Günlük Program ve Haftalık Rutin Takip Sitesi

Günlük görevlerini ve haftalık rutinlerini planlayıp takip edebileceğin basit bir web sitesi.
Sadece **HTML5, CSS3 ve JavaScript** kullanıldı. Kütüphane yok, internet bağlantısı gerekmiyor.

## Nasıl Çalıştırılır?

1. `performans` klasörünü aç.
2. `index.html` dosyasına çift tıkla. Site tarayıcıda (Chrome, Edge, Firefox) açılır.
3. İstersen VS Code'da **Live Server** eklentisiyle de açabilirsin: `index.html` üzerinde sağ tık → *Open with Live Server*.

Kurulum gerekmez. Veriler tarayıcının **LocalStorage** alanında saklanır. Sayfayı yenilesen veya tarayıcıyı kapatsan da veriler kaybolmaz.
(Not: Veriler aynı bilgisayardaki aynı tarayıcıya kaydedilir. Başka bir tarayıcıda açarsan boş başlar.)

## Klasör Yapısı

```
performans/
├── index.html          → Ana sayfa (karşılama, tarih, günün özeti, haftalık ilerleme)
├── gunluk.html         → Günlük program (görev ekle, düzenle, sil, tamamla)
├── haftalik.html       → Haftalık rutin (Pazartesi–Pazar)
├── istatistik.html     → İstatistikler ve grafik
├── css/
│   └── style.css       → Bütün sayfaların tasarımı
├── js/
│   ├── ortak.js        → Bütün sayfaların kullandığı ortak fonksiyonlar
│   ├── anasayfa.js     → Ana sayfanın kodları
│   ├── gunluk.js       → Günlük program sayfasının kodları
│   ├── haftalik.js     → Haftalık rutin sayfasının kodları
│   └── istatistik.js   → İstatistik sayfasının kodları
├── README.md           → Bu dosya
└── PROJE_TANITIMI.md   → Öğretmene sunulacak proje tanıtımı
```

Her HTML sayfası önce `ortak.js`'i, sonra kendi JS dosyasını yükler.

## Kullanılan Teknolojiler

| Teknoloji | Ne için kullanıldı |
|---|---|
| **HTML5** | Sayfaların iskeleti, formlar (`input type="date"`, `type="time"`), menü |
| **CSS3** | Renkler (CSS değişkenleri), kart tasarımı, Flexbox ve Grid ile yerleşim, `@media` ile mobil uyum |
| **JavaScript** | Görev ekleme/silme/düzenleme, hesaplamalar, sayfaya eleman ekleme |
| **LocalStorage** | Verileri tarayıcıda kalıcı olarak saklama |

## Veriler Nasıl Saklanıyor?

LocalStorage'da üç kayıt var:

- **`gorevler`** – Günlük görevler listesi. Her görev şöyle bir nesnedir:
  ```js
  { id: 1765281234567, baslik: "Matematik ödevi", aciklama: "Sayfa 45",
    tarih: "2026-12-09", saat: "10:00", oncelik: "yuksek", kategori: "okul",
    tamamlandi: false }
  ```
  (`oncelik` ve `kategori` sonradan eklendi. Eski kayıtlarda bu alanlar yoksa kodda `gorev.oncelik || "orta"` ile varsayılan değer kullanılır.)
- **`rutinler`** – Haftalık rutinler. `gun` değeri 0 = Pazartesi, 6 = Pazar:
  ```js
  { id: 1765281299999, gun: 2, baslik: "Spor", saat: "07:00", tamamlandi: true }
  ```
- **`haftaBaslangici`** – Bu haftanın pazartesi tarihi (haftalık sıfırlama için).
- **`tema`** – `"karanlik"` veya `"acik"` (seçilen tema).

`id` olarak `Date.now()` kullanılır. Bu, 1970'ten beri geçen milisaniye sayısıdır ve her seferinde farklı olduğu için görevleri birbirinden ayırmaya yarar.

## Önemli Kod Bölümleri

### 1. Verileri kaydetme ve okuma (`js/ortak.js`)
LocalStorage sadece yazı (string) saklayabilir. Bu yüzden diziyi kaydederken `JSON.stringify` ile yazıya, okurken `JSON.parse` ile tekrar diziye çeviriyoruz.
```js
function verileriKaydet(anahtar, veri) {
    localStorage.setItem(anahtar, JSON.stringify(veri));
}
```

### 2. Görev ekleme ve düzenleme (`js/gunluk.js`)
Aynı form hem ekleme hem düzenleme için kullanılır. `duzenlenenId` değişkeni `null` ise yeni görev eklenir, bir sayı ise o id'ye sahip görev güncellenir. `olay.preventDefault()` formun sayfayı yenilemesini engeller.

### 3. Listeyi ekrana çizme
Her değişiklikten sonra liste temizlenir (`innerHTML = ""`) ve LocalStorage'daki verilerden yeniden oluşturulur. Elemanlar `document.createElement` ile yapılır, kullanıcının yazdığı metin `textContent` ile eklenir. Böylece biri başlığa HTML kodu yazsa bile kod olarak çalışmaz, düz yazı olarak görünür.

### 4. Haftanın günü hesabı (`js/ortak.js`)
JavaScript'te `getDay()` Pazar için 0, Pazartesi için 1 verir. Biz haftayı Pazartesi'den başlattığımız için `haftaninGunIndeksi()` fonksiyonu bunu Pazartesi = 0 … Pazar = 6 olacak şekilde düzeltir.

### 5. Haftalık sıfırlama (`js/ortak.js` → `haftalikSifirlamaKontrol`)
Her sayfa açıldığında bu haftanın pazartesi tarihi, kayıtlı `haftaBaslangici` ile karşılaştırılır. Farklıysa yeni haftaya geçilmiştir: bütün rutinlerin `tamamlandi` değeri `false` yapılır. Böylece rutinler her hafta yeniden takip edilir.

### 6. Yüzde hesabı (`js/ortak.js` → `haftalikIlerlemeHesapla`)
```
yüzde = (tamamlanan / toplam) × 100
```
Bu haftaki görevler + bütün rutinler sayılır. Toplam 0 ise sıfıra bölme olmasın diye yüzde 0 kabul edilir. İlerleme çubuğunun genişliği de bu yüzdeyle ayarlanır: `cubuk.style.width = yuzde + "%"`.

### 7. Grafik (`js/istatistik.js`)
Grafik için kütüphane kullanılmadı. Her gün için bir `div` oluşturulur ve yüksekliği o günün tamamlanma yüzdesi kadar yapılır (`style.height = yuzde + "%"`).

### 8. Mobil uyum (`css/style.css`)
`@media (max-width: 768px)` ve `@media (max-width: 480px)` kuralları ekran küçülünce iki sütunlu alanları tek sütuna düşürür, haftalık kartları 4 → 2 → 1 sütuna indirir.

### 9. Öncelik ve kategori (`js/gunluk.js`)
Forma iki açılır liste (`<select>`) eklendi. Seçilen değerler görev nesnesine `oncelik` ve `kategori` olarak kaydedilir. Listede bu değerler renkli küçük rozetlerle gösterilir (renkler CSS'teki `.rozet.yuksek` gibi sınıflardan gelir).

### 10. Arama ve filtre (`js/gunluk.js`)
Arama kutusuna her harf yazıldığında (`input` olayı) veya durum seçici değiştiğinde (`change` olayı) liste yeniden çizilir. `filter` ile başlığında aranan yazı geçen (`includes`) ve seçilen duruma uyan görevler ayrılır.

### 11. Dünden kalanları bugüne taşıma (`js/gunluk.js`)
Dünün tarihi `gunKaydir(-1)` ile bulunur. Dünden tamamlanmamış görevlerin `tarih` değeri bugünün tarihi yapılır. Görev kopyalanmaz, taşınır; böylece aynı iş iki kez sayılmaz.

### 12. Birden fazla güne rutin (`js/haftalik.js`)
Forma 7 tane gün kutucuğu (`checkbox`) döngüyle eklenir. Form gönderilince `querySelectorAll("#gunSecimleri input:checked")` ile işaretli günler bulunur ve her biri için bir rutin eklenir. Hiç gün seçilmezse uyarı verilir.

### 13. Seri (`js/ortak.js` → `seriyiHesapla`)
Önce her tarih için toplam ve tamamlanan görev sayısı bir nesnede toplanır. Sonra bugünden geriye doğru gidilir: o gün en az bir görev varsa ve hepsi tamamlanmışsa seri 1 artar, değilse sayma durur. Bugün henüz bitmediyse seri bozulmaz; sayma dünden devam eder.

### 14. Karanlık tema (`css/style.css`, `js/ortak.js`)
Renkler CSS değişkenleri ile tanımlı olduğu için `body.karanlik` sınıfı altında bu değişkenlere koyu renkler verilmesi yeterli oldu. Menüdeki düğme body'ye bu sınıfı ekler/kaldırır ve seçimi LocalStorage'a (`tema`) kaydeder.

### 15. Günlük söz (`js/anasayfa.js`)
10 sözlük bir dizi var. Yılın kaçıncı günü olduğu hesaplanır ve `gun % söz sayısı` ile söz seçilir. Böylece gün boyunca aynı söz görünür, ertesi gün değişir.

## Test Edilenler
- Görev ekleme, saate göre sıralama, tamamlandı işaretleme, düzenleme, silme
- Başka bir tarih seçip o günün görevlerini görme
- Haftalık rutin ekleme, işaretleme, düzenleme, silme
- Ana sayfa ve istatistik sayılarının görevlerle birlikte değişmesi
- Sayfa yenilenince verilerin durması
- Yeni haftada rutin işaretlerinin sıfırlanması
- "Tüm Verileri Sil" butonu
- Öncelik/kategori rozetleri, eski kayıtların hata vermeden görünmesi
- Arama ve Tümü/Bekleyen/Tamamlanan filtresi
- Dünden kalanları bugüne taşıma
- Birden fazla güne rutin ekleme (hiç gün seçilmezse uyarı)
- Seri hesabı (boş veri, kesintili günler, bitmemiş bugün)
- Karanlık tema ve seçimin saklanması
- Günlük sözün gösterilmesi
- Telefon ve bilgisayar ekranında görünüm
