--
-- PostgreSQL database dump
--

\restrict FT6cG1qdtGQEgGabHVdyJalv38Kmz1HxVwCKaR5i8dtwYqkvRy5vsRwntR6qLiT

-- Dumped from database version 15.17
-- Dumped by pg_dump version 15.17

-- Started on 2026-12-20 15:12:13

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 215 (class 1259 OID 24804)
-- Name: kullanicilar; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.kullanicilar (
    kullanici_id integer NOT NULL,
    ad_soyad character varying(100) NOT NULL,
    e_posta character varying(150) NOT NULL,
    sifre character varying(255) NOT NULL,
    rol character varying(20) DEFAULT 'Sef'::character varying NOT NULL,
    CONSTRAINT kullanicilar_rol_check CHECK (((rol)::text = ANY ((ARRAY['Admin'::character varying, 'Sef'::character varying, 'Depo'::character varying])::text[])))
);


ALTER TABLE public.kullanicilar OWNER TO postgres;

--
-- TOC entry 214 (class 1259 OID 24803)
-- Name: kullanicilar_kullanici_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.kullanicilar_kullanici_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.kullanicilar_kullanici_id_seq OWNER TO postgres;

--
-- TOC entry 3407 (class 0 OID 0)
-- Dependencies: 214
-- Name: kullanicilar_kullanici_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.kullanicilar_kullanici_id_seq OWNED BY public.kullanicilar.kullanici_id;


--
-- TOC entry 223 (class 1259 OID 24864)
-- Name: malzeme_talepleri; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.malzeme_talepleri (
    talep_id integer NOT NULL,
    santiye_id integer NOT NULL,
    malzeme_id integer NOT NULL,
    talep_eden_id integer NOT NULL,
    miktar integer NOT NULL,
    tarih date DEFAULT CURRENT_DATE NOT NULL,
    durum character varying(20) DEFAULT 'Bekliyor'::character varying NOT NULL,
    CONSTRAINT malzeme_talepleri_durum_check CHECK (((durum)::text = ANY ((ARRAY['Bekliyor'::character varying, 'Reddedildi'::character varying, 'Teslimat Bekliyor'::character varying, 'Teslim Edildi'::character varying, 'Teslim Edilemedi'::character varying])::text[]))),
    CONSTRAINT malzeme_talepleri_miktar_check CHECK ((miktar > 0))
);


ALTER TABLE public.malzeme_talepleri OWNER TO postgres;

--
-- TOC entry 222 (class 1259 OID 24863)
-- Name: malzeme_talepleri_talep_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.malzeme_talepleri_talep_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.malzeme_talepleri_talep_id_seq OWNER TO postgres;

--
-- TOC entry 3408 (class 0 OID 0)
-- Dependencies: 222
-- Name: malzeme_talepleri_talep_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.malzeme_talepleri_talep_id_seq OWNED BY public.malzeme_talepleri.talep_id;


--
-- TOC entry 219 (class 1259 OID 24832)
-- Name: malzemeler; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.malzemeler (
    malzeme_id integer NOT NULL,
    malzeme_adi character varying(100) NOT NULL,
    kategori character varying(50) NOT NULL,
    birim character varying(20) NOT NULL
);


ALTER TABLE public.malzemeler OWNER TO postgres;

--
-- TOC entry 218 (class 1259 OID 24831)
-- Name: malzemeler_malzeme_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.malzemeler_malzeme_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.malzemeler_malzeme_id_seq OWNER TO postgres;

--
-- TOC entry 3409 (class 0 OID 0)
-- Dependencies: 218
-- Name: malzemeler_malzeme_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.malzemeler_malzeme_id_seq OWNED BY public.malzemeler.malzeme_id;


--
-- TOC entry 217 (class 1259 OID 24817)
-- Name: santiyeler; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.santiyeler (
    santiye_id integer NOT NULL,
    santiye_sefi_id integer,
    santiye_adi character varying(150) NOT NULL,
    adres character varying(250) NOT NULL,
    baslangic_tarihi date NOT NULL,
    bitis_tarihi date NOT NULL,
    CONSTRAINT santiyeler_check CHECK ((bitis_tarihi >= baslangic_tarihi))
);


