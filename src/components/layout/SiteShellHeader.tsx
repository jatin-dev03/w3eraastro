import React from 'react';
import { AppProviders } from '@/providers/AppProviders';
import Header from '@/components/layout/SiteHeader';
import DownNavbar from '@/components/layout/MobileUtilityBar';
import Navbar from '@/components/layout/navigation/DesktopNavigation';

export default function SiteShellHeader() {
  return (
    <AppProviders>
      <Header />
      <DownNavbar />
      <Navbar />
    </AppProviders>
  );
}
