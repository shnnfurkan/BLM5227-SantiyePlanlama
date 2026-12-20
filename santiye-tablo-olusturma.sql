CREATE TABLE kullanicilar (
    kullanici_id SERIAL PRIMARY KEY,
    ad_soyad VARCHAR(100) NOT NULL,
    e_posta VARCHAR(150) NOT NULL UNIQUE,
    sifre VARCHAR(255) NOT NULL,
    rol VARCHAR(20) NOT NULL DEFAULT 'Sef',

    CHECK (rol IN ('Admin', 'Sef'))
);


CREATE TABLE santiyeler (
    santiye_id SERIAL PRIMARY KEY,
    santiye_sefi_id INTEGER UNIQUE,
    santiye_adi VARCHAR(150) NOT NULL,
    adres VARCHAR(250) NOT NULL,
    baslangic_tarihi DATE NOT NULL,
    bitis_tarihi DATE NOT NULL,

    FOREIGN KEY (santiye_sefi_id) REFERENCES kullanicilar(kullanici_id),
    CHECK (bitis_tarihi >= baslangic_tarihi)
);


CREATE TABLE malzemeler (
    malzeme_id SERIAL PRIMARY KEY,
    malzeme_adi VARCHAR(100) NOT NULL UNIQUE,
    kategori VARCHAR(50) NOT NULL,
    birim VARCHAR(20) NOT NULL
);

CREATE TABLE stoklar (
    stok_id SERIAL PRIMARY KEY,
    santiye_id INTEGER NOT NULL,
    malzeme_id INTEGER NOT NULL,
    miktar INTEGER NOT NULL DEFAULT 0,
    minimum_miktar INTEGER NOT NULL DEFAULT 0,

    FOREIGN KEY (santiye_id) REFERENCES santiyeler(santiye_id),
    FOREIGN KEY (malzeme_id) REFERENCES malzemeler(malzeme_id),

    UNIQUE (santiye_id, malzeme_id),

    CHECK (miktar >= 0),
    CHECK (minimum_miktar >= 0)
);


CREATE TABLE malzeme_talepleri (
    talep_id SERIAL PRIMARY KEY,
    santiye_id INTEGER NOT NULL,
    malzeme_id INTEGER NOT NULL,
    talep_eden_id INTEGER NOT NULL,
    miktar INTEGER NOT NULL,
    tarih DATE NOT NULL DEFAULT CURRENT_DATE,
    durum VARCHAR(20) NOT NULL DEFAULT 'Bekliyor',

    FOREIGN KEY (santiye_id) REFERENCES santiyeler(santiye_id),
    FOREIGN KEY (malzeme_id) REFERENCES malzemeler(malzeme_id),
    FOREIGN KEY (talep_eden_id) REFERENCES kullanicilar(kullanici_id),

    CHECK (miktar > 0),
    CHECK (durum IN ('Bekliyor', 'Onaylandı', 'Reddedildi'))
);

CREATE TABLE stok_hareketleri (
    hareket_id SERIAL PRIMARY KEY,
    stok_id INTEGER NOT NULL,
    talep_id INTEGER UNIQUE,
    hareket_tipi VARCHAR(10) NOT NULL,
    miktar INTEGER NOT NULL,
    tarih DATE NOT NULL DEFAULT CURRENT_DATE,

    FOREIGN KEY (stok_id) REFERENCES stoklar(stok_id),
    FOREIGN KEY (talep_id) REFERENCES malzeme_talepleri(talep_id),

    CHECK (miktar > 0),
    CHECK ((hareket_tipi = 'Giriş' AND talep_id IS NOT NULL) OR (hareket_tipi = 'Çıkış' AND talep_id IS NULL))
);

--------------------------------------------------

SELECT * FROM kullanicilar;
SELECT * FROM malzeme_talepleri;
SELECT * FROM malzemeler;
SELECT * FROM santiyeler;
SELECT * FROM stok_hareketleri;
SELECT * FROM stoklar;

--------------------------------------------------

TRUNCATE TABLE
	kullanicilar,
    stok_hareketleri,
    malzeme_talepleri,
    stoklar,
    santiyeler,
    malzemeler
RESTART IDENTITY;

--------------------------------------------------

ALTER TABLE kullanicilar
DROP CONSTRAINT kullanicilar_rol_check;

ALTER TABLE kullanicilar
ADD CONSTRAINT kullanicilar_rol_check
CHECK (rol IN ('Admin', 'Sef', 'Depo'));

--------------------------------------------------

ALTER TABLE malzeme_talepleri
DROP CONSTRAINT malzeme_talepleri_durum_check;

ALTER TABLE malzeme_talepleri
ADD CONSTRAINT malzeme_talepleri_durum_check
CHECK (durum IN (
    'Bekliyor',
    'Reddedildi',
    'Teslimat Bekliyor',
    'Teslim Edildi',
    'Teslim Edilemedi'
));

--------------------------------------------------

-- Rol düzenleme

UPDATE kullanicilar
SET rol = 'Admin'
WHERE e_posta = 'admin@gmail.com';



