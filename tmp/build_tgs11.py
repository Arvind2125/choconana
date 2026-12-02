from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm, inch
from reportlab.platypus import (BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer,
                                Table, TableStyle, PageBreak, Flowable, KeepTogether)
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from pathlib import Path

OUT = Path(r'C:\Users\Public\choconana\output\pdf\TGS-11_Choconana_Minggu12.pdf')
OUT.parent.mkdir(parents=True, exist_ok=True)

INK = colors.HexColor('#1F2933')
TEAL = colors.HexColor('#0E7C7B')
GREEN = colors.HexColor('#13603A')
PALE = colors.HexColor('#EDF4EE')
PALEBLUE = colors.HexColor('#EDF4EE')
AMBER = colors.HexColor('#FBF7E8')
RED = colors.HexColor('#5E7A1E')
MID = colors.HexColor('#6B7280')
LINE = colors.HexColor('#DCE5DE')
WHITE = colors.white

pdfmetrics.registerFont(TTFont('Calibri', r'C:\Windows\Fonts\calibri.ttf'))
pdfmetrics.registerFont(TTFont('Calibri-Bold', r'C:\Windows\Fonts\calibrib.ttf'))
pdfmetrics.registerFont(TTFont('Calibri-Italic', r'C:\Windows\Fonts\calibrii.ttf'))
pdfmetrics.registerFont(TTFont('Calibri-BoldItalic', r'C:\Windows\Fonts\calibriz.ttf'))
pdfmetrics.registerFontFamily('Calibri', normal='Calibri', bold='Calibri-Bold', italic='Calibri-Italic', boldItalic='Calibri-BoldItalic')

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name='CoverTitle', parent=styles['Title'], fontName='Calibri-Bold',
    fontSize=16, leading=20, textColor=GREEN, spaceAfter=6))
styles.add(ParagraphStyle(name='Eyebrow', parent=styles['BodyText'], fontName='Calibri-Bold',
    fontSize=9, leading=11, textColor=TEAL, spaceAfter=3, tracking=0.6))
styles.add(ParagraphStyle(name='SubTitle', parent=styles['Normal'], fontName='Calibri',
    fontSize=11.5, leading=14, textColor=INK, spaceAfter=8))
styles.add(ParagraphStyle(name='H1x', parent=styles['Heading1'], fontName='Calibri-Bold',
    fontSize=13, leading=16, textColor=GREEN, spaceBefore=0, spaceAfter=8))
styles.add(ParagraphStyle(name='H2x', parent=styles['Heading2'], fontName='Calibri-Bold',
    fontSize=11.5, leading=14, textColor=TEAL, spaceBefore=5, spaceAfter=5))
styles.add(ParagraphStyle(name='Bodyx', parent=styles['BodyText'], fontName='Calibri',
    fontSize=9.5, leading=12.3, textColor=INK, spaceAfter=5))
styles.add(ParagraphStyle(name='Smallx', parent=styles['BodyText'], fontName='Calibri',
    fontSize=8.2, leading=10.2, textColor=INK, spaceAfter=1))
styles.add(ParagraphStyle(name='Tinyx', parent=styles['BodyText'], fontName='Calibri',
    fontSize=7.4, leading=9, textColor=INK, spaceAfter=0))
styles.add(ParagraphStyle(name='CellHead', parent=styles['BodyText'], fontName='Calibri-Bold',
    fontSize=8.3, leading=10, textColor=WHITE, spaceAfter=0))
styles.add(ParagraphStyle(name='LabelCell', parent=styles['BodyText'], fontName='Calibri-Bold',
    fontSize=8.2, leading=10.2, textColor=GREEN, spaceAfter=0))
styles.add(ParagraphStyle(name='CardTitle', parent=styles['BodyText'], fontName='Calibri-Bold',
    fontSize=10, leading=12, textColor=TEAL, spaceAfter=3))
