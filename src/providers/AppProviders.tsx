import React, { createContext, useContext, useState } from 'react';
import { SITE_CONFIG } from '@/config/site-config';

interface ApiContextValue {
  basic_details: {
    basic_details: Array<{
      phonenumber: string;
      us_number: string;
      email: string;
      country: string;
      facebook_url: string;
      instagram_url: string;
      linkedin_url: string;
      twitter_url: string;
      youtube_url: string;
      pinterest_url?: string;
      gmb_url?: string;
      logo?: string;
      logo_alt?: string;
    }>;
  };
  toggleDropdown: (menu: string) => void;
  openDropdown: string;
}

const DEFAULT_VALUE: ApiContextValue = {
  basic_details: {
    basic_details: [
      {
        phonenumber: SITE_CONFIG.phone,
        us_number: SITE_CONFIG.phone,
        email: 'sales@w3era.com',
        country: 'IN',
        facebook_url: SITE_CONFIG.socialLinks[0],
        twitter_url: SITE_CONFIG.socialLinks[1],
        linkedin_url: SITE_CONFIG.socialLinks[2],
        instagram_url: SITE_CONFIG.socialLinks[3],
        pinterest_url: SITE_CONFIG.socialLinks[4],
        youtube_url: SITE_CONFIG.socialLinks[5],
        logo: '/images/logo.png',
        logo_alt: 'W3era Logo',
      },
    ],
  },
  toggleDropdown: () => {},
  openDropdown: '',
};

const ApiContext = createContext<ApiContextValue>(DEFAULT_VALUE);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [openDropdown, setOpenDropdown] = useState('');
  const value: ApiContextValue = {
    ...DEFAULT_VALUE,
    openDropdown,
    toggleDropdown: setOpenDropdown,
  };
  return <ApiContext.Provider value={value}>{children}</ApiContext.Provider>;
}

export function Useapi() {
  return useContext(ApiContext);
}
