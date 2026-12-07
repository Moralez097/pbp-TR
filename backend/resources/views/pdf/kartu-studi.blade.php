<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Kartu Studi</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; }
        h2 { text-align: center; margin-bottom: 4px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { border: 1px solid #000; padding: 4px; text-align: left; }
        .info td { border: none; padding: 2px 0; }
    </style>
</head>
<body>
    <h2>KARTU STUDI</h2>

    <table class="info">
        <tr><td width="90">NIM</td><td>: {{ $mahasiswa->nim }}</td></tr>
        <tr><td>Nama</td><td>: {{ $mahasiswa->nama }}</td></tr>
        <tr><td>Program Studi</td><td>: {{ $mahasiswa->programStudi->nama_prodi }}</td></tr>
        <tr><td>Semester</td><td>: {{ $semester->periode }} TA {{ $semester->tahun_ajaran }}</td></tr>
    </table>

    <table>
        <thead>
            <tr>
                <th>No</th>
                <th>Kode</th>
                <th>Matakuliah</th>
                <th>B/U</th>
                <th>SKSA</th>
                <th>SKSB</th>
                <th>Keterangan</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($detail as $index => $item)
                <tr>
                    <td>{{ $index + 1 }}</td>
                    <td>{{ $item->kelasKuliah->kode_kelas }}</td>
                    <td>{{ $item->kelasKuliah->nama_kelas }}</td>
                    <td>{{ $item->status_ambil }}</td>
                    <td>{{ $item->kelasKuliah->mataKuliah->sks_akademik }}</td>
                    <td>{{ $item->kelasKuliah->mataKuliah->sks_beban }}</td>
                    <td>
                        {{ $item->kelasKuliah->kode_pengampu }} - {{ $item->kelasKuliah->nama_pengampu }},
                        {{ $item->kelasKuliah->ruang }},
                        {{ $item->kelasKuliah->hari }} {{ $item->kelasKuliah->jam_singkat }}
                    </td>
                </tr>
            @endforeach
            <tr>
                <td colspan="4"><strong>Total</strong></td>
                <td><strong>{{ $totalSksa }}</strong></td>
                <td><strong>{{ $totalSksb }}</strong></td>
                <td></td>
            </tr>
        </tbody>
    </table>
</body>
</html>