styles.add(ParagraphStyle(name='Callout', parent=styles['BodyText'], fontName='Calibri',
    fontSize=9.2, leading=12, textColor=INK, spaceAfter=0))

def P(txt, style='Bodyx'):
    return Paragraph(txt, styles[style])

def note(text, bg=PALE, stripe=TEAL):
    t = Table([[P(text, 'Callout')]], colWidths=[6.5*inch])
    t.setStyle(TableStyle([
        ('BACKGROUND',(0,0),(-1,-1),bg),('BOX',(0,0),(-1,-1),0.5,LINE),
        ('LEFTPADDING',(0,0),(-1,-1),7),('RIGHTPADDING',(0,0),(-1,-1),7),
        ('TOPPADDING',(0,0),(-1,-1),6),('BOTTOMPADDING',(0,0),(-1,-1),6),
        ('VALIGN',(0,0),(-1,-1),'MIDDLE')]))
    return t

def make_table(rows, widths, header=True, font='Smallx', padd=4):
    data=[]
    for ri,row in enumerate(rows):
        data.append([P(str(v), 'CellHead' if header and ri==0 else ('LabelCell' if ci==0 else font)) for ci,v in enumerate(row)])
    scale=(6.5*inch)/sum(widths)
    widths=[w*scale for w in widths]
    t=Table(data, colWidths=widths, repeatRows=1 if header else 0, hAlign='LEFT')
    cmds=[('GRID',(0,0),(-1,-1),0.4,LINE),('VALIGN',(0,0),(-1,-1),'TOP'),
          ('LEFTPADDING',(0,0),(-1,-1),padd),('RIGHTPADDING',(0,0),(-1,-1),padd),
          ('TOPPADDING',(0,0),(-1,-1),padd),('BOTTOMPADDING',(0,0),(-1,-1),padd)]
    if header: cmds += [('BACKGROUND',(0,0),(-1,0),GREEN),('ROWBACKGROUNDS',(0,1),(-1,-1),[WHITE,PALE])]
    else: cmds += [('ROWBACKGROUNDS',(0,0),(-1,-1),[WHITE,PALEBLUE])]
    t.setStyle(TableStyle(cmds)); return t

class ArchDiagram(Flowable):
    def __init__(self, width=6.5*inch, height=47*mm):
        super().__init__(); self.width=width; self.height=height
    def draw(self):
        c=self.canv; w=self.width; h=self.height
        labels=[('FRONT END','React + Vite\nTailwind, catalog, cart'),
                ('BACK END','Node.js + Express\nREST API + SSE; no orders'),
                ('DATABASE','server/data/menus.json\nMenu records only'),
                ('CLOUD','Not deployed\nlocalhost:5000; host TBD')]
        gap=6*mm; cw=(w-3*gap)/4; y=7*mm; bh=32*mm
        for i,(title,body) in enumerate(labels):
            x=i*(cw+gap)
            c.setFillColor(AMBER if i==3 else (PALE if i%2==0 else WHITE)); c.setStrokeColor(MID if i==3 else GREEN); c.setLineWidth(0.6)
            if i==3: c.setDash(2,2)
            c.rect(x,y,cw,bh,fill=1,stroke=1)
            c.setDash()
            c.setFillColor(TEAL); c.setFont('Calibri-Bold',7.4); c.drawString(x+5,y+bh-10*mm,title)
            c.setFillColor(INK); c.setFont('Calibri',6.8)
            for j,line in enumerate(body.split('\n')): c.drawString(x+5,y+bh-17*mm-j*4*mm,line)
            if i<2:
                ax=x+cw+1.2*mm; ay=y+bh/2
                c.setStrokeColor(TEAL); c.setFillColor(TEAL); c.setLineWidth(1.1)
                c.line(ax,ay,ax+gap-2.4*mm,ay); c.line(ax+gap-2.4*mm,ay,ax+gap-4.3*mm,ay+1.5*mm); c.line(ax+gap-2.4*mm,ay,ax+gap-4.3*mm,ay-1.5*mm)
        c.setFont('Calibri-Italic',6.5); c.setFillColor(MID)
        c.drawString(0,1.5*mm,'Cloud hosting belum dipilih. Server saat ini berjalan lokal; file JSON menyimpan katalog, bukan data pesanan.')

