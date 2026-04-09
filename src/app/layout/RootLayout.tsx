import { Outlet, useNavigate } from 'react-router';
import { useEffect } from 'react';
import { WatchDialNav } from '../components/WatchDialNav';
import { BasketSheet } from '../components/BasketSheet';
import { NFCModal } from '../components/NFCModal';
import { AddFriendsModal } from '../components/AddFriendsModal';
import { XPToast } from '../components/XPToast';
import { useApp } from '../context/AppContext';

export function RootLayout() {
  const navigate = useNavigate();
  const { tappedIn } = useApp();

  // First-launch onboarding redirect
  useEffect(() => {
    if (!localStorage.getItem('specuflux_onboarded')) {
      navigate('/onboarding', { replace: true });
    }
  }, [navigate]);

  return (
    <div
      className="w-full min-h-screen"
      style={{ background: '#080808' }}
    >
      {/* Phone shell */}
      <div
        className="relative overflow-hidden"
        style={{ width: '100%', height: '100dvh', background: '#0d0d0d' }}
      >
        {/* Full-bleed content */}
        <div className="absolute inset-0 z-0">
          <Outlet />
        </div>

        {/* Watch-dial nav — hidden in Tapped In focused mode */}
        {!tappedIn && (
          <div className="absolute bottom-0 left-0 right-0 z-20" style={{ overflow: 'visible' }}>
            <WatchDialNav />
            <div style={{ height: 'max(env(safe-area-inset-bottom, 0px), 8px)', background: 'transparent' }} />
          </div>
        )}

        {/* Global overlays */}
        <BasketSheet />
        <NFCModal />
        <AddFriendsModal />
        <XPToast />
      </div>
    </div>
  );
}