ALTER TABLE public.santiyeler OWNER TO postgres;

--
-- TOC entry 216 (class 1259 OID 24816)
-- Name: santiyeler_santiye_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.santiyeler_santiye_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.santiyeler_santiye_id_seq OWNER TO postgres;

--
-- TOC entry 3410 (class 0 OID 0)
-- Dependencies: 216
-- Name: santiyeler_santiye_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.santiyeler_santiye_id_seq OWNED BY public.santiyeler.santiye_id;


--
-- TOC entry 225 (class 1259 OID 24890)
-- Name: stok_hareketleri; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.stok_hareketleri (
    hareket_id integer NOT NULL,
    stok_id integer NOT NULL,
    talep_id integer,
    hareket_tipi character varying(10) NOT NULL,
    miktar integer NOT NULL,
    tarih date DEFAULT CURRENT_DATE NOT NULL,
    CONSTRAINT stok_hareketleri_check CHECK (((((hareket_tipi)::text = 'Giriş'::text) AND (talep_id IS NOT NULL)) OR (((hareket_tipi)::text = 'Çıkış'::text) AND (talep_id IS NULL)))),
    CONSTRAINT stok_hareketleri_miktar_check CHECK ((miktar > 0))
);


ALTER TABLE public.stok_hareketleri OWNER TO postgres;

--
-- TOC entry 224 (class 1259 OID 24889)
-- Name: stok_hareketleri_hareket_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.stok_hareketleri_hareket_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.stok_hareketleri_hareket_id_seq OWNER TO postgres;

--
-- TOC entry 3411 (class 0 OID 0)
-- Dependencies: 224
-- Name: stok_hareketleri_hareket_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.stok_hareketleri_hareket_id_seq OWNED BY public.stok_hareketleri.hareket_id;


--
-- TOC entry 221 (class 1259 OID 24841)
-- Name: stoklar; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.stoklar (
    stok_id integer NOT NULL,
    santiye_id integer NOT NULL,
    malzeme_id integer NOT NULL,
    miktar integer DEFAULT 0 NOT NULL,
    minimum_miktar integer DEFAULT 0 NOT NULL,
    CONSTRAINT stoklar_miktar_check CHECK ((miktar >= 0)),
    CONSTRAINT stoklar_minimum_miktar_check CHECK ((minimum_miktar >= 0))
);


ALTER TABLE public.stoklar OWNER TO postgres;

--
-- TOC entry 220 (class 1259 OID 24840)
-- Name: stoklar_stok_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.stoklar_stok_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.stoklar_stok_id_seq OWNER TO postgres;

--
-- TOC entry 3412 (class 0 OID 0)
-- Dependencies: 220
-- Name: stoklar_stok_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.stoklar_stok_id_seq OWNED BY public.stoklar.stok_id;


--
-- TOC entry 3198 (class 2604 OID 24807)
-- Name: kullanicilar kullanici_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.kullanicilar ALTER COLUMN kullanici_id SET DEFAULT nextval('public.kullanicilar_kullanici_id_seq'::regclass);


--
-- TOC entry 3205 (class 2604 OID 24867)
-- Name: malzeme_talepleri talep_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.malzeme_talepleri ALTER COLUMN talep_id SET DEFAULT nextval('public.malzeme_talepleri_talep_id_seq'::regclass);


--
-- TOC entry 3201 (class 2604 OID 24835)
-- Name: malzemeler malzeme_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.malzemeler ALTER COLUMN malzeme_id SET DEFAULT nextval('public.malzemeler_malzeme_id_seq'::regclass);


--
-- TOC entry 3200 (class 2604 OID 24820)
-- Name: santiyeler santiye_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.santiyeler ALTER COLUMN santiye_id SET DEFAULT nextval('public.santiyeler_santiye_id_seq'::regclass);


--
-- TOC entry 3208 (class 2604 OID 24893)
-- Name: stok_hareketleri hareket_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stok_hareketleri ALTER COLUMN hareket_id SET DEFAULT nextval('public.stok_hareketleri_hareket_id_seq'::regclass);