class FlowDiagram(Flowable):
    def __init__(self, width=6.5*inch, height=145*mm):
        super().__init__(); self.width=width; self.height=height
    def draw(self):
        c=self.canv; w=self.width
        steps=[
            ('1  Browser memuat katalog','GET /api/menu; Express membaca menus.json lalu mengirim daftar menu.'),
            ('2  Pelanggan memilih dan menyimpan keranjang','Pilihan disimpan pada localStorage browser; bukan pada server.'),
            ('3  Checkout di browser','Nama, alamat/catatan, dan QRIS / Transfer / COD; tidak ada field nomor telepon.'),
            ('4  Browser membuka WhatsApp','Pesan pra-isi berisi item, jumlah, total, nama, alamat/catatan, dan metode bayar.'),
            ('5  Pelanggan menekan Kirim','WhatsApp menerima pesan; admin menerima chat dan memprosesnya secara manual.'),
            ('6  Tidak ada catatan order di aplikasi','Express/menus.json tidak menerima transaksi; web tidak menampilkan konfirmasi order.')]
        bh=16*mm; gap=5*mm; x=13*mm; bw=w-26*mm; top=self.height-3*mm
        for i,(title,body) in enumerate(steps):
            y=top-(i+1)*bh-i*gap
            c.setFillColor(PALE if i in (0,5) else WHITE); c.setStrokeColor(GREEN); c.setLineWidth(0.6)
            c.rect(x,y,bw,bh,fill=1,stroke=1)
            c.setFillColor(TEAL); c.setFont('Calibri-Bold',8); c.drawString(x+8,y+bh-5*mm,title)
            c.setFillColor(INK); c.setFont('Calibri',6.9)
            for j,line in enumerate(body.split('\n')): c.drawString(x+8,y+bh-10*mm-j*3.3*mm,line)
            if i<5:
                ax=x+bw/2; ay=y-gap+1*mm
                c.setStrokeColor(TEAL); c.setFillColor(TEAL); c.setLineWidth(1.1)
                c.line(ax,ay+gap-2*mm,ax,ay+1*mm); c.line(ax,ay+1*mm,ax-1.5*mm,ay+3*mm); c.line(ax,ay+1*mm,ax+1.5*mm,ay+3*mm)
        c.setFillColor(AMBER); c.setStrokeColor(LINE); c.setLineWidth(0.6)
        c.rect(0,0,w,13*mm,fill=1,stroke=1)
        c.setFillColor(TEAL); c.setFont('Calibri-Bold',7.2)
        c.drawString(5*mm,8*mm,'Batas implementasi: web membuka pesan WhatsApp pra-isi; tidak ada payment gateway atau penyimpanan order.')
        c.setFont('Calibri',6.8)
        c.drawString(5*mm,3.5*mm,'Cloud belum dikonfigurasi. Pelanggan menekan Kirim sendiri; TGS-10 punya layar konfirmasi, tetapi web ini tidak.')

def page_decor(c, doc):
    c.saveState(); W,H=letter
    c.setFillColor(MID); c.setFont('Calibri',8.5)
    c.drawString(25.4*mm,H-12.5*mm,'SI243632 | Kewirausahaan Teknologi (Kewirausahaan Internet) | Kelas ASI4 | TA 2026/2027 Ganjil')
    c.setStrokeColor(LINE); c.setLineWidth(0.6); c.line(25.4*mm,H-15.3*mm,W-25.4*mm,H-15.3*mm)
    c.setFillColor(MID); c.setFont('Calibri',8)
    c.drawCentredString(W/2,12.5*mm,f'Program Studi Sistem Informasi | Fakultas Teknologi Informasi | Universitas Advent Indonesia | Halaman {doc.page}')
    c.restoreState()

