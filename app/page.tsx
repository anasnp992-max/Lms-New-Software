'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import LandingPortal from '@/components/LandingPortal';
import { PlatformProvider, usePlatform } from '@/components/PlatformContext';

const PortalShell = dynamic(() => import('@/components/PortalShell'), { ssr: false });

function AppRoot() {
  const { token, data } = usePlatform();

  if (token || data) {
    return <PortalShell />;
  }

  return <LandingPortal />;
}

export default function HomePage() {
  return (
    <PlatformProvider>
      <AppRoot />
    </PlatformProvider>
  );
}
