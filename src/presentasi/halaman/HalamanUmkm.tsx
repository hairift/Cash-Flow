import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ProdukUmkm } from '../../domain/entitas/EntitasKeuangan';
import { MetodePembayaran } from '../../domain/entitas/TipeUmum';
import {
  ambilTanggalHariIni,
  ambilWaktuSekarang,
  formatTanggalIndonesia,
} from '../../aplikasi/alat/FormatTanggalIndonesia';
import { useAplikasi } from '../konteks/KonteksAplikasi';
import { useUmkmViewModel } from '../viewmodel/useModulLainViewModel';
import { IkonAplikasi } from '../komponen/IkonAplikasi';
import { IndikatorMuatDaisy } from '../komponen/IndikatorMuatDaisy';
import {
  DropdownPemilihDaisy,
  InputNominalRupiahDaisy,
  InputTeksDaisy,
  KartuDaisy,
  KeadaanErrorDaisy,
  KeadaanKosongDaisy,
  KepalaHalamanDaisy,
  LembarBawahDaisy,
  LencanaDaisy,
  TombolDaisy,
} from '../komponen/KomponenDasarDaisy';
import { FONT_UI, SKALA_RADIUS } from '../tema/temaDaisy';

export const HalamanUmkm: React.FC = () => {
  const { tema, kontainer, profilAktif, segarkanAplikasi } = useAplikasi();
  const vm = useUmkmViewModel();
  const navigasi = useNavigation<any>();
  const sembunyikan = Boolean(profilAktif?.sembunyikanSaldo);

  const [tab, setTab] = useState<'ringkasan' | 'stok' | 'riwayat'>('ringkasan');

  const [sheetProduk, setSheetProduk] = useState(false);
  const [produkEdit, setProdukEdit] = useState<ProdukUmkm | null>(null);
  const [kodeSku, setKodeSku] = useState('');
  const [namaProduk, setNamaProduk] = useState('');
  const [satuan, setSatuan] = useState('pcs');
  const [hargaBeli, setHargaBeli] = useState('');
  const [hargaJual, setHargaJual] = useState('');
  const [stokAwal, setStokAwal] = useState('10');

  const [sheetAksi, setSheetAksi] = useState<
    'penjualan' | 'pembelian' | 'modal_usaha' | 'biaya_operasional' | null
  >(null);
  const [idProdukAksi, setIdProdukAksi] = useState('');
  const [kuantitasAksi, setKuantitasAksi] = useState('1');
  const [hargaSatuanAksi, setHargaSatuanAksi] = useState('');
  const [idDompetAksi, setIdDompetAksi] = useState('');
  const [pihakAksi, setPihakAksi] = useState('');
  const [nominalKas, setNominalKas] = useState('');
  const [keteranganKas, setKeteranganKas] = useState('');
  const [galatSheet, setGalatSheet] = useState<string | null>(null);

  const dompetUsahaPrioritas =
    vm.daftarDompet.find((d) => d.apakahDompetUsaha)?.id ?? vm.daftarDompet[0]?.id ?? '';

  const totalSaldoUsaha = vm.daftarDompet
    .filter((d) => d.apakahDompetUsaha)
    .reduce((acc, d) => acc + d.saldoSaatIni.keAngkaUntukGrafik(), 0);

  const totalSaldoPribadi = vm.daftarDompet
    .filter((d) => !d.apakahDompetUsaha)
    .reduce((acc, d) => acc + d.saldoSaatIni.keAngkaUntukGrafik(), 0);

  const bukaTambahProduk = (p?: ProdukUmkm) => {
    setProdukEdit(p ?? null);
    setKodeSku(p?.kodeSku ?? '');
    setNamaProduk(p?.nama ?? '');
    setSatuan(p?.satuan ?? 'pcs');
    setHargaBeli(p ? p.hargaBeli.keStringDesimal().replace(/\.00$/, '') : '');
    setHargaJual(p ? p.hargaJual.keStringDesimal().replace(/\.00$/, '') : '');
    setStokAwal(p ? String(p.kuantitasStok) : '10');
    setGalatSheet(null);
    setSheetProduk(true);
  };

  const simpanProduk = async () => {
    if (!kontainer || !profilAktif) {
      return;
    }
    try {
      setGalatSheet(null);
      await kontainer.kasusUmkm.simpanProduk({
        id: produkEdit?.id,
        idProfil: profilAktif.id,
        kodeSku,
        nama: namaProduk,
        satuan,
        hargaBeliInput: hargaBeli,
        hargaJualInput: hargaJual,
        kuantitasStok: Number(stokAwal.replace(/[^\d]/g, '') || '0'),
      });
      setSheetProduk(false);
      await segarkanAplikasi();
    } catch (err) {
      setGalatSheet(err instanceof Error ? err.message : 'Gagal menyimpan produk.');
    }
  };

  const bukaSheetTransaksiUmkm = (
    jenis: 'penjualan' | 'pembelian' | 'modal_usaha' | 'biaya_operasional',
  ) => {
    setSheetAksi(jenis);
    setIdProdukAksi(vm.daftarProduk[0]?.id ?? '');
    setKuantitasAksi('1');
    setHargaSatuanAksi(
      vm.daftarProduk[0]?.hargaBeli.keStringDesimal().replace(/\.00$/, '') ?? '',
    );
    setIdDompetAksi(dompetUsahaPrioritas);
    setPihakAksi('');
    setNominalKas('');
    setKeteranganKas('');
    setGalatSheet(null);
  };

  const simpanTransaksiUmkm = async () => {
    if (!kontainer || !profilAktif || !sheetAksi) {
      return;
    }
    try {
      setGalatSheet(null);
      const tgl = ambilTanggalHariIni();
      const wkt = ambilWaktuSekarang();

      if (sheetAksi === 'penjualan') {
        await kontainer.kasusUmkm.catatPenjualanProduk({
          idProfil: profilAktif.id,
          idProduk: idProdukAksi,
          kuantitas: Number(kuantitasAksi),
          idDompetTujuan: idDompetAksi,
          tanggal: tgl,
          waktu: wkt,
          metodePembayaran: 'Tunai' as MetodePembayaran,
          pelanggan: pihakAksi,
        });
      } else if (sheetAksi === 'pembelian') {
        await kontainer.kasusUmkm.catatPembelianStok({
          idProfil: profilAktif.id,
          idProduk: idProdukAksi,
          kuantitas: Number(kuantitasAksi),
          hargaBeliSatuanInput: hargaSatuanAksi,
          idDompetSumber: idDompetAksi,
          pemasok: pihakAksi,
          tanggal: tgl,
          waktu: wkt,
        });
      } else {
        await kontainer.kasusUmkm.catatModalAtauBiayaOperasional({
          idProfil: profilAktif.id,
          tipe: sheetAksi,
          nominalInput: nominalKas,
          idDompet: idDompetAksi,
          tanggal: tgl,
          waktu: wkt,
          keterangan: keteranganKas,
        });
      }
      setSheetAksi(null);
      await segarkanAplikasi();
    } catch (err) {
      setGalatSheet(err instanceof Error ? err.message : 'Gagal mencatat aktivitas UMKM.');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: tema.base100 }}>
      <KepalaHalamanDaisy
        judul="Ruang Pembukuan UMKM"
        subjudul="Laba dihitung dari Omzet - HPP - Biaya Operasional"
        tema={tema}
        onKembali={() => navigasi.goBack()}
      />

      <View style={gaya.barisTab}>
        {[
          { kode: 'ringkasan', label: 'Laba Rugi' },
          { kode: 'stok', label: 'Stok Barang' },
          { kode: 'riwayat', label: 'Jual & Beli' },
        ].map((item) => {
          const aktif = tab === item.kode;
          return (
            <Pressable
              key={item.kode}
              accessibilityRole="tab"
              accessibilityState={{ selected: aktif }}
              onPress={() => setTab(item.kode as any)}
              style={[
                gaya.tab,
                {
                  backgroundColor: aktif ? tema.primary : tema.base200,
                  borderColor: aktif ? tema.primary : tema.base300,
                },
              ]}
            >
              <Text
                style={{
                  color: aktif ? tema.primaryContent : tema.baseContent,
                  fontFamily: FONT_UI.semiTebal,
                  fontSize: 13,
                }}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {vm.sedangMemuat ? (
        <IndikatorMuatDaisy tema={tema} ukuran="penuh" label="Menghitung laporan usaha UMKM..." />
      ) : vm.galat ? (
        <View style={{ padding: 16 }}>
          <KeadaanErrorDaisy tema={tema} pesan={vm.galat} onCobaLagi={vm.muatUlang} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
          {tab === 'ringkasan' && vm.labaRugi ? (
            <>
              <View style={gaya.gridAksi}>
                <TombolDaisy
                  judul="Catat Penjualan"
                  onPress={() => bukaSheetTransaksiUmkm('penjualan')}
                  tema={tema}
                  varian="primer"
                  ikonKiri="masuk"
                  ukuranKecil
                  nonaktif={vm.daftarProduk.length === 0}
                  style={{ width: '48.5%' }}
                />
                <TombolDaisy
                  judul="Kulakan Stok"
                  onPress={() => bukaSheetTransaksiUmkm('pembelian')}
                  tema={tema}
                  varian="sekunder"
                  ikonKiri="kotak"
                  ukuranKecil
                  nonaktif={vm.daftarProduk.length === 0}
                  style={{ width: '48.5%' }}
                />
                <TombolDaisy
                  judul="Setor Modal"
                  onPress={() => bukaSheetTransaksiUmkm('modal_usaha')}
                  tema={tema}
                  varian="garis"
                  ikonKiri="brankas"
                  ukuranKecil
                  style={{ width: '48.5%' }}
                />
                <TombolDaisy
                  judul="Biaya Operasional"
                  onPress={() => bukaSheetTransaksiUmkm('biaya_operasional')}
                  tema={tema}
                  varian="aksen"
                  ikonKiri="operasional"
                  ukuranKecil
                  style={{ width: '48.5%' }}
                />
              </View>

              <KartuDaisy tema={tema} style={{ marginTop: 14 }}>
                <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 16, marginBottom: 10 }}>
                  Laporan Laba Rugi Bulan Ini
                </Text>
                {[
                  { label: 'Omzet Penjualan', nilai: vm.labaRugi.totalOmzet.keRupiah(sembunyikan), warna: tema.success },
                  { label: 'Harga Pokok Penjualan (HPP)', nilai: `- ${vm.labaRugi.totalHpp.keRupiah(sembunyikan)}`, warna: tema.baseContent },
                  { label: 'Laba Kotor (Omzet - HPP)', nilai: vm.labaRugi.labaKotor.keRupiah(sembunyikan), warna: tema.primary },
                  { label: 'Biaya Operasional Usaha', nilai: `- ${vm.labaRugi.totalBiayaOperasional.keRupiah(sembunyikan)}`, warna: tema.error },
                ].map((baris) => (
                  <View key={baris.label} style={[gaya.barisLaporan, { borderBottomColor: tema.base300 }]}>
                    <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 13, flex: 1 }}>
                      {baris.label}
                    </Text>
                    <Text style={{ color: baris.warna, fontFamily: FONT_UI.monoSedang, fontSize: 13.5, flexShrink: 0 }}>
                      {baris.nilai}
                    </Text>
                  </View>
                ))}

                <View style={[gaya.kotakLabaBersih, { backgroundColor: tema.primary + '14' }]}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 14.5 }}>
                      Laba Bersih Usaha
                    </Text>
                    <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                      Margin bersih: {vm.labaRugi.marginBersihPersen.toFixed(1)}% ({vm.labaRugi.jumlahTransaksiPenjualan} penjualan)
                    </Text>
                  </View>
                  <Text
                    style={{
                      color: vm.labaRugi.labaBersih.apakahNegatif() ? tema.error : tema.primary,
                      fontFamily: FONT_UI.monoTebal,
                      fontSize: 18,
                      flexShrink: 0,
                    }}
                  >
                    {vm.labaRugi.labaBersih.keRupiah(sembunyikan)}
                  </Text>
                </View>
              </KartuDaisy>

              <KartuDaisy tema={tema} latarSekunder style={{ marginTop: 12 }}>
                <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 14.5, marginBottom: 8 }}>
                  Pemisahan Keuangan Usaha & Pribadi
                </Text>
                <View style={[gaya.barisLaporan, { borderBottomColor: tema.base300 }]}>
                  <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 13, flex: 1 }}>
                    Saldo Kas & Rekening Usaha
                  </Text>
                  <Text style={{ color: tema.primary, fontFamily: FONT_UI.monoTebal, fontSize: 13.5, flexShrink: 0 }}>
                    {sembunyikan ? 'Rp ••••••' : `Rp ${Math.round(totalSaldoUsaha).toLocaleString('id-ID')}`}
                  </Text>
                </View>
                <View style={[gaya.barisLaporan, { borderBottomColor: tema.base300 }]}>
                  <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 13, flex: 1 }}>
                    Saldo Dompet Pribadi / Non-Usaha
                  </Text>
                  <Text style={{ color: tema.secondary, fontFamily: FONT_UI.monoSedang, fontSize: 13.5, flexShrink: 0 }}>
                    {sembunyikan ? 'Rp ••••••' : `Rp ${Math.round(totalSaldoPribadi).toLocaleString('id-ID')}`}
                  </Text>
                </View>
                <View style={[gaya.barisLaporan, { borderBottomWidth: 0 }]}>
                  <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 13, flex: 1 }}>
                    Modal Disetor / Belanja Stok
                  </Text>
                  <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.monoSedang, fontSize: 12.5, flexShrink: 0 }}>
                    {vm.labaRugi.totalModalDisetor.keRupiah(sembunyikan)} / {vm.labaRugi.totalPembelianStok.keRupiah(sembunyikan)}
                  </Text>
                </View>
              </KartuDaisy>
            </>
          ) : null}

          {tab === 'stok' ? (
            <>
              <TombolDaisy
                judul="Tambah Produk / Barang Dagangan"
                onPress={() => bukaTambahProduk()}
                tema={tema}
                ikonKiri="tambah"
                penuh
                style={{ marginBottom: 12 }}
              />
              {vm.daftarProduk.length === 0 ? (
                <KeadaanKosongDaisy
                  tema={tema}
                  ikon="kotak"
                  judul="Belum ada daftar produk UMKM"
                  penjelasan="Tambahkan barang beserta harga beli dan harga jual untuk menghitung HPP serta stok otomatis."
                  labelAksi="Tambah Produk Pertama"
                  onAksi={() => bukaTambahProduk()}
                />
              ) : (
                vm.daftarProduk.map((p) => {
                  const stokMenipis = p.kuantitasStok <= p.stokMinimum;
                  return (
                    <KartuDaisy key={p.id} tema={tema} onPress={() => bukaTambahProduk(p)} style={{ marginBottom: 10 }}>
                      <View style={gaya.barisAtasProduk}>
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 15 }}>
                            {p.nama}
                          </Text>
                          <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                            SKU: {p.kodeSku} · Beli {p.hargaBeli.keRupiah(sembunyikan)} · Jual {p.hargaJual.keRupiah(sembunyikan)}
                          </Text>
                        </View>
                        <LencanaDaisy
                          teks={`Stok: ${p.kuantitasStok} ${p.satuan}`}
                          tema={tema}
                          varian={stokMenipis ? 'peringatan' : 'sukses'}
                        />
                      </View>
                    </KartuDaisy>
                  );
                })
              )}
            </>
          ) : null}

          {tab === 'riwayat' ? (
            <>
              <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 15, marginBottom: 8 }}>
                Riwayat Penjualan ({vm.riwayatPenjualan.length})
              </Text>
              {vm.riwayatPenjualan.length === 0 ? (
                <KeadaanKosongDaisy
                  tema={tema}
                  ikon="toko"
                  judul="Belum ada penjualan bulan ini"
                  penjelasan="Gunakan tombol Catat Penjualan agar omzet, HPP, dan stok tercatat otomatis."
                />
              ) : (
                vm.riwayatPenjualan.map((j) => (
                  <KartuDaisy key={j.id} tema={tema} latarSekunder style={{ marginBottom: 8 }}>
                    <View style={gaya.barisAtasProduk}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 14 }}>
                          {j.namaProdukTersimpan} ({j.kuantitas}x)
                        </Text>
                        <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                          {formatTanggalIndonesia(j.tanggal, true)} · HPP {j.totalHpp.keRupiah(sembunyikan)}
                        </Text>
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={{ color: tema.success, fontFamily: FONT_UI.monoTebal, fontSize: 14 }}>
                          {j.totalOmzet.keRupiah(sembunyikan)}
                        </Text>
                        <Text style={{ color: tema.primary, fontFamily: FONT_UI.reguler, fontSize: 11.5 }}>
                          Laba kotor: {j.labaKotor.keRupiah(sembunyikan)}
                        </Text>
                      </View>
                    </View>
                  </KartuDaisy>
                ))
              )}

              <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 15, marginTop: 16, marginBottom: 8 }}>
                Riwayat Pembelian Stok ({vm.riwayatPembelian.length})
              </Text>
              {vm.riwayatPembelian.length === 0 ? (
                <KeadaanKosongDaisy
                  tema={tema}
                  ikon="kotak"
                  judul="Belum ada pembelian stok bulan ini"
                  penjelasan="Catat kulakan stok barang untuk menambah persediaan dan pengeluaran modal kerja."
                />
              ) : (
                vm.riwayatPembelian.map((b) => (
                  <KartuDaisy key={b.id} tema={tema} latarSekunder style={{ marginBottom: 8 }}>
                    <View style={gaya.barisAtasProduk}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 14 }}>
                          {b.namaProdukTersimpan} (+{b.kuantitas})
                        </Text>
                        <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                          {formatTanggalIndonesia(b.tanggal, true)} · Pemasok: {b.pemasok}
                        </Text>
                      </View>
                      <Text style={{ color: tema.error, fontFamily: FONT_UI.monoTebal, fontSize: 14 }}>
                        {b.totalPembelian.keRupiah(sembunyikan)}
                      </Text>
                    </View>
                  </KartuDaisy>
                ))
              )}
            </>
          ) : null}
        </ScrollView>
      )}

      <LembarBawahDaisy
        terbuka={sheetProduk}
        onTutup={() => setSheetProduk(false)}
        judul={produkEdit ? 'Ubah Produk UMKM' : 'Tambah Produk UMKM'}
        tema={tema}
      >
        <ScrollView keyboardShouldPersistTaps="handled">
          {galatSheet ? <Text style={{ color: tema.error, marginBottom: 8 }}>{galatSheet}</Text> : null}
          <InputTeksDaisy label="Nama Produk" tema={tema} value={namaProduk} onChangeText={setNamaProduk} wajib />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <InputTeksDaisy label="Kode SKU" tema={tema} value={kodeSku} onChangeText={setKodeSku} placeholder="KOP-01" />
            </View>
            <View style={{ flex: 1 }}>
              <InputTeksDaisy label="Satuan" tema={tema} value={satuan} onChangeText={setSatuan} placeholder="pcs / botol" wajib />
            </View>
          </View>
          <InputNominalRupiahDaisy label="Harga Beli / Modal (HPP)" nilai={hargaBeli} onChangeNilai={setHargaBeli} tema={tema} tampilkanPintasan={false} />
          <InputNominalRupiahDaisy label="Harga Jual" nilai={hargaJual} onChangeNilai={setHargaJual} tema={tema} tampilkanPintasan={false} />
          <InputTeksDaisy label="Kuantitas Stok" tema={tema} value={stokAwal} onChangeText={setStokAwal} keyboardType="numeric" />
          <TombolDaisy judul="Simpan Produk" onPress={simpanProduk} tema={tema} penuh />
        </ScrollView>
      </LembarBawahDaisy>

      <LembarBawahDaisy
        terbuka={Boolean(sheetAksi)}
        onTutup={() => setSheetAksi(null)}
        judul={
          sheetAksi === 'penjualan'
            ? 'Catat Penjualan Produk'
            : sheetAksi === 'pembelian'
              ? 'Catat Pembelian Stok'
              : sheetAksi === 'modal_usaha'
                ? 'Catat Setoran Modal Usaha'
                : 'Catat Biaya Operasional Usaha'
        }
        tema={tema}
      >
        <ScrollView keyboardShouldPersistTaps="handled">
          {galatSheet ? <Text style={{ color: tema.error, marginBottom: 8 }}>{galatSheet}</Text> : null}
          {sheetAksi === 'penjualan' || sheetAksi === 'pembelian' ? (
            <>
              <DropdownPemilihDaisy
                label="Pilih Produk"
                tema={tema}
                nilaiTerpilih={idProdukAksi}
                onPilih={(id) => {
                  setIdProdukAksi(id);
                  const p = vm.daftarProduk.find((item) => item.id === id);
                  if (p) {
                    setHargaSatuanAksi(p.hargaBeli.keStringDesimal().replace(/\.00$/, ''));
                  }
                }}
                opsi={vm.daftarProduk.map((p) => ({
                  nilai: p.id,
                  judul: p.nama,
                  subjudul: `Stok ${p.kuantitasStok} ${p.satuan} · Jual ${p.hargaJual.keRupiah(sembunyikan)}`,
                }))}
              />
              <InputTeksDaisy
                label="Kuantitas"
                tema={tema}
                value={kuantitasAksi}
                onChangeText={setKuantitasAksi}
                keyboardType="numeric"
                wajib
              />
              {sheetAksi === 'pembelian' ? (
                <InputNominalRupiahDaisy
                  label="Harga Beli Satuan"
                  nilai={hargaSatuanAksi}
                  onChangeNilai={setHargaSatuanAksi}
                  tema={tema}
                  tampilkanPintasan={false}
                />
              ) : null}
              <InputTeksDaisy
                label={sheetAksi === 'penjualan' ? 'Nama Pelanggan (Opsional)' : 'Nama Pemasok'}
                tema={tema}
                value={pihakAksi}
                onChangeText={setPihakAksi}
              />
            </>
          ) : (
            <>
              <InputNominalRupiahDaisy label="Nominal" nilai={nominalKas} onChangeNilai={setNominalKas} tema={tema} />
              <InputTeksDaisy
                label="Keterangan"
                tema={tema}
                value={keteranganKas}
                onChangeText={setKeteranganKas}
                placeholder={sheetAksi === 'modal_usaha' ? 'Contoh: Tambahan modal kasir' : 'Contoh: Listrik kios & kemasan'}
                wajib
              />
            </>
          )}
          <DropdownPemilihDaisy
            label="Dompet Usaha"
            tema={tema}
            nilaiTerpilih={idDompetAksi}
            onPilih={setIdDompetAksi}
            opsi={vm.daftarDompet.map((d) => ({
              nilai: d.id,
              judul: d.nama,
              subjudul: d.saldoSaatIni.keRupiah(sembunyikan),
            }))}
          />
          <TombolDaisy judul="Simpan Aktivitas UMKM" onPress={simpanTransaksiUmkm} tema={tema} penuh />
        </ScrollView>
      </LembarBawahDaisy>
    </View>
  );
};

const gaya = StyleSheet.create({
  barisTab: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  tab: {
    flex: 1,
    minHeight: 44,
    borderRadius: SKALA_RADIUS.tombol,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridAksi: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  barisLaporan: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  kotakLabaBersih: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  barisAtasProduk: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
});