class Doc(BaseDocTemplate):
    def __init__(self, filename):
        super().__init__(filename,pagesize=letter,leftMargin=25.4*mm,rightMargin=25.4*mm,topMargin=19.05*mm,bottomMargin=19.05*mm,
                         title='Tugas-11 Choconana - Arsitektur Solusi dan Roadmap',author='Tim Choconana')
        frame=Frame(self.leftMargin,self.bottomMargin,self.width,self.height,id='normal',leftPadding=0,rightPadding=0,topPadding=0,bottomPadding=0)
        self.addPageTemplates([PageTemplate(id='main',frames=[frame],onPage=page_decor)])

story=[]

# PAGE 1
story += [Spacer(1,3*mm), P('LEMBAR TUGAS TERSTRUKTUR','Eyebrow'),
          P('Tugas-11 Arsitektur Solusi dan Roadmap','CoverTitle'),
          P('Choconana | Rancangan produk pisang cokelat lumer untuk mahasiswa penghuni asrama UNAI','SubTitle'),
          note('<b>Fokus rancangan.</b> Uji satu pesanan dari pemilihan produk sampai konfirmasi. MVBP memakai prototype yang sudah dibuat, pemeriksaan pesanan manual, dan penyimpanan terbatas akses. Target bisnis tetap mengacu pada KPI TGS-7.'),
          Spacer(1,4*mm), P('1. Diagram arsitektur empat lapis','H1x'),
          P('Contoh transaksi: pelanggan memesan Pisang Crispy melalui checkout. Data diteruskan ke admin untuk diperiksa, dicatat, lalu statusnya dikirim kembali kepada pelanggan.','Bodyx'),
          ArchDiagram(), Spacer(1,2*mm),
          make_table([
              ['Lapisan','Komponen fungsional dan batasnya'],
              ['Front end','React 19 + Vite + Tailwind CSS. Katalog, pencarian/filter, detail produk, keranjang, dan dashboard admin berjalan pada browser. Keranjang disimpan di localStorage.'],
              ['Back end','Node.js + Express menyediakan REST API untuk menu/statistik dan SSE untuk memberi tahu perubahan menu. Tidak ada endpoint untuk membuat atau menyimpan order.'],
              ['Basis data','server/data/menus.json menyimpan data menu untuk katalog/admin. Transaksi pelanggan tidak masuk ke file itu; isi keranjang ada di localStorage browser.'],
              ['Layanan awan','Belum ada host cloud yang dikonfigurasi. Folder menjalankan server lokal di localhost:5000; penyedia deployment harus dipilih sebelum web dipublikasikan.']
          ],[34*mm,140*mm],font='Smallx',padd=3.4),
          Spacer(1,3*mm), note('Ini sesuai dengan kode di folder proyek. Jangan menyebut Google Forms/Sheets atau cloud aktif: aplikasi saat ini berjalan lokal, dan data order dikirim lewat WhatsApp, bukan disimpan oleh API.',AMBER,RED), PageBreak()]

