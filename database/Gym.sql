--
-- PostgreSQL database dump
--

-- Dumped from database version 17.4
-- Dumped by pg_dump version 17.4

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: next_madd(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.next_madd() RETURNS character
    LANGUAGE plpgsql
    AS $$
BEGIN
  RETURN 'DD' || LPAD(NEXTVAL('seq_diemdanh')::TEXT, 5, '0');
END; $$;


ALTER FUNCTION public.next_madd() OWNER TO postgres;

--
-- Name: next_madk(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.next_madk() RETURNS character
    LANGUAGE plpgsql
    AS $$
BEGIN
  RETURN 'DK' || LPAD(NEXTVAL('seq_dangkigoi')::TEXT, 5, '0');
END; $$;


ALTER FUNCTION public.next_madk() OWNER TO postgres;

--
-- Name: next_magoi(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.next_magoi() RETURNS character
    LANGUAGE plpgsql
    AS $$
BEGIN
  RETURN 'GT' || LPAD(NEXTVAL('seq_goitap')::TEXT, 5, '0');
END; $$;


ALTER FUNCTION public.next_magoi() OWNER TO postgres;

--
-- Name: next_mahd(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.next_mahd() RETURNS character
    LANGUAGE plpgsql
    AS $$
BEGIN
  RETURN 'HD' || LPAD(NEXTVAL('seq_hoadon')::TEXT, 5, '0');
END; $$;


ALTER FUNCTION public.next_mahd() OWNER TO postgres;

--
-- Name: next_mahv(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.next_mahv() RETURNS character
    LANGUAGE plpgsql
    AS $$
BEGIN
  RETURN 'HV' || LPAD(NEXTVAL('seq_hocvien')::TEXT, 5, '0');
END; $$;


ALTER FUNCTION public.next_mahv() OWNER TO postgres;

--
-- Name: next_malt(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.next_malt() RETURNS character
    LANGUAGE plpgsql
    AS $$
BEGIN
  RETURN 'LT' || LPAD(NEXTVAL('seq_lichtap')::TEXT, 5, '0');
END; $$;


ALTER FUNCTION public.next_malt() OWNER TO postgres;

--
-- Name: next_malv(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.next_malv() RETURNS character
    LANGUAGE plpgsql
    AS $$
BEGIN
  RETURN 'LV' || LPAD(NEXTVAL('seq_lichlamviec')::TEXT, 5, '0');
END; $$;


ALTER FUNCTION public.next_malv() OWNER TO postgres;

--
-- Name: next_manv(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.next_manv() RETURNS character
    LANGUAGE plpgsql
    AS $$
BEGIN
  RETURN 'NV' || LPAD(NEXTVAL('seq_nhanvien')::TEXT, 5, '0');
END; $$;


ALTER FUNCTION public.next_manv() OWNER TO postgres;

--
-- Name: next_masp(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.next_masp() RETURNS character
    LANGUAGE plpgsql
    AS $$
BEGIN
  RETURN 'SP' || LPAD(NEXTVAL('seq_sanpham')::TEXT, 5, '0');
END; $$;


ALTER FUNCTION public.next_masp() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: chitiethoadon; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.chitiethoadon (
    mahd character(10) NOT NULL,
    masp character(10) NOT NULL,
    soluong integer DEFAULT 1,
    dongia numeric(12,2) NOT NULL
);


ALTER TABLE public.chitiethoadon OWNER TO postgres;

--
-- Name: dangkigoi; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.dangkigoi (
    madk character(10) DEFAULT public.next_madk() NOT NULL,
    mahv character(10),
    magoi character(10),
    ngaybatdau date NOT NULL,
    ngayketthuc date,
    tinhtrang character varying(50) DEFAULT 'Còn hạn'::character varying,
    loaigd character varying(50) DEFAULT 'Đăng ký'::character varying,
    ghichu character varying(255)
);


ALTER TABLE public.dangkigoi OWNER TO postgres;

--
-- Name: diemdanh; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.diemdanh (
    madd character(10) DEFAULT public.next_madd() NOT NULL,
    mahv character(10),
    thoigianvao timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    thoigianra timestamp without time zone,
    trangthai character varying(20) DEFAULT 'Hợp lệ'::character varying
);


ALTER TABLE public.diemdanh OWNER TO postgres;

--
-- Name: goitap; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.goitap (
    magoi character(10) DEFAULT public.next_magoi() NOT NULL,
    tengoi character varying(100) NOT NULL,
    thoihan integer NOT NULL,
    gia numeric(12,2) NOT NULL,
    mota character varying(255),
    uudai character varying(255)
);


ALTER TABLE public.goitap OWNER TO postgres;

--
-- Name: hoadon; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.hoadon (
    mahd character(10) DEFAULT public.next_mahd() NOT NULL,
    mahv character(10),
    ngaylap timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    tongtien numeric(12,2) DEFAULT 0,
    loaihd character varying(50),
    ghichu character varying(255)
);


ALTER TABLE public.hoadon OWNER TO postgres;

--
-- Name: hocvien; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.hocvien (
    mahv character(10) DEFAULT public.next_mahv() NOT NULL,
    hoten character varying(100) NOT NULL,
    ngaysinh date,
    gioitinh boolean,
    sdt character varying(15),
    email character varying(100),
    diachi character varying(255),
    ngaydangky date DEFAULT CURRENT_DATE,
    trangthai character varying(20) DEFAULT 'Hoạt động'::character varying
);


ALTER TABLE public.hocvien OWNER TO postgres;

--
-- Name: lichlamviec; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lichlamviec (
    malich character(10) DEFAULT public.next_malv() NOT NULL,
    manv character(10),
    ngaylam date NOT NULL,
    giobatdau time without time zone,
    gioketthuc time without time zone,
    ghichu character varying(100)
);


ALTER TABLE public.lichlamviec OWNER TO postgres;

--
-- Name: lichtap; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lichtap (
    malichtap character(10) DEFAULT public.next_malt() NOT NULL,
    mahv character(10),
    manv character(10),
    ngaytap date NOT NULL,
    giobatdau time without time zone,
    gioketthuc time without time zone,
    noidungtap character varying(255)
);


ALTER TABLE public.lichtap OWNER TO postgres;

--
-- Name: nhanvien; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.nhanvien (
    manv character(10) DEFAULT public.next_manv() NOT NULL,
    hoten character varying(100) NOT NULL,
    chucvu character varying(50),
    ngaysinh date,
    sdt character varying(15),
    email character varying(100),
    luong numeric(12,2),
    trangthai character varying(20) DEFAULT 'Làm việc'::character varying
);


ALTER TABLE public.nhanvien OWNER TO postgres;

--
-- Name: sanpham; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sanpham (
    masp character(10) DEFAULT public.next_masp() NOT NULL,
    tensp character varying(100) NOT NULL,
    dongia numeric(12,2) NOT NULL,
    soluongton integer DEFAULT 0,
    mota character varying(255)
);


ALTER TABLE public.sanpham OWNER TO postgres;

--
-- Name: seq_dangkigoi; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.seq_dangkigoi
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.seq_dangkigoi OWNER TO postgres;

--
-- Name: seq_diemdanh; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.seq_diemdanh
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.seq_diemdanh OWNER TO postgres;

--
-- Name: seq_goitap; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.seq_goitap
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.seq_goitap OWNER TO postgres;

--
-- Name: seq_hoadon; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.seq_hoadon
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.seq_hoadon OWNER TO postgres;

--
-- Name: seq_hocvien; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.seq_hocvien
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.seq_hocvien OWNER TO postgres;

--
-- Name: seq_lichlamviec; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.seq_lichlamviec
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.seq_lichlamviec OWNER TO postgres;

--
-- Name: seq_lichtap; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.seq_lichtap
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.seq_lichtap OWNER TO postgres;

--
-- Name: seq_nhanvien; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.seq_nhanvien
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.seq_nhanvien OWNER TO postgres;

--
-- Name: seq_sanpham; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.seq_sanpham
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.seq_sanpham OWNER TO postgres;

--
-- Name: taikhoan; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.taikhoan (
    tendn character varying(50) NOT NULL,
    matkhau character varying(255) NOT NULL,
    loaitk character varying(20),
    malienket character(10),
    trangthai character varying(20) DEFAULT 'Hoạt động'::character varying,
    CONSTRAINT taikhoan_loaitk_check CHECK (((loaitk)::text = ANY ((ARRAY['Admin'::character varying, 'Staff'::character varying, 'PT'::character varying, 'Member'::character varying])::text[])))
);


ALTER TABLE public.taikhoan OWNER TO postgres;

--
-- Name: v_doanhthuthang; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.v_doanhthuthang AS
 SELECT date_trunc('month'::text, ngaylap) AS thang,
    sum(tongtien) AS tongdoanhthu
   FROM public.hoadon
  GROUP BY (date_trunc('month'::text, ngaylap))
  ORDER BY (date_trunc('month'::text, ngaylap));


ALTER VIEW public.v_doanhthuthang OWNER TO postgres;

--
-- Name: v_goitaphoatdong; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.v_goitaphoatdong AS
 SELECT dangkigoi.mahv,
    hocvien.hoten,
    goitap.tengoi,
    dangkigoi.ngaybatdau,
    dangkigoi.ngayketthuc,
    dangkigoi.tinhtrang
   FROM ((public.dangkigoi
     JOIN public.hocvien USING (mahv))
     JOIN public.goitap USING (magoi))
  WHERE ((dangkigoi.tinhtrang)::text = 'Còn hạn'::text);


ALTER VIEW public.v_goitaphoatdong OWNER TO postgres;

--
-- Data for Name: chitiethoadon; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.chitiethoadon (mahd, masp, soluong, dongia) FROM stdin;
\.


--
-- Data for Name: dangkigoi; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.dangkigoi (madk, mahv, magoi, ngaybatdau, ngayketthuc, tinhtrang, loaigd, ghichu) FROM stdin;
DK00001   	HV00001   	GT00001   	2025-10-23	2026-01-21	Còn hạn	Đăng ký	\N
\.


--
-- Data for Name: diemdanh; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.diemdanh (madd, mahv, thoigianvao, thoigianra, trangthai) FROM stdin;
DD00001   	HV00001   	2025-10-23 12:14:09.201958	\N	Hợp lệ
\.


--
-- Data for Name: goitap; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.goitap (magoi, tengoi, thoihan, gia, mota, uudai) FROM stdin;
GT00001   	Gói 3 tháng	90	1200000.00	\N	\N
\.


--
-- Data for Name: hoadon; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.hoadon (mahd, mahv, ngaylap, tongtien, loaihd, ghichu) FROM stdin;
HD00001   	HV00001   	2025-10-23 12:14:09.201958	1200000.00	Mua gói	\N
\.


--
-- Data for Name: hocvien; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.hocvien (mahv, hoten, ngaysinh, gioitinh, sdt, email, diachi, ngaydangky, trangthai) FROM stdin;
HV00001   	Nguyễn Văn A	\N	t	0912345678	\N	\N	2025-10-23	Hoạt động
\.


--
-- Data for Name: lichlamviec; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.lichlamviec (malich, manv, ngaylam, giobatdau, gioketthuc, ghichu) FROM stdin;
LV00001   	NV00001   	2025-10-23	08:00:00	16:00:00	\N
\.


--
-- Data for Name: lichtap; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.lichtap (malichtap, mahv, manv, ngaytap, giobatdau, gioketthuc, noidungtap) FROM stdin;
LT00001   	HV00001   	NV00001   	2025-10-23	08:30:00	10:00:00	\N
\.


--
-- Data for Name: nhanvien; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.nhanvien (manv, hoten, chucvu, ngaysinh, sdt, email, luong, trangthai) FROM stdin;
NV00001   	Lê Thị B	Lễ tân	\N	0987654321	\N	\N	Làm việc
\.


--
-- Data for Name: sanpham; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sanpham (masp, tensp, dongia, soluongton, mota) FROM stdin;
SP00001   	Nước khoáng Lavie 500ml	10000.00	200	\N
\.


--
-- Data for Name: taikhoan; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.taikhoan (tendn, matkhau, loaitk, malienket, trangthai) FROM stdin;
\.


--
-- Name: seq_dangkigoi; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.seq_dangkigoi', 1, true);


--
-- Name: seq_diemdanh; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.seq_diemdanh', 1, true);


--
-- Name: seq_goitap; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.seq_goitap', 1, true);


--
-- Name: seq_hoadon; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.seq_hoadon', 1, true);


--
-- Name: seq_hocvien; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.seq_hocvien', 1, true);


--
-- Name: seq_lichlamviec; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.seq_lichlamviec', 1, true);


--
-- Name: seq_lichtap; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.seq_lichtap', 1, true);


--
-- Name: seq_nhanvien; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.seq_nhanvien', 1, true);


--
-- Name: seq_sanpham; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.seq_sanpham', 1, true);


--
-- Name: chitiethoadon chitiethoadon_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chitiethoadon
    ADD CONSTRAINT chitiethoadon_pkey PRIMARY KEY (mahd, masp);


--
-- Name: dangkigoi dangkigoi_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dangkigoi
    ADD CONSTRAINT dangkigoi_pkey PRIMARY KEY (madk);


--
-- Name: diemdanh diemdanh_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.diemdanh
    ADD CONSTRAINT diemdanh_pkey PRIMARY KEY (madd);


--
-- Name: goitap goitap_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.goitap
    ADD CONSTRAINT goitap_pkey PRIMARY KEY (magoi);


--
-- Name: hoadon hoadon_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hoadon
    ADD CONSTRAINT hoadon_pkey PRIMARY KEY (mahd);


--
-- Name: hocvien hocvien_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hocvien
    ADD CONSTRAINT hocvien_pkey PRIMARY KEY (mahv);


--
-- Name: lichlamviec lichlamviec_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lichlamviec
    ADD CONSTRAINT lichlamviec_pkey PRIMARY KEY (malich);


--
-- Name: lichtap lichtap_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lichtap
    ADD CONSTRAINT lichtap_pkey PRIMARY KEY (malichtap);


--
-- Name: nhanvien nhanvien_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.nhanvien
    ADD CONSTRAINT nhanvien_pkey PRIMARY KEY (manv);


--
-- Name: sanpham sanpham_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sanpham
    ADD CONSTRAINT sanpham_pkey PRIMARY KEY (masp);


--
-- Name: taikhoan taikhoan_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.taikhoan
    ADD CONSTRAINT taikhoan_pkey PRIMARY KEY (tendn);


--
-- Name: chitiethoadon chitiethoadon_mahd_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chitiethoadon
    ADD CONSTRAINT chitiethoadon_mahd_fkey FOREIGN KEY (mahd) REFERENCES public.hoadon(mahd) ON DELETE CASCADE;


--
-- Name: chitiethoadon chitiethoadon_masp_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chitiethoadon
    ADD CONSTRAINT chitiethoadon_masp_fkey FOREIGN KEY (masp) REFERENCES public.sanpham(masp);


--
-- Name: dangkigoi dangkigoi_magoi_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dangkigoi
    ADD CONSTRAINT dangkigoi_magoi_fkey FOREIGN KEY (magoi) REFERENCES public.goitap(magoi) ON DELETE CASCADE;


--
-- Name: dangkigoi dangkigoi_mahv_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dangkigoi
    ADD CONSTRAINT dangkigoi_mahv_fkey FOREIGN KEY (mahv) REFERENCES public.hocvien(mahv) ON DELETE CASCADE;


--
-- Name: diemdanh diemdanh_mahv_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.diemdanh
    ADD CONSTRAINT diemdanh_mahv_fkey FOREIGN KEY (mahv) REFERENCES public.hocvien(mahv) ON DELETE CASCADE;


--
-- Name: hoadon hoadon_mahv_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hoadon
    ADD CONSTRAINT hoadon_mahv_fkey FOREIGN KEY (mahv) REFERENCES public.hocvien(mahv);


--
-- Name: lichlamviec lichlamviec_manv_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lichlamviec
    ADD CONSTRAINT lichlamviec_manv_fkey FOREIGN KEY (manv) REFERENCES public.nhanvien(manv) ON DELETE CASCADE;


--
-- Name: lichtap lichtap_mahv_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lichtap
    ADD CONSTRAINT lichtap_mahv_fkey FOREIGN KEY (mahv) REFERENCES public.hocvien(mahv) ON DELETE CASCADE;


--
-- Name: lichtap lichtap_manv_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lichtap
    ADD CONSTRAINT lichtap_manv_fkey FOREIGN KEY (manv) REFERENCES public.nhanvien(manv);


--
-- PostgreSQL database dump complete
--

