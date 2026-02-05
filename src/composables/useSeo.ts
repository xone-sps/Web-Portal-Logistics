import { onMounted, onUnmounted, watch } from 'vue';
import { useRoute } from 'vue-router';

export interface SeoMeta {
  title?: string;
  description?: string;
  keywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogUrl?: string;
  twitterCard?: 'summary' | 'summary_large_image';
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  canonical?: string;
  robots?: string;
  author?: string;
  structuredData?: Record<string, any>;
}

export const defaultSeoConfig: SeoMeta = {
  title: 'HAL Express | ຮຸ່ງອາລຸນ ຂົນສົ່ງດ່ວນ - Express Parcel Service in Laos',
  description: 'HAL Express ບໍລິການຂົນສົ່ງດ່ວນທີ່ເຊື່ອຖືໄດ້ໃນລາວ ແລະ ຊາຍແດນປະເທດໃກ້ຄຽງ. ສົ່ງພັດສະດຸໄວ, ປອດໄພ, ລາຄາຍຸດຕິທຳ. Fast, reliable logistics and express delivery service in Laos and border countries.',
  keywords: 'HAL Express, ຮຸ່ງອາລຸນ, ຂົນສົ່ງດ່ວນ, logistics Laos, express delivery Laos, parcel service, ສົ່ງເອກະສານ, ສົ່ງພັດສະດຸ, COD service, ຂົນສົ່ງຊາຍແດນ, Thailand to Laos, China to Laos, Vietnam to Laos, cross border logistics, tracking parcel',
  ogTitle: 'HAL Express - Logistics & Express Parcel Service in Laos',
  ogDescription: 'Fast and reliable logistics service in Laos and border countries. Track your parcels, COD service available.',
  ogImage: '/icons/logo.png',
  twitterCard: 'summary_large_image',
  robots: 'index, follow',
  author: 'HAL Express'
};

export function useSeo(meta?: SeoMeta) {
  const route = useRoute();
  const originalTitle = document.title;
  const metaTags: HTMLMetaElement[] = [];
  const linkTags: HTMLLinkElement[] = [];

  const setTitle = (title: string) => {
    document.title = title;
  };

  const setMetaTag = (name: string, content: string, isProperty = false) => {
    const attribute = isProperty ? 'property' : 'name';
    let tag = document.querySelector(`meta[${attribute}="${name}"]`) as HTMLMetaElement;

    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute(attribute, name);
      document.head.appendChild(tag);
      metaTags.push(tag);
    }

    tag.setAttribute('content', content);
  };

  const setLinkTag = (rel: string, href: string) => {
    let tag = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement;

    if (!tag) {
      tag = document.createElement('link');
      tag.setAttribute('rel', rel);
      document.head.appendChild(tag);
      linkTags.push(tag);
    }

    tag.setAttribute('href', href);
  };

  const setStructuredData = (data: Record<string, any>) => {
    // Remove existing structured data
    const existingScript = document.querySelector('script[type="application/ld+json"]');
    if (existingScript) {
      existingScript.remove();
    }

    // Add new structured data
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(data);
    document.head.appendChild(script);
  };

  const updateSeo = (newMeta?: SeoMeta) => {
    const mergedMeta = { ...defaultSeoConfig, ...meta, ...newMeta };

    // Set title
    if (mergedMeta.title) {
      setTitle(mergedMeta.title);
    }

    // Set basic meta tags
    if (mergedMeta.description) {
      setMetaTag('description', mergedMeta.description);
    }

    if (mergedMeta.keywords) {
      setMetaTag('keywords', mergedMeta.keywords);
    }

    if (mergedMeta.author) {
      setMetaTag('author', mergedMeta.author);
    }

    if (mergedMeta.robots) {
      setMetaTag('robots', mergedMeta.robots);
    }

    // Set Open Graph tags
    if (mergedMeta.ogTitle) {
      setMetaTag('og:title', mergedMeta.ogTitle, true);
    }

    if (mergedMeta.ogDescription) {
      setMetaTag('og:description', mergedMeta.ogDescription, true);
    }

    if (mergedMeta.ogImage) {
      const fullImageUrl = mergedMeta.ogImage.startsWith('http')
        ? mergedMeta.ogImage
        : `${window.location.origin}${mergedMeta.ogImage}`;
      setMetaTag('og:image', fullImageUrl, true);
    }

    if (mergedMeta.ogUrl) {
      setMetaTag('og:url', mergedMeta.ogUrl, true);
    } else {
      setMetaTag('og:url', window.location.href, true);
    }

    setMetaTag('og:type', 'website', true);

    // Set Twitter Card tags
    if (mergedMeta.twitterCard) {
      setMetaTag('twitter:card', mergedMeta.twitterCard);
    }

    if (mergedMeta.twitterTitle || mergedMeta.ogTitle) {
      setMetaTag('twitter:title', mergedMeta.twitterTitle || mergedMeta.ogTitle || '');
    }

    if (mergedMeta.twitterDescription || mergedMeta.ogDescription) {
      setMetaTag('twitter:description', mergedMeta.twitterDescription || mergedMeta.ogDescription || '');
    }

    if (mergedMeta.twitterImage || mergedMeta.ogImage) {
      const twitterImage = mergedMeta.twitterImage || mergedMeta.ogImage || '';
      const fullTwitterImageUrl = twitterImage.startsWith('http')
        ? twitterImage
        : `${window.location.origin}${twitterImage}`;
      setMetaTag('twitter:image', fullTwitterImageUrl);
    }

    // Set canonical URL
    const canonicalUrl = mergedMeta.canonical || window.location.href.split('?')[0];
    setLinkTag('canonical', canonicalUrl);

    // Set structured data
    if (mergedMeta.structuredData) {
      setStructuredData(mergedMeta.structuredData);
    }
  };

  const cleanup = () => {
    // Restore original title
    document.title = originalTitle;

    // Remove meta tags
    metaTags.forEach(tag => tag.remove());
    linkTags.forEach(tag => tag.remove());
  };

  onMounted(() => {
    updateSeo();
  });

  onUnmounted(() => {
    cleanup();
  });

  // Watch for route changes
  watch(() => route.fullPath, () => {
    updateSeo();
  });

  return {
    updateSeo,
    setTitle,
    setMetaTag,
    setStructuredData
  };
}