# PAGE 2
story += [Spacer(1,4*mm),P('2. Diagram alur data satu transaksi','H1x'),
          P('Alur ini mengikuti implementasi di folder. Panah menunjukkan perpindahan data; checkout membuka WhatsApp dengan pesan pra-isi dan menunggu pelanggan menekan Kirim.','Bodyx'),
          FlowDiagram(), Spacer(1,4*mm),
          P('Titik perpindahan data','H2x'),
          make_table([
              ['Dari -> ke','Data yang berpindah','Kontrol / batas'],
              ['Express -> browser','Daftar menu, harga, kategori, dan ketersediaan dari GET /api/menu.','Data menu di JSON. Nilai rating/sold awal di file menu bukan catatan transaksi aktual.'],
              ['Browser -> localStorage','Isi keranjang dan jumlah produk.','Disimpan pada perangkat/browser; tidak ada nama/alamat dalam data cart yang disimpan.'],
              ['Browser -> WhatsApp','Item, jumlah, total, nama, alamat/catatan, dan metode QRIS/Transfer/COD di pesan pra-isi.','Pelanggan memeriksa isi lalu menekan Kirim; WhatsApp/Meta menerima pesan. Tidak ada payment gateway.'],
              ['WhatsApp -> admin','Chat pesanan yang dikirim pelanggan; balasan/konfirmasi dilakukan di WhatsApp.','Tidak ada ID order, status, atau riwayat order tersimpan di aplikasi web.']
          ],[35*mm,73*mm,66*mm],font='Smallx',padd=3), PageBreak()]

# PAGE 3
story += [Spacer(1,4*mm),P('3. Pemeriksaan silang dengan TGS-6','H1x'),
          P('Rancangan perlu diselaraskan sebelum website dipakai. Pemeriksaan membandingkan data pada checkout TGS-10 dengan inventaris, lokasi simpan, retensi, dan penerima dalam Data Protection Statement.','Bodyx'),
          make_table([
              ['Pemeriksaan','Temuan dari dokumen','Keputusan / pembaruan'],
              ['Jenis data','TGS-6 mencatat nama, telepon/WhatsApp, detail pesanan, dan bukti bayar bila perlu. Checkout kode meminta nama, alamat/catatan, item, total, dan metode pembayaran; tidak ada field nomor telepon.','Tambahkan alamat/catatan pengantaran pada inventaris. Jelaskan bahwa nomor WhatsApp bukan field web, namun chat dapat mengungkap akun/kontak pelanggan. QRIS/Transfer/COD baru berupa pilihan.'],
              ['Tempat simpan','menus.json menyimpan katalog menu saja. Keranjang disimpan di localStorage. Nama/alamat ada di state browser, lalu dimasukkan ke pesan WhatsApp. Tidak ada basis data order web.','Perbarui TGS-6: order tersimpan sebagai chat WhatsApp pada akun pelanggan/admin; tentukan retensi dan penghapusan chat. Jangan tulis bahwa API menyimpan pesanan.'],
              ['Pihak ketiga','Kode membuka wa.me dengan pesan pra-isi; WhatsApp/Meta menerima pesan setelah pelanggan mengirim. TGS-6 sudah menyebut WhatsApp/Instagram secara umum, tetapi belum menjabarkan alur nyata.','Sebut WhatsApp sebagai penerima aktual dan rincian data yang dibagikan. Tidak ada Google Workspace atau gateway pembayaran pada implementasi saat ini.'],
              ['Retensi, tujuan, kontrol','TGS-6 memberi batas 1 tahun untuk pesanan, 6 bulan untuk keluhan, serta persetujuan terpisah untuk promosi. Kode belum menampilkan pemberitahuan privasi pada checkout.','Pertahankan retensi TGS-6 untuk chat order; sediakan instruksi penghapusan di perangkat/chat. Tambah pemberitahuan privasi sebelum WhatsApp handoff dan pengamanan admin sebelum deployment publik.']
          ],[31*mm,69*mm,74*mm],font='Smallx',padd=3.3),
          Spacer(1,4*mm), note('<b>Kesimpulan.</b> Alur web nyata bukan alur formulir/lembar awan. Pesanan keluar ke WhatsApp; field alamat/catatan belum tercantum di TGS-6; server tidak menyimpan transaksi; cloud belum dipilih. Revisi TGS-6 dan tambahkan pemberitahuan privasi sebelum order nyata.',AMBER,RED),
          Spacer(1,3*mm),P('Dokumen yang perlu diselaraskan','H2x'),
          P('1. TGS-6: alamat/catatan, penerimaan data oleh WhatsApp, retensi chat, dan hak pelanggan. 2. Web: tambahkan pemberitahuan privasi sebelum handoff. 3. Sebelum deploy: pilih provider cloud, batasi akses admin, dan tulis ulang pihak penerima data yang benar-benar dipakai.','Bodyx'),PageBreak()]

