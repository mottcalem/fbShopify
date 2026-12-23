# SmartFit eğitmen seçimi

## Yayın öncesi

Yerel tema paketini Online Store → Themes → Add theme → Upload zip ile tema kitaplığına ekleyin. Publish seçmeyin. Alternatif olarak güncel temanın kopyasına yalnızca aşağıdaki altı dosyayı aktarın. Bu yöntem Git ile mağaza arasındaki diğer ayar farklarını önler.

- sections/smartfit-stand.liquid, assets/smartfit-stand.js, assets/smartfit-stand.css
- sections/smartfit-centers.liquid, sections/smartfit-trainers.liquid, assets/smartfit-referral.js

Mevcut page.stand şablonu doğrudan smartfit-stand bölümünü çağırır. Özel bir eğitmen snippet'i yoktur. layout/theme.liquid dosyasındaki gizleme kuralları korunur. Önizlemede ilgili sayfayı mağazanın kendi alan adında açın. BixGrow uygulama gömmesini kopya temada kontrol edin. Uygulama panelindeki etkinleştirme bağlantısı canlı temayı açabilir. Tema kopyasının kendi düzenleyicisindeki App embeds bölümünü kullanın.

## Shopify yönetimi

Settings → Custom data → Metaobjects → Add definition üzerinden aşağıdaki iki tanımı sırayla oluşturun. Tür ve alan anahtarları birebir eşleşmeli. Storefronts / Online Store okuma erişimini açın. Web sayfası olarak yayımlama gerekmez. Taslak özelliği açıksa kayıtları Active yapın. Ayrıca aşağıdaki active alanını doğru seçin. Metaobject kayıtları mağaza genelindedir. Yalnızca kamuya açık alanlar kullanın.

| Fitness Merkezi alanı | Anahtar | Tür |
|---|---|---|
| Merkez adı | name | Tek satır metin, görünen ad |
| Merkez logosu | logo | Dosya, yalnız resim, isteğe bağlı |
| Affiliate kodu | affiliate_code | Tek satır metin |
| Affiliate bağlantısı | affiliate_url | URL |
| Aktif | active | Doğru/Yanlış |

Tür anahtarını `sf_center` yapın. Logo yönetim için saklanır, sayfa tasarımında gösterilmez.

| Eğitmen alanı | Anahtar | Tür |
|---|---|---|
| Ad soyad | full_name | Tek satır metin, görünen ad |
| Profil fotoğrafı | photo | Dosya, yalnız resim, isteğe bağlı |
| Unvan | job_title | Tek satır metin, varsayılan Eğitmen |
| Fitness merkezi | center | Tek metaobject referansı → sf_center |
| Affiliate kodu | affiliate_code | Tek satır metin |
| Affiliate bağlantısı | affiliate_url | URL |
| Sıralama | sort_order | Tam sayı, küçükten büyüğe |
| Aktif | active | Doğru/Yanlış |

Tür anahtarını `sf_trainer` yapın. Content → Metaobjects üzerinden önce merkezi, sonra eğitmeni ekleyin.

| Kayıt | affiliate_code | affiliate_url | Ek değerler |
|---|---|---|---|
| FootBalance Türkiye | duRnXC3P5H | https://shop.footbalance.com.tr?bg_ref=duRnXC3P5H | active açık |
| Gizem Er | sV6EfOLEso | https://shop.footbalance.com.tr?bg_ref=sV6EfOLEso | center → FootBalance Türkiye, job_title → Eğitmen, sort_order → 1, active açık |

Kodun büyük/küçük harflerini koruyun. Kod iki tür arasında da benzersiz olmalı. URL mağazanın HTTPS kök adresini veya aynı landing page yolunu ve yalnızca eşleşen bg_ref parametresini içermeli. Kısaltılmış link yerine BixGrow'un tam bağlantısını kullanın. Bir eğitmeni taşırken BixGrow MLM üst hesabını da ayrıca kontrol edin. Shopify ilişkisi MLM kaydını değiştirmez.

## QR ve veri akışı