// Predefined SEO configurations for different pages
export const pageSeoConfig = {
  // Public Pages (No Login Required)
  home: {
    title: 'HAL Express | ຮຸ່ງອາລຸນ ຂົນສົ່ງດ່ວນ - Fast & Reliable Logistics Service in Laos',
    description: 'HAL Express ບໍລິການຂົນສົ່ງດ່ວນທີ່ເຊື່ອຖືໄດ້ໃນລາວ ແລະ ຊາຍແດນປະເທດໃກ້ຄຽງ. ສົ່ງພັດສະດຸໄວ, ປອດໄພ, ລາຄາຍຸດຕິທຳ. Express delivery, parcel tracking, COD service available.',
    keywords: 'HAL Express, ຮຸ່ງອາລຸນ, ຂົນສົ່ງດ່ວນລາວ, logistics Laos, express delivery, parcel service, ສົ່ງພັດສະດຸ, COD service, Vientiane logistics, Laos courier',
    ogTitle: 'HAL Express - Leading Logistics & Express Delivery Service in Laos',
    ogDescription: 'Fast, reliable, and affordable express delivery service across Laos and border countries. Track parcels, COD service, competitive rates.',
    ogImage: '/icons/logo.png',
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "HAL Express",
      "alternateName": "ຮຸ່ງອາລຸນ ຂົນສົ່ງດ່ວນ",
      "url": window.location.origin,
      "logo": `${window.location.origin}/icons/logo.png`,
      "description": "Fast and reliable logistics and express parcel service in Laos",
      "areaServed": ["Laos", "Thailand", "Vietnam"],
      "serviceType": ["Express Delivery", "Parcel Service", "COD Service", "Cross-border Shipping"]
    }
  },

  parcel: {
    title: 'Track Your Parcel - HAL Express | ຕິດຕາມພັດສະດຸ',
    description: 'ຕິດຕາມສະຖານະພັດສະດຸຂອງທ່ານໄດ້ທັນທີ. Track your parcel in real-time with HAL Express. Enter tracking number for instant status updates.',
    keywords: 'track parcel, ຕິດຕາມພັດສະດຸ, parcel tracking Laos, shipment status, delivery tracking, tracking number, ເລກບິນ, where is my parcel',
    ogTitle: 'Track Your Parcel - HAL Express Real-Time Tracking',
    ogDescription: 'Track your parcel delivery status in real-time. Fast and accurate tracking service.',
    ogImage: '/icons/parcel.svg',
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Parcel Tracking",
      "description": "Track your parcel delivery status",
      "provider": {
        "@type": "Organization",
        "name": "HAL Express"
      }
    }
  },

  parcelDetail: {
    title: 'Parcel Details - HAL Express | ລາຍລະອຽດພັດສະດຸ',
    description: 'ເບິ່ງລາຍລະອຽດການຂົນສົ່ງພັດສະດຸຂອງທ່ານ. View detailed tracking information for your parcel delivery.',
    keywords: 'parcel details, ລາຍລະອຽດພັດສະດຸ, tracking details, delivery status, shipment history',
    robots: 'noindex, follow' // Dynamic content, no need to index individual tracking pages
  },

  register: {
    title: 'Register - Create Your Account | HAL Express ສະໝັກສະມາຊິກ',
    description: 'ສະໝັກສະມາຊິກກັບ HAL Express ເພື່ອຮັບສິດທິພິເສດ. Register now for special rates and tracking services.',
    keywords: 'register, ສະໝັກສະມາຊິກ, sign up, create account, HAL Express account, member registration',
    ogTitle: 'Register with HAL Express - Get Special Rates',
    ogDescription: 'Create your HAL Express account for exclusive benefits and tracking services.',
    ogImage: '/icons/logo.png',
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Register",
      "description": "Create a HAL Express account"
    }
  },

  calculateFreight: {
    title: 'Shipping Rate Calculator - HAL Express | ຄິດໄລ່ຄ່າຂົນສົ່ງ',
    description: 'ຄິດໄລ່ຄ່າຂົນສົ່ງພັດສະດຸຂອງທ່ານ. Calculate shipping costs instantly. Get accurate pricing for express delivery in Laos.',
    keywords: 'shipping calculator, ຄິດໄລ່ຄ່າຂົນສົ່ງ, freight calculator, delivery cost, price calculator, shipping rates Laos, ລາຄາຂົນສົ່ງ',
    ogTitle: 'Calculate Your Shipping Cost - HAL Express',
    ogDescription: 'Get instant shipping rate quotes. Calculate delivery costs for parcels across Laos.',
    ogImage: '/icons/calculator.svg',
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Shipping Rate Calculator",
      "applicationCategory": "UtilityApplication",
      "description": "Calculate shipping costs for parcel delivery",
      "offers": {
        "@type": "Offer",
        "category": "Shipping Service"
      }
    }
  },

  branch: {
    title: 'Our Branches & Service Points - HAL Express | ຈຸດບໍລິການ',
    description: 'ຊອກຫາຈຸດບໍລິການ HAL Express ໃກ້ທ່ານ. Find HAL Express branches and service points across Laos. Locations in Vientiane, Luang Prabang, and more.',
    keywords: 'HAL Express branches, ຈຸດບໍລິການ, service points, locations, branch finder, Vientiane office, Laos branches, ສາຂາ HAL',
    ogTitle: 'Find HAL Express Branch Near You',
    ogDescription: 'Locate HAL Express service points across Laos. Visit our branches in major cities.',
    ogImage: '/icons/location.svg',
    structuredData: {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "name": "HAL Express",
      "description": "Express delivery service locations",
      "areaServed": {
        "@type": "Country",
        "name": "Laos"
      }
    }
  },

  aboutUs: {
    title: 'About HAL Express - Leading Logistics Company in Laos | ກ່ຽວກັບພວກເຮົາ',
    description: 'ຮູ້ຈັກກັບ HAL Express - ບໍລິສັດຂົນສົ່ງດ່ວນຊັ້ນນຳໃນລາວ. Learn about HAL Express, the leading logistics and express delivery service in Laos.',
    keywords: 'about HAL Express, ກ່ຽວກັບ, company profile, logistics company Laos, express delivery service, our story, mission vision',
    ogTitle: 'About HAL Express - Your Trusted Logistics Partner',
    ogDescription: 'Leading express delivery service in Laos since [year]. Fast, reliable, and customer-focused.',
    ogImage: '/icons/logo.png',
    structuredData: {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      "mainEntity": {
        "@type": "Organization",
        "name": "HAL Express",
        "description": "Leading logistics and express delivery service in Laos"
      }
    }
  },

  news: {
    title: 'News & Promotions - HAL Express | ຂ່າວສານ ແລະ ໂປຣໂມຊັນ',
    description: 'ອ່ານຂ່າວສານ ແລະ ໂປຣໂມຊັນລ່າສຸດຈາກ HAL Express. Latest news, updates, and promotional offers from HAL Express.',
    keywords: 'HAL Express news, ຂ່າວສານ, promotions, ໂປຣໂມຊັນ, updates, special offers, discounts, logistics news',
    ogTitle: 'Latest News & Promotions - HAL Express',
    ogDescription: 'Stay updated with the latest news and special offers from HAL Express.',
    ogImage: '/icons/logo.png',
    structuredData: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": "News and Promotions",
      "description": "Latest updates from HAL Express"
    }
  },

  promotion: {
    title: 'Special Promotions & Offers - HAL Express | ໂປຣໂມຊັນພິເສດ',
    description: 'ໂປຣໂມຊັນພິເສດຈາກ HAL Express. Check out our latest promotional offers and discounts on express delivery services.',
    keywords: 'promotions, ໂປຣໂມຊັນ, special offers, discounts, deals, shipping discount, delivery promotion',
    ogTitle: 'Special Promotions - Save on Express Delivery',
    ogDescription: 'Exclusive promotional offers on express delivery services. Limited time deals available.',
    ogImage: '/icons/logo.png'
  },

  // Private Pages (Login Required)
  dashboard: {
    title: 'Dashboard - HAL Express | ສະຖິຕິພັດສະດຸ',
    description: 'ເບິ່ງສະຖິຕິພັດສະດຸເຂົ້າ-ອອກ, ຍອດເກັບເງິນ COD, ແລະ ຂໍ້ມູນການຂົນສົ່ງ',
    robots: 'noindex, nofollow' // Private dashboard
  },

  tracking: {
    title: 'Track Your Parcel - HAL Express | ຕິດຕາມພັດສະດຸ',
    description: 'ຕິດຕາມສະຖານະພັດສະດຸຂອງທ່ານ. Track your parcel status in real-time with HAL Express.',
    keywords: 'track parcel, ຕິດຕາມພັດສະດຸ, parcel tracking, shipment status, delivery status',
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Service",
      "serviceType": "Parcel Tracking",
      "provider": {
        "@type": "Organization",
        "name": "HAL Express"
      }
    }
  },

  cod: {
    title: 'COD Service - Cash on Delivery | HAL Express',
    description: 'ບໍລິການເກັບເງິນປາຍທາງ (COD) ທີ່ສະດວກ ແລະ ປອດໄພ. Convenient and secure cash on delivery service.',
    keywords: 'COD, cash on delivery, ເກັບເງິນປາຍທາງ, payment service, online payment',
    structuredData: {
      "@context": "https://schema.org",
      "@type": "PaymentService",
      "serviceType": "Cash on Delivery",
      "provider": {
        "@type": "Organization",
        "name": "HAL Express"
      }
    }
  },

  contact: {
    title: 'Contact Us - HAL Express | ຕິດຕໍ່ພວກເຮົາ',
    description: 'ຕິດຕໍ່ HAL Express ສຳລັບບໍລິການຂົນສົ່ງດ່ວນ. Contact us for logistics and express delivery services.',
    keywords: 'contact, ຕິດຕໍ່, customer service, support, Laos logistics',
    structuredData: {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      "mainEntity": {
        "@type": "Organization",
        "name": "HAL Express"
      }
    }
  }
};

// Main business structured data
export const businessStructuredData = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "HAL Express",
  "alternateName": "ຮຸ່ງອາລຸນ ຂົນສົ່ງດ່ວນ",
  "description": "Fast and reliable logistics and express parcel service in Laos and border countries",
  "url": window.location.origin,
  "logo": `${window.location.origin}/icons/logo.png`,
  "image": `${window.location.origin}/icons/logo.png`,
  "@id": window.location.origin,
  "sameAs": [
    // Add your social media links here
    "https://www.facebook.com/halexpress",
    "https://www.instagram.com/halexpress"
  ],
  "contactPoint": {
    "@type": "ContactPoint",
    "contactType": "Customer Service",
    "areaServed": ["LA", "TH", "VN"],
    "availableLanguage": ["Lao", "English", "Thai"]
  },
  "areaServed": [
    {
      "@type": "Country",
      "name": "Laos"
    },
    {
      "@type": "Country",
      "name": "Thailand"
    },
    {
      "@type": "Country",
      "name": "Vietnam"
    }
  ],
  "serviceType": [
    "Express Delivery",
    "Logistics Service",
    "Parcel Delivery",
    "Cross-border Shipping",
    "COD Service"
  ]
};