--
-- TOC entry 3202 (class 2604 OID 24844)
-- Name: stoklar stok_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stoklar ALTER COLUMN stok_id SET DEFAULT nextval('public.stoklar_stok_id_seq'::regclass);


--
-- TOC entry 3391 (class 0 OID 24804)
-- Dependencies: 215
-- Data for Name: kullanicilar; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.kullanicilar (kullanici_id, ad_soyad, e_posta, sifre, rol) FROM stdin;
\.


--
-- TOC entry 3399 (class 0 OID 24864)
-- Dependencies: 223
-- Data for Name: malzeme_talepleri; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.malzeme_talepleri (talep_id, santiye_id, malzeme_id, talep_eden_id, miktar, tarih, durum) FROM stdin;
\.


--
-- TOC entry 3395 (class 0 OID 24832)
-- Dependencies: 219
-- Data for Name: malzemeler; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.malzemeler (malzeme_id, malzeme_adi, kategori, birim) FROM stdin;
\.


--
-- TOC entry 3393 (class 0 OID 24817)
-- Dependencies: 217
-- Data for Name: santiyeler; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.santiyeler (santiye_id, santiye_sefi_id, santiye_adi, adres, baslangic_tarihi, bitis_tarihi) FROM stdin;
\.


--
-- TOC entry 3401 (class 0 OID 24890)
-- Dependencies: 225
-- Data for Name: stok_hareketleri; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.stok_hareketleri (hareket_id, stok_id, talep_id, hareket_tipi, miktar, tarih) FROM stdin;
\.


--
-- TOC entry 3397 (class 0 OID 24841)
-- Dependencies: 221
-- Data for Name: stoklar; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.stoklar (stok_id, santiye_id, malzeme_id, miktar, minimum_miktar) FROM stdin;
\.


--
-- TOC entry 3413 (class 0 OID 0)
-- Dependencies: 214
-- Name: kullanicilar_kullanici_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.kullanicilar_kullanici_id_seq', 1, false);


--
-- TOC entry 3414 (class 0 OID 0)
-- Dependencies: 222
-- Name: malzeme_talepleri_talep_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.malzeme_talepleri_talep_id_seq', 1, false);


--
-- TOC entry 3415 (class 0 OID 0)
-- Dependencies: 218
-- Name: malzemeler_malzeme_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.malzemeler_malzeme_id_seq', 1, false);


--
-- TOC entry 3416 (class 0 OID 0)
-- Dependencies: 216
-- Name: santiyeler_santiye_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.santiyeler_santiye_id_seq', 1, false);


--
-- TOC entry 3417 (class 0 OID 0)
-- Dependencies: 224
-- Name: stok_hareketleri_hareket_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.stok_hareketleri_hareket_id_seq', 1, false);


--
-- TOC entry 3418 (class 0 OID 0)
-- Dependencies: 220
-- Name: stoklar_stok_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.stoklar_stok_id_seq', 1, false);


--
-- TOC entry 3219 (class 2606 OID 24815)
-- Name: kullanicilar kullanicilar_e_posta_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.kullanicilar
    ADD CONSTRAINT kullanicilar_e_posta_key UNIQUE (e_posta);


--
-- TOC entry 3221 (class 2606 OID 24813)
-- Name: kullanicilar kullanicilar_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.kullanicilar
    ADD CONSTRAINT kullanicilar_pkey PRIMARY KEY (kullanici_id);


--
-- TOC entry 3235 (class 2606 OID 24873)
-- Name: malzeme_talepleri malzeme_talepleri_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.malzeme_talepleri
    ADD CONSTRAINT malzeme_talepleri_pkey PRIMARY KEY (talep_id);


--
-- TOC entry 3227 (class 2606 OID 24839)
-- Name: malzemeler malzemeler_malzeme_adi_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.malzemeler
    ADD CONSTRAINT malzemeler_malzeme_adi_key UNIQUE (malzeme_adi);


--
-- TOC entry 3229 (class 2606 OID 24837)
-- Name: malzemeler malzemeler_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.malzemeler
    ADD CONSTRAINT malzemeler_pkey PRIMARY KEY (malzeme_id);


--
-- TOC entry 3223 (class 2606 OID 24823)
-- Name: santiyeler santiyeler_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.santiyeler
    ADD CONSTRAINT santiyeler_pkey PRIMARY KEY (santiye_id);