# PAGE 4
story += [Spacer(1,4*mm),P('4. Daftar keputusan teknologi','H1x'),
          P('Daftar ini mencerminkan teknologi yang ditemukan di folder proyek, bukan stack usulan. Repo membuktikan tim telah memakai teknologi tersebut, tetapi tidak mencatat siapa yang menulis tiap bagian.','Bodyx'),
          make_table([
              ['Lapisan','Teknologi aktual','Fungsi di web','Penanggung jawab / pengalaman'],
              ['Front end','React 19, Vite 8, Tailwind CSS 4.','Katalog, filter/cari, detail produk, cart, dan dashboard admin pada browser.','TGS-10 membagi layar ke Elsa, Miracle, Audy, Rose, dan Arvind. Repo membuktikan stack dipakai; penulis kode dan pengalaman individu belum tercatat.'],
              ['Back end','Node.js + Express 4; REST API dan SSE.','CRUD menu, statistik menu, serta notifikasi perubahan menu. Tidak menerima order.','Arvind adalah kontak sistem di TGS-6; pastikan ia/anggota lain yang mengerjakan kode mengonfirmasi kontribusi dan pengalaman.'],
              ['Basis data','server/data/menus.json; localStorage untuk cart.','JSON lokal menyimpan menu; localStorage menyimpan isi cart. Order dikirim lewat WhatsApp, bukan database aplikasi.','Arvind (peran sistem, TGS-6) untuk dokumentasi data. Repo menunjukkan penggunaan; penanggung jawab aktual belum tercatat.'],
              ['Cloud','Belum ada provider; server lokal localhost:5000.','Menjalankan demo lokal. Akses publik belum siap; API admin belum memakai autentikasi.','Tentukan pemilik deployment sebelum rilis. Pengalaman cloud anggota tidak tercatat.']
          ],[22*mm,42*mm,49*mm,61*mm],font='Tinyx',padd=3.2),
          Spacer(1,4*mm), note('Jangan publikasi dashboard admin sebelum endpoint CRUD dilindungi. Cloud provider belum dipilih; ketika dipilih, nama penyedia dan alur hosting harus ditambahkan ke TGS-6.',AMBER,RED),
          Spacer(1,4*mm),P('Batas keputusan pembayaran','H2x'),
          P('Web saat ini hanya menawarkan pilihan QRIS, Transfer, atau COD di pesan WhatsApp. Tidak ada payment gateway, upload bukti, atau verifikasi otomatis pada kode yang diperiksa.','Bodyx'),PageBreak()]

# PAGE 5
story += [Spacer(1,4*mm),P('5. Product roadmap Now Next Later','H1x'),
          P('Roadmap memakai urutan prioritas tanpa tanggal rilis. NOW merinci pekerjaan produk yang langsung menguji asumsi paling penting; NEXT dan LATER hanya menyebut arah fitur.','Bodyx'),
          P('NOW - validasi web yang sudah ada dan menutup celah transaksi','H2x'),
          make_table([
              ['Prioritas produk','Rincian ruang lingkup'],
              ['Katalog dan keranjang yang mudah dipahami','Validasi isi katalog, detail produk, filter, keranjang, dan harga yang dimuat dari menus.json. Angka rating/terjual yang sudah terisi belum disertai bukti transaksi dan tidak boleh dipakai sebagai hasil aktual.'],
              ['Pemesanan melalui WhatsApp','Uji bahwa pengguna dapat memilih menu, mengisi nama dan alamat/catatan, memilih QRIS/Transfer/COD, membuka pesan pra-isi, lalu mengenali bahwa ia sendiri harus menekan Kirim. Tambahkan pemberitahuan privasi dan langkah konfirmasi yang jelas.'],
              ['Trial sales dan pembelian ulang','Catat transaksi yang benar-benar dikirim dan dipenuhi, biaya produksi, serta pelanggan yang membeli kembali pada papan KPI di luar web. Jangan memakai angka sold contoh dari menu sebagai penjualan.'],
              ['Harga dan variasi yang sesuai','Data repo memuat harga Rp12.000-Rp28.000, sedangkan wawancara TGS-4 menyebut kisaran terjangkau Rp5.000-Rp15.000. Validasi per varian dan jangan menyamakan harga sample dengan harga final.']
          ],[46*mm,128*mm],font='Smallx',padd=3.7),
          Spacer(1,3*mm),P('NEXT','H2x'),P('Riwayat order dan status pemenuhan di dashboard admin; autentikasi admin; sinkronisasi pesanan dengan pencatatan KPI; pilih hosting cloud dan pindahkan data ke penyimpanan yang sesuai setelah risiko keamanan ditangani.','Bodyx'),
          P('LATER','H2x'),P('Perluas pasar ke mahasiswa UNAI di luar asrama, tambah varian berdasar permintaan, dan uji pemesanan ulang atau program loyalitas untuk meningkatkan nilai pelanggan sepanjang hubungan (TGS-4 dan TGS-9).','Bodyx'),
          Spacer(1,2*mm),note('TGS-9 mengestimasi LTV Rp192.000-Rp384.000 berdasarkan margin dan retensi asumsi. Itu belum hasil pembelian ulang aktual; gunakan hanya sebagai hipotesis yang perlu diuji.',PALEBLUE,TEAL),PageBreak()]

# PAGE 6
story += [Spacer(1,4*mm),P('6. Keterkaitan roadmap dengan KPI','H1x'),
          P('Target di bawah disalin dari papan KPI TGS-7. Tugas tersebut menyatakan target sebagai rencana pengujian; dokumen yang diberikan tidak memuat capaian aktual.','Bodyx'),
          make_table([
              ['Prioritas NOW','KPI TGS-7 yang bergerak','Target dan pemilik','Cara membaca hasil'],
              ['Pesanan inti dan trial sales','Jumlah pcs pisang cokelat lumer terjual.','Minimal 20 pcs selama trial sales; Rose Valencia.','Cocokkan chat WhatsApp dengan bukti transaksi/pemenuhan yang sah. Abaikan nilai sold demo dalam menus.json.'],
              ['Retensi dan pengalaman produk','Pelanggan yang membeli kembali.','Minimal 3 pelanggan sebelum Minggu 15; Audy Citra.','Gunakan kode pelanggan saat merekap chat; jangan pindahkan nomor pribadi ke papan KPI. Uji hipotesis LTV TGS-9.'],
              ['Uji checkout web','Pengguna yang menyelesaikan alur pemesanan website/prototype.','Minimal 10 pengguna sebelum Minggu 15; Arvind Simanjuntak.','Sukses bila pengguna memilih produk, mengisi checkout, dan mencapai pesan WhatsApp pra-isi tanpa dibimbing. Ini bukan transaksi terkirim.'],
              ['Uji harga','Tidak ada KPI harga tersendiri pada papan KPI TGS-7. Eksperimen harga TGS-7 adalah indikator pendukung.','Ambang eksperimen: 6 dari 10 calon pelanggan menyatakan bersedia membeli pada harga yang ditampilkan; Elsa Sihotang.','Laporkan terpisah dari KPI utama dan bedakan kesediaan dari pembelian aktual.']
          ],[39*mm,39*mm,49*mm,47*mm],font='Tinyx',padd=3.5),
          Spacer(1,4*mm),P('Tujuan organisasi yang didukung','H2x'),
          P('Visi TGS-7 adalah menjadi pilihan jajanan pisang cokelat lumer yang disukai mahasiswa UNAI karena rasa, harga terjangkau, dan kemudahan pemesanan. Alur cart-ke-WhatsApp menguji kemudahan; trial sales menguji permintaan dan harga; pembelian ulang memberi sinyal awal untuk retensi.','Bodyx'),
          note('Angka aktual belum tersedia dalam dokumen yang dikirim. Papan mingguan harus diisi setiap Jumat dari catatan transaksi dan sesi uji yang benar-benar terjadi; jangan mengisi nol atau target sebagai capaian.',AMBER,RED),PageBreak()]