[Merkez girişi](https://shop.footbalance.com.tr/pages/sana-uygun-smartfiti-bul?bg_ref=duRnXC3P5H) ve [doğrudan eğitmen girişi](https://shop.footbalance.com.tr/pages/sana-uygun-smartfiti-bul?bg_ref=sV6EfOLEso). Bunlar verdiğiniz kodlarla oluşturulan sayfa adresleridir. Basılı QR'ı fiziksel olarak okutun. Nihai URL merkez girişiyse değişiklik gerekmez. Kök bağlantı ana sayfayı açar. Aracı bir servis sorgu parametrelerini atıyorsa dinamik QR hedefini [BixGrow Custom Link](https://docs.bixgrow.com/affiliate-links/manage-affiliate-links/custom-link) ile oluşturulmuş merkez sayfasına çevirin. Sabit QR üzerinde hedef değiştirilemiyorsa mevcut yönlendiricide düzeltme veya yeni QR gerekir.

[Shopify bölüm API'si](https://shopify.dev/docs/api/ajax/section-rendering) ile [250 kayıtlık sayfalar](https://shopify.dev/docs/apps/build/metaobjects/metaobject-limits) yüklenir. Referans yoksa istek yapılmaz. Referans varsa iki dizinin aktif, herkese açık alanları indirilir ve merkez tarayıcıda filtrelenir. Yüzlerce kayıt için uygundur. Üst sınır tür başına 25.000 kayıttır. Dizin yanıtı bozuksa veya 8 saniyede tamamlanamazsa test mevcut referansla açılır. Yanıtları önizlemede Network üzerinden section_id=smartfit-centers ve section_id=smartfit-trainers ile kontrol edin. Shopify gerçek Liquid çıktısı yerel testte taklit edildi.

Seçimden sonra gerçek sayfa geçişi yapılır. Otomatik devam için sekmeye özel tek kullanımlık belirteç iki dakika geçerlidir. sessionStorage kapalıysa yönlendirme yapılır, testi elle başlatmak gerekebilir. Yenilemede seçim korunabilir, test ilk sorudan açılır. Tarayıcıda BixGrow'un kendi çerez ömrü geçerlidir.

## Ölçüm ve sipariş kabul kontrolleri

[Shopify Customer Privacy](https://shopify.dev/docs/api/customer-privacy) analitiğe izin verirse dataLayer'a trainer_selection_view, trainer_selected, trainer_selection_skipped ve smartfit_quiz_started gönderilir. GTM Preview ile center_id, trainer_id ve selection_type alanlarını kontrol edin. Kimlikler Shopify kayıt numaralarıdır. GTM'de GA4 özel etkinlik tetikleyicileri ve etiketleri ayrıca doğrulanmalı. Mevcut GTM yapılandırması değiştirilmedi.

BixGrow'da iki hesabın onayını, gerçek bağlantılarını, MLM ağacını, son tıklamanın önceki hesabın yerine geçmesini ve Customer Discount → Auto-applied ayarını kontrol edin. [Kuponun önceliği](https://docs.bixgrow.com/affiliate-program/commission-priority) nedeniyle ödeme ekranında kalan merkez kuponu eğitmen satışını geçersiz kılabilir. Tema kupon silmez ve komisyon hesaplamaz.

Her denemeyi temiz bir tarayıcı profiliyle başlatın. Ayrıca aynı profilde eğitmen → merkez → atla sırasını tekrarlayın. Gerçek ödeme yapmayın. Uygulamanın desteklediği onaylı test siparişi imkânı yoksa ilk izinli siparişlerin numaralarını Dönüşümler ve MLM raporlarıyla karşılaştırın.

| Deneme | Kontrol |
|---|---|
| Merkez → Gizem | Tıklama eğitmene geçti mi? Siparişte doğrudan Gizem, ağ komisyonunda FootBalance Türkiye var mı? |
| Merkez → atla | Yalnız FootBalance Türkiye doğrudan komisyon alıyor mu? |
| Doğrudan Gizem | Seçim atlanıyor mu? Gizem ve geçerli MLM ilişkisi korunuyor mu? |
| Normal / bilinmeyen | Seçim açılmadan mevcut akış çalışıyor mu? Tema bir referans ekliyor mu? |
| Gizem → geri → atla | Merkez referansına dönüyor mu? Eski kupon veya önceki tıklama sonucu değiştiriyor mu? |
| Kuponlu ve kuponsuz | Uygulanan kuponun sahibi, sipariş numarası ve doğrudan komisyon sahibi doğru mu? Tek sipariş için mükerrer doğrudan komisyon var mı? |

Stoklu beden, sepet, ödeme ekranı, popup gizleme ve normal ürün sayfasını kopya temada ayrıca kontrol edin. Yerel test için Playwright bulunan ortamda `node tests/smartfit-referral.cjs /yol/kaydedilmis-smartfit.html` çalıştırın. Tarayıcı istekleri taklit edilir.
