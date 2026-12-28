import { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { PinLockScreen } from './components/PinLockScreen';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { BerandaPage } from './pages/BerandaPage';
import { CatatanHarianPage } from './pages/CatatanHarianPage';
import { LaporanBulananPage } from './pages/LaporanBulananPage';
import { LoginPage } from './pages/LoginPage';
import { PosGajiPage } from './pages/PosGajiPage';
import { ProfilPengaturanPage } from './pages/ProfilPengaturanPage';
import { PusatNotifikasiPage } from './pages/PusatNotifikasiPage';
import { SimulasiGajianPage } from './pages/SimulasiGajianPage';
import { TagihanRutinPage } from './pages/TagihanRutinPage';
import { TargetTabunganPage } from './pages/TargetTabunganPage';
import type { PageId } from './types';

function CuanTopiaRouter() {
  const [page, setPage] = useState<PageId>('beranda');
  const { isAuthenticated, isPinLocked, markAllNotifsRead } = useFinance();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [page]);

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  if (isPinLocked) {
    return <PinLockScreen />;
  }

  const subHeader =
    page === 'laporan'
      ? {
          title: 'Laporan & Grafik Bulanan',
          subtitle: 'Ringkasan arus kas keluarga',
          backTo: 'beranda' as PageId,
          backLabel: 'Kembali ke Beranda',
        }
      : page === 'tagihan'
        ? {
            title: 'Pengingat Tagihan Rutin',
            subtitle: 'Jadwal bayar Des 2026',
            backTo: 'beranda' as PageId,
            backLabel: 'Kembali ke Beranda',
          }
        : page === 'simulasi'
          ? {
              title: 'Simulasi Gajian & Bonus',
              subtitle: 'Hitung alokasi otomatis 4 pos',
              backTo: 'pos-gaji' as PageId,
              backLabel: 'Kembali ke Pos Gaji',
            }
          : page === 'notifikasi'
            ? {
                title: 'Pusat Notifikasi',
                backTo: 'beranda' as PageId,
                backLabel: 'Kembali ke Beranda',
                rightAction: (
                  <button
                    type="button"
                    onClick={markAllNotifsRead}
                    className="shrink-0 font-label text-xs font-medium text-brand-primary hover:underline px-2 py-2"
                  >
                    Tandai Dibaca
                  </button>
                ),
              }
            : undefined;

  return (
    <AppShell activePage={page} onNavigate={setPage} subHeader={subHeader}>
      {page === 'beranda' && <BerandaPage onNavigate={setPage} />}
      {page === 'pos-gaji' && <PosGajiPage onNavigate={setPage} />}
      {page === 'harian' && <CatatanHarianPage />}
      {page === 'target' && <TargetTabunganPage />}
      {page === 'laporan' && <LaporanBulananPage />}
      {page === 'tagihan' && <TagihanRutinPage />}
      {page === 'simulasi' && <SimulasiGajianPage />}
      {page === 'notifikasi' && <PusatNotifikasiPage />}
      {page === 'profil' && <ProfilPengaturanPage />}
    </AppShell>
  );
}

export default function App() {
  return (
    <FinanceProvider>
      <CuanTopiaRouter />
    </FinanceProvider>
  );
}