# PAGE 7 - attachments
story += [Spacer(1,4*mm),P('Lampiran kontribusi dan indikator mingguan','H1x'),
          P('Lembar ini menyiapkan format pelaporan sesuai ketentuan TGS-11. Peran awal diadaptasi dari bukti TGS-4, TGS-6, TGS-7, dan TGS-10. Kontribusi aktual untuk TGS-11 dan tanda tangan perlu dilengkapi oleh tim.','Bodyx'),
          make_table([
              ['Anggota','Peran/kontribusi yang terdokumentasi atau direncanakan untuk TGS-11','Kontribusi aktual dan paraf'],
              ['Arvind Simanjuntak (2381040)','Sistem/arsitektur (TGS-6); konfirmasi pesanan (TGS-10); pemilik KPI alur uji (TGS-7).','Isi setelah pekerjaan selesai.'],
              ['Audy Citra (2382033)','Analisis wawancara (TGS-4); keranjang (TGS-10); pemilik KPI pembelian ulang (TGS-7).','Isi setelah pekerjaan selesai.'],
              ['Elsa Sihotang (2382011)','Wawancara (TGS-4); beranda (TGS-10); pemilik eksperimen harga (TGS-7).','Isi setelah pekerjaan selesai.'],
              ['George Pace (2611025)','Koordinator papan kerja/folder (TGS-7); wawancara (TGS-4).','Isi setelah pekerjaan selesai.'],
              ['Miracle Shui (2382007)','Analisis wawancara (TGS-4); detail produk (TGS-10).','Isi setelah pekerjaan selesai.'],
              ['Rose Valencia (2382026)','Pengolahan data wawancara (TGS-4); checkout dan komunikasi (TGS-6/10); pemilik KPI penjualan (TGS-7).','Isi setelah pekerjaan selesai.']
          ],[37*mm,93*mm,44*mm],font='Tinyx',padd=3),
          Spacer(1,4*mm),P('Laporan indikator kinerja mingguan','H2x'),
          make_table([
              ['Indikator','Target TGS-7','Aktual minggu ini','Status / sumber bukti'],
              ['Pcs terjual','Min. 20 pcs trial sales','Belum ada angka aktual pada berkas yang diberikan.','Rose; catatan transaksi asli.'],
              ['Pelanggan membeli kembali','Min. 3 sebelum Minggu 15','Belum ada angka aktual pada berkas yang diberikan.','Audy; ID pelanggan pada catatan transaksi.'],
              ['Pengguna menyelesaikan alur prototype','Min. 10 sebelum Minggu 15','Belum ada angka aktual pada berkas yang diberikan.','Arvind; log sesi uji.']
          ],[47*mm,38*mm,52*mm,37*mm],font='Tinyx',padd=3),
          Spacer(1,3*mm),P('Tanggal laporan: __________   Hadir: ____________________   Hambatan/keputusan: __________________________________________','Smallx'),
          P('Sumber yang dirujuk: TGS-4 (beachhead dan TAM), TGS-6 (data protection), TGS-7 (tujuan dan KPI), TGS-9 (LTV dan retensi), TGS-10 (prototype), serta lembar tugas TGS-11.','Tinyx')]

doc=Doc(str(OUT))
doc.build(story)
print(OUT)