--
-- TOC entry 3225 (class 2606 OID 24825)
-- Name: santiyeler santiyeler_santiye_sefi_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.santiyeler
    ADD CONSTRAINT santiyeler_santiye_sefi_id_key UNIQUE (santiye_sefi_id);


--
-- TOC entry 3237 (class 2606 OID 24898)
-- Name: stok_hareketleri stok_hareketleri_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stok_hareketleri
    ADD CONSTRAINT stok_hareketleri_pkey PRIMARY KEY (hareket_id);


--
-- TOC entry 3239 (class 2606 OID 24900)
-- Name: stok_hareketleri stok_hareketleri_talep_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stok_hareketleri
    ADD CONSTRAINT stok_hareketleri_talep_id_key UNIQUE (talep_id);


--
-- TOC entry 3231 (class 2606 OID 24850)
-- Name: stoklar stoklar_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stoklar
    ADD CONSTRAINT stoklar_pkey PRIMARY KEY (stok_id);


--
-- TOC entry 3233 (class 2606 OID 24852)
-- Name: stoklar stoklar_santiye_id_malzeme_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stoklar
    ADD CONSTRAINT stoklar_santiye_id_malzeme_id_key UNIQUE (santiye_id, malzeme_id);


--
-- TOC entry 3243 (class 2606 OID 24879)
-- Name: malzeme_talepleri malzeme_talepleri_malzeme_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.malzeme_talepleri
    ADD CONSTRAINT malzeme_talepleri_malzeme_id_fkey FOREIGN KEY (malzeme_id) REFERENCES public.malzemeler(malzeme_id);


--
-- TOC entry 3244 (class 2606 OID 24874)
-- Name: malzeme_talepleri malzeme_talepleri_santiye_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.malzeme_talepleri
    ADD CONSTRAINT malzeme_talepleri_santiye_id_fkey FOREIGN KEY (santiye_id) REFERENCES public.santiyeler(santiye_id);


--
-- TOC entry 3245 (class 2606 OID 24884)
-- Name: malzeme_talepleri malzeme_talepleri_talep_eden_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.malzeme_talepleri
    ADD CONSTRAINT malzeme_talepleri_talep_eden_id_fkey FOREIGN KEY (talep_eden_id) REFERENCES public.kullanicilar(kullanici_id);


--
-- TOC entry 3240 (class 2606 OID 24826)
-- Name: santiyeler santiyeler_santiye_sefi_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.santiyeler
    ADD CONSTRAINT santiyeler_santiye_sefi_id_fkey FOREIGN KEY (santiye_sefi_id) REFERENCES public.kullanicilar(kullanici_id);


--
-- TOC entry 3246 (class 2606 OID 24901)
-- Name: stok_hareketleri stok_hareketleri_stok_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stok_hareketleri
    ADD CONSTRAINT stok_hareketleri_stok_id_fkey FOREIGN KEY (stok_id) REFERENCES public.stoklar(stok_id);


--
-- TOC entry 3247 (class 2606 OID 24906)
-- Name: stok_hareketleri stok_hareketleri_talep_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stok_hareketleri
    ADD CONSTRAINT stok_hareketleri_talep_id_fkey FOREIGN KEY (talep_id) REFERENCES public.malzeme_talepleri(talep_id);


--
-- TOC entry 3241 (class 2606 OID 24858)
-- Name: stoklar stoklar_malzeme_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stoklar
    ADD CONSTRAINT stoklar_malzeme_id_fkey FOREIGN KEY (malzeme_id) REFERENCES public.malzemeler(malzeme_id);


--
-- TOC entry 3242 (class 2606 OID 24853)
-- Name: stoklar stoklar_santiye_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stoklar
    ADD CONSTRAINT stoklar_santiye_id_fkey FOREIGN KEY (santiye_id) REFERENCES public.santiyeler(santiye_id);


-- Completed on 2026-12-20 15:12:13

--
-- PostgreSQL database dump complete
--

\unrestrict FT6cG1qdtGQEgGabHVdyJalv38Kmz1HxVwCKaR5i8dtwYqkvRy5vsRwntR6qLiT

