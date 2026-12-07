<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Tagihan</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; }
        h2 { text-align: center; margin-bottom: 4px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { border: 1px solid #000; padding: 4px; text-align: left; }
        .kanan { text-align: right; }
        .info td { border: none; padding: 2px 0; }
    </style>
</head>
<body>
    <h2>TAGIHAN KEWAJIBAN PEMBAYARAN UANG KULIAH</h2>

    <table class="info">
        <tr><td width="90">NIM</td><td>: {{ $mahasiswa->nim }}</td></tr>
        <tr><td>Nama</td><td>: {{ $mahasiswa->nama }}</td></tr>
        <tr><td>Semester</td><td>: {{ $semester->periode }} TA {{ $semester->tahun_ajaran }}</td></tr>
    </table>

    <table>
        <thead>
            <tr><th width="30">No</th><th>Item</th><th class="kanan">Jumlah</th></tr>
        </thead>
        <tbody>
            <tr><td>1</td><td>Uang Kuliah</td><td class="kanan">{{ number_format($tagihan->uang_kuliah, 0, '.', ',') }}</td></tr>
            <tr><td>2</td><td>Denda</td><td class="kanan">{{ number_format($tagihan->denda, 0, '.', ',') }}</td></tr>
            <tr><td>3</td><td>SPP / BPP</td><td class="kanan">{{ number_format($tagihan->spp_bpp, 0, '.', ',') }}</td></tr>
            <tr><td>4</td><td>Layanan Kemahasiswaan</td><td class="kanan">{{ number_format($tagihan->layanan_kemahasiswaan, 0, '.', ',') }}</td></tr>
            <tr><td></td><td><strong>Total Utang</strong></td><td class="kanan"><strong>{{ number_format($tagihan->total_utang, 0, '.', ',') }}</strong></td></tr>
            <tr><td></td><td><strong>Terbayar</strong></td><td class="kanan"><strong>{{ number_format($tagihan->terbayar, 0, '.', ',') }}</strong></td></tr>
            <tr><td></td><td><strong>Yang harus di bayar</strong></td><td class="kanan"><strong>{{ number_format($tagihan->hitungSisaTagihan(), 0, '.', ',') }}</strong></td></tr>
            <tr><td></td><td>Jatuh tempo</td><td class="kanan">{{ \Carbon\Carbon::parse($tagihan->jatuh_tempo)->format('d M Y') }}</td></tr>
            <tr><td></td><td>Jatuh tempo Pelunasan</td><td class="kanan">{{ \Carbon\Carbon::parse($tagihan->jatuh_tempo_pelunasan)->format('d M Y') }}</td></tr>
        </tbody>
    </table>

    <p>Belum termasuk denda keterlambatan.</p>
</body>
</html>
