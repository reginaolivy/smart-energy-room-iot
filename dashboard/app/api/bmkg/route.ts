import { NextResponse } from "next/server";

export async function GET() {
  // Kode ADM4: 31.74.09.1003 = Kel. Srengseng Sawah, Kec. Jagakarsa, Jakarta Selatan
  const adm4 = "31.74.09.1003";
  const url = `https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=${adm4}`;

  try {
    const res = await fetch(url, { next: { revalidate: 1800 } });
    if (!res.ok) {
      return NextResponse.json({ error: "Gagal mengambil data BMKG" }, { status: 502 });
    }

    const json = await res.json();
    const lokasi = json?.data?.[0]?.lokasi;
    const cuacaSekarang = json?.data?.[0]?.cuaca?.[0]?.[0];

    return NextResponse.json({
      wilayah: `${lokasi?.desa || "Srengseng Sawah"}, ${lokasi?.kotkab || "Jakarta Selatan"}`,
      suhuLuar: cuacaSekarang?.t ?? null,
      kelembapanLuar: cuacaSekarang?.hu ?? null,
      kondisi: cuacaSekarang?.weather_desc ?? "Tidak tersedia",
      waktuPrakiraan: cuacaSekarang?.local_datetime ?? "",
      sumber: "BMKG (Badan Meteorologi, Klimatologi, dan Geofisika)",
    });
  } catch {
    return NextResponse.json({ error: "Koneksi ke server BMKG terputus" }, { status: 500 });
  }
}