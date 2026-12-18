export const INITIAL_CATEGORIES = [
  {
    id: "meta-ads",
    name: "Meta Ads",
    template: "ads",
    description:
      "Full-funnel customer acquisition, Conversions API (CAPI) signal optimization, and structured creative testing across Facebook & Instagram.",
    order: 1
  },
  {
    id: "google-ads",
    name: "Google Ads",
    template: "ads",
    description:
      "High-intent Search, Standard Shopping, and Performance Max campaigns built to capture demand at profitable unit economics.",
    order: 2
  },
  {
    id: "tiktok-ads",
    name: "TikTok Ads",
    template: "ads",
    description:
      "Native short-form UGC creative systems and Smart+ scaling strategies driving low-CPA purchases, leads, and app installs.",
    order: 3
  },
  {
    id: "social-media",
    name: "Social Media",
    template: "social",
    description:
      "Editorial content calendars, community growth systems, and organic social positioning that turn followers into inbound pipeline.",
    order: 4
  },
  {
    id: "web-development",
    name: "Web Development",
    template: "web",
    description:
      "High-converting Shopify storefronts, corporate WordPress websites, and GoHighLevel (GHL) acquisition landing pages.",
    order: 5
  }
];

function buildNarrative(item) {
  if (item.category === "web-development") {
    return {
      challenge:
        item.challenge ||
        `${item.title} needed a fast, mobile-first ${item.platform} digital flagship tailored for the ${item.niche.toLowerCase()} market—eliminating friction between ad click and conversion.`,
      strategy:
        item.strategy ||
        `Architected a custom ${item.platform} experience with clear visual hierarchy, rapid asset delivery, persuasive product/service storytelling, and streamlined inquiry or checkout flows.`,
      outcome:
        item.outcome ||
        `Launched a conversion-ready ${item.platform} web presence with responsive performance across devices and clean analytics tracking for paid and organic traffic.`
    };
  }
  if (item.category === "social-media") {
    const m0 = item.metrics?.[0];
    const m3 = item.metrics?.[3];
    return {
      challenge:
        item.challenge ||
        `${item.title} sought consistent brand authority and predictable organic lead flow within the competitive ${item.niche.toLowerCase()} sector.`,
      strategy:
        item.strategy ||
        `Implemented a structured pillar-based content system, short-form video hooks, proactive community management, and direct conversion pathways from profile traffic.`,
      outcome:
        item.outcome ||
        `Delivered ${m0 ? `${m0.value} ${m0.label.toLowerCase()}` : "sustained audience expansion"} while generating ${m3 ? `${m3.value} in ${m3.label.toLowerCase()}` : "consistent inbound inquiries"}.`
    };
  }

  const spend = item.metrics?.find((m) => m.label.toLowerCase().includes("budget") || m.label.toLowerCase().includes("spend"))?.value || "";
  const conv = item.metrics?.find((m) => m.label.toLowerCase().includes("conv"))?.value || "";
  const cpa = item.metrics?.find((m) => m.label.toLowerCase().includes("cost"))?.value || "";
  const isLeadGen = (item.badge || "").toLowerCase().includes("lead");

  return {
    challenge:
      item.challenge ||
      `${item.title} (${item.niche}) needed to scale ${isLeadGen ? "qualified lead volume" : "customer acquisition"} efficiently over ${item.duration} without inflating acquisition costs.`,
    strategy:
      item.strategy ||
      `Deployed segmented ${item.platform} campaign architecture combining server-side conversion tracking, iterative creative/hook testing, and bid efficiency guardrails across ${spend} in managed spend.`,
    outcome:
      item.outcome ||
      `Generated ${conv} conversions at an average CPA of ${cpa}, sustaining ${item.badge.startsWith("ROAS") ? `a ${item.badge.replace("ROAS: ", "")} return on ad spend` : "high-intent pipeline velocity"}.`
  };
}

const RAW_CASE_STUDIES = [
  // ==================== META ADS (12) ====================
  {
    id: "meta-technova-solutions",
    category: "meta-ads",
    title: "TechNova Solutions",
    niche: "B2B SaaS",
    platform: "Meta & Google Ads",
    duration: "12 Months",
    badge: "ROAS: 6.8x",
    featured: true,
    summary: "Scaled multi-channel B2B SaaS trial and subscription acquisition across 4.2M+ impressions at a $16.04 blended CPA.",
    metrics: [
      { label: "Ad Spend", value: "$34,500" },
      { label: "Impressions", value: "4.2M+" },
      { label: "Conversions", value: "2,150" },
      { label: "Cost / Conv.", value: "$16.04" }
    ]
  },
  {
    id: "meta-lumina-beauty",
    category: "meta-ads",
    title: "Lumina Beauty",
    niche: "Cosmetics & DTC",
    platform: "Meta & TikTok Ads",
    duration: "8 Months",
    badge: "ROAS: 8.4x",
    featured: true,
    summary: "High-velocity beauty UGC and Advantage+ Shopping architecture generating 14,300 purchases at $5.74 CPA.",
    metrics: [
      { label: "Ad Spend", value: "$82,100" },
      { label: "Impressions", value: "15.6M+" },
      { label: "Conversions", value: "14,300" },
      { label: "Cost / Conv.", value: "$5.74" }
    ]
  },
  {
    id: "meta-horizon-real-estate",
    category: "meta-ads",
    title: "Horizon Real Estate",
    niche: "Real Estate",
    platform: "Meta Ads (Lead Gen)",
    duration: "18 Months",
    badge: "Lead Gen",
    featured: false,
    summary: "Qualified buyer and investor lead generation engine producing 2,450 vetted property leads across an 18-month retainer.",
    metrics: [
      { label: "Ad Spend", value: "$65,200" },
      { label: "Impressions", value: "18M+" },
      { label: "Conversions", value: "2,450 Leads" },
      { label: "Cost / Lead", value: "$26.61" }
    ]
  },
  {
    id: "meta-culinary-crafters",
    category: "meta-ads",
    title: "Culinary Crafters",
    niche: "Food & Beverage",
    platform: "Meta & Google Ads",
    duration: "9 Months",
    badge: "ROAS: 9.5x",
    featured: true,
    summary: "Omnichannel F&B acquisition delivering 12,100 orders at $4.00 CPA and a flagship 9.5x return on ad spend.",
    metrics: [
      { label: "Ad Spend", value: "$48,500" },
      { label: "Impressions", value: "25M+" },
      { label: "Conversions", value: "12,100" },
      { label: "Cost / Conv.", value: "$4.00" }
    ]
  },
  {
    id: "meta-urban-wolfs",
    category: "meta-ads",
    title: "Urban Wolfs",
    niche: "Apparel & Streetwear",
    platform: "Meta & Google Ads",
    duration: "18 Months",
    badge: "ROAS: 7.1x",
    featured: false,
    summary: "Sustained 7.1x ROAS over 1.5 years for a flagship streetwear label with 4,120 direct online orders.",
    metrics: [
      { label: "Ad Spend", value: "PKR 1,845,000" },
      { label: "Impressions", value: "12.4M+" },
      { label: "Conversions", value: "4,120" },
      { label: "Cost / Conv.", value: "PKR 447" }
    ]
  },
  {
    id: "meta-italiano",
    category: "meta-ads",
    title: "Italiano",
    niche: "Menswear & Clothing",
    platform: "Meta & Google Ads",
    duration: "9 Months",
    badge: "ROAS: 5.4x",
    featured: false,
    summary: "Catalog sales and dynamic retargeting funnel driving 1,450 orders across 6.8M+ targeted impressions.",
    metrics: [
      { label: "Ad Spend", value: "PKR 920,500" },
      { label: "Impressions", value: "6.8M+" },
      { label: "Conversions", value: "1,450" },
      { label: "Cost / Conv.", value: "PKR 634" }
    ]
  },
  {
    id: "meta-glamly",
    category: "meta-ads",
    title: "Glamly",
    niche: "Skincare & Beauty",
    platform: "Meta & Google Ads",
    duration: "18 Months",
    badge: "ROAS: 8.9x",
    featured: false,
    summary: "Routine-focused creative angles and high-LTV retention audiences achieving 8.9x ROAS and PKR 328 CPA.",
    metrics: [
      { label: "Ad Spend", value: "PKR 1,250,000" },
      { label: "Impressions", value: "8.1M+" },
      { label: "Conversions", value: "3,800" },
      { label: "Cost / Conv.", value: "PKR 328" }
    ]
  },
  {
    id: "meta-drizzle",
    category: "meta-ads",
    title: "Drizzle",
    niche: "Fashion Accessories",
    platform: "Meta Ads",
    duration: "6 Months",
    badge: "ROAS: 4.2x",
    featured: false,
    summary: "Profitable Meta acquisition launch scaling seasonal accessory drops to 820 purchases in 6 months.",
    metrics: [
      { label: "Ad Spend", value: "PKR 640,000" },
      { label: "Impressions", value: "2.1M+" },
      { label: "Conversions", value: "820" },
      { label: "Cost / Conv.", value: "PKR 780" }
    ]
  },
  {
    id: "meta-ethos",
    category: "meta-ads",
    title: "Ethos",
    niche: "Healthcare & Wellness",
    platform: "Meta Ads",
    duration: "7 Months",
    badge: "ROAS: 2.8x",
    featured: false,
    summary: "Compliance-safe healthcare education hooks acquiring 610 first-time wellness customers on Meta.",
    metrics: [
      { label: "Ad Spend", value: "PKR 890,500" },
      { label: "Impressions", value: "2.5M+" },
      { label: "Conversions", value: "610" },
      { label: "Cost / Conv.", value: "PKR 1,459" }
    ]
  },
  {
    id: "meta-daastan",
    category: "meta-ads",
    title: "Daastan",
    niche: "Apparel & Outerwear",
    platform: "Meta Ads",
    duration: "5 Months",
    badge: "ROAS: 3.9x",
    featured: false,
    summary: "Lean collection launch campaign generating nearly 1M impressions and 315 orders at 3.9x ROAS.",
    metrics: [
      { label: "Ad Spend", value: "PKR 285,000" },
      { label: "Impressions", value: "994K" },
      { label: "Conversions", value: "315" },
      { label: "Cost / Conv.", value: "PKR 904" }
    ]
  },
  {
    id: "meta-7degree",
    category: "meta-ads",
    title: "7Degree",
    niche: "Contemporary Fashion",
    platform: "Meta Ads",
    duration: "10 Months",
    badge: "ROAS: 4.9x",
    featured: false,
    summary: "Consistent 4.9x ROAS across 10 months of full-funnel Meta prospecting and dynamic product retargeting.",
    metrics: [
      { label: "Ad Spend", value: "PKR 950,000" },
      { label: "Impressions", value: "4M+" },
      { label: "Conversions", value: "920" },
      { label: "Cost / Conv.", value: "PKR 1,032" }
    ]
  },
  {
    id: "meta-binarshad-fabrics",
    category: "meta-ads",
    title: "Binarshad Fabrics",
    niche: "Textiles & Unstitched",
    platform: "Meta Ads",
    duration: "12 Months",
    badge: "ROAS: 6.1x",
    featured: false,
    summary: "Year-round textile demand generation scaling past 10M+ impressions and 2,100 purchases at 6.1x ROAS.",
    metrics: [
      { label: "Ad Spend", value: "PKR 1,850,000" },
      { label: "Impressions", value: "10M+" },
      { label: "Conversions", value: "2,100" },
      { label: "Cost / Conv.", value: "PKR 880" }
    ]
  },

  // ==================== GOOGLE ADS (10) ====================
  {
    id: "google-technova-solutions",
    category: "google-ads",
    title: "TechNova Solutions",
    niche: "B2B SaaS",
    platform: "Meta & Google Ads",
    duration: "12 Months",
    badge: "ROAS: 6.8x",
    featured: false,
    summary: "High-intent non-brand Search and competitor capture driving 2,150 conversions at $16.04 CPA.",
    metrics: [
      { label: "Ad Spend", value: "$34,500" },
      { label: "Impressions", value: "4.2M+" },
      { label: "Conversions", value: "2,150" },
      { label: "Cost / Conv.", value: "$16.04" }
    ]
  },
  {
    id: "google-apex-fitness",
    category: "google-ads",
    title: "Apex Fitness",
    niche: "Health & Wellness",
    platform: "Google Ads",
    duration: "6 Months",
    badge: "ROAS: 5.2x",
    featured: true,
    summary: "Search and Performance Max structure delivering 1,850 fitness conversions under $10 CPA.",
    metrics: [
      { label: "Ad Spend", value: "$18,400" },
      { label: "Impressions", value: "2.1M+" },
      { label: "Conversions", value: "1,850" },
      { label: "Cost / Conv.", value: "$9.94" }
    ]
  },
  {
    id: "google-culinary-crafters",
    category: "google-ads",
    title: "Culinary Crafters",
    niche: "Food & Beverage",
    platform: "Meta & Google Ads",
    duration: "9 Months",
    badge: "ROAS: 9.5x",
    featured: false,
    summary: "Shopping and branded/non-branded Search capture pairing with paid social for 9.5x blended ROAS.",
    metrics: [
      { label: "Ad Spend", value: "$48,500" },
      { label: "Impressions", value: "25M+" },
      { label: "Conversions", value: "12,100" },
      { label: "Cost / Conv.", value: "$4.00" }
    ]
  },
  {
    id: "google-kutetailor",
    category: "google-ads",
    title: "Kutetailor",
    niche: "B2B Custom Apparel Supplier",
    platform: "Google Ads (Lead Gen)",
    duration: "12 Months",
    badge: "Lead Gen",
    featured: true,
    summary: "Global B2B wholesale search acquisition generating 1,840 commercial tailoring inquiries at $25.65 CPL.",
    metrics: [
      { label: "Ad Spend", value: "$47,200" },
      { label: "Impressions", value: "215K" },
      { label: "Conversions", value: "1,840 Leads" },
      { label: "Cost / Lead", value: "$25.65" }
    ]
  },
  {
    id: "google-ahluwalia-law",
    category: "google-ads",
    title: "Ahluwalia Law",
    niche: "Legal Services",
    platform: "Google Ads (Lead Gen)",
    duration: "12 Months",
    badge: "Lead Gen",
    featured: false,
    summary: "Precision legal-intent keyword architecture producing 845 qualified consultation leads at $33.72 CPL.",
    metrics: [
      { label: "Ad Spend", value: "$28,500" },
      { label: "Impressions", value: "142K" },
      { label: "Conversions", value: "845 Leads" },
      { label: "Cost / Lead", value: "$33.72" }
    ]
  },
  {
    id: "google-urban-wolfs",
    category: "google-ads",
    title: "Urban Wolfs",
    niche: "Apparel & Streetwear",
    platform: "Meta & Google Ads",
    duration: "18 Months",
    badge: "ROAS: 7.1x",
    featured: false,
    summary: "Google Shopping & Search demand capture reinforcing social traffic for 4,120 purchases at 7.1x ROAS.",
    metrics: [
      { label: "Ad Spend", value: "PKR 1,845,000" },
      { label: "Impressions", value: "12.4M+" },
      { label: "Conversions", value: "4,120" },
      { label: "Cost / Conv.", value: "PKR 447" }
    ]
  },
  {
    id: "google-italiano",
    category: "google-ads",
    title: "Italiano",
    niche: "Menswear & Clothing",
    platform: "Meta & Google Ads",
    duration: "9 Months",
    badge: "ROAS: 5.4x",
    featured: false,
    summary: "Merchant Center feed optimization and Shopping bid segmentation sustaining 5.4x ROAS.",
    metrics: [
      { label: "Ad Spend", value: "PKR 920,500" },
      { label: "Impressions", value: "6.8M+" },
      { label: "Conversions", value: "1,450" },
      { label: "Cost / Conv.", value: "PKR 634" }
    ]
  },
  {
    id: "google-glamly",
    category: "google-ads",
    title: "Glamly",
    niche: "Skincare & Beauty",
    platform: "Meta & Google Ads",
    duration: "18 Months",
    badge: "ROAS: 8.9x",
    featured: false,
    summary: "High-converting skincare search terms and PMax asset groups generating 3,800 orders at PKR 328 CPA.",
    metrics: [
      { label: "Ad Spend", value: "PKR 1,250,000" },
      { label: "Impressions", value: "8.1M+" },
      { label: "Conversions", value: "3,800" },
      { label: "Cost / Conv.", value: "PKR 328" }
    ]
  },
  {
    id: "google-little-learners",
    category: "google-ads",
    title: "Little Learners",
    niche: "Education & Early Learning",
    platform: "Google Ads",
    duration: "12 Months",
    badge: "Lead Gen",
    featured: false,
    summary: "Tripled qualified parent inquiry flow with 820 verified leads across 450K+ search impressions.",
    metrics: [
      { label: "Ad Spend", value: "PKR 640,000" },
      { label: "Impressions", value: "450K+" },
      { label: "Conversions", value: "820 Leads" },
      { label: "Cost / Lead", value: "PKR 780" }
    ]
  },
  {
    id: "google-deeds",
    category: "google-ads",
    title: "Deeds",
    niche: "Apparel & Clothing",
    platform: "Google Shopping",
    duration: "8 Months",
    badge: "ROAS: 5.5x",
    featured: false,
    summary: "Dedicated Google Shopping feed restructuring yielding 480 orders and 5.5x return on ad spend.",
    metrics: [
      { label: "Ad Spend", value: "PKR 540,000" },
      { label: "Impressions", value: "1.5M+" },
      { label: "Conversions", value: "480" },
      { label: "Cost / Conv.", value: "PKR 1,125" }
    ]
  },

  // ==================== TIKTOK ADS (15) ====================
  {
    id: "tiktok-zenith-tech",
    category: "tiktok-ads",
    title: "Zenith Tech",
    niche: "Consumer Electronics",
    platform: "TikTok Ads (Purchases)",
    duration: "6 Months",
    badge: "ROAS: 7.5x",
    featured: false,
    summary: "Product-demo short-form hooks driving 8,400 electronics orders at $4.90 CPA across 18M+ impressions.",
    metrics: [
      { label: "Ad Spend", value: "$41,200" },
      { label: "Impressions", value: "18M+" },
      { label: "Conversions", value: "8,400" },
      { label: "Cost / Conv.", value: "$4.90" }
    ]
  },
  {
    id: "tiktok-glowup-cosmetics",
    category: "tiktok-ads",
    title: "GlowUp Cosmetics",
    niche: "Beauty & Cosmetics",
    platform: "TikTok Ads (Purchases)",
    duration: "12 Months",
    badge: "ROAS: 9.2x",
    featured: true,
    summary: "Creator Spark Ads and creator-whitelisting pipeline scaling to 42M+ impressions and 21,500 orders at 9.2x ROAS.",
    metrics: [
      { label: "Ad Spend", value: "$95,000" },
      { label: "Impressions", value: "42M+" },
      { label: "Conversions", value: "21,500" },
      { label: "Cost / Conv.", value: "$4.41" }
    ]
  },
  {
    id: "tiktok-swift-gear",
    category: "tiktok-ads",
    title: "Swift Gear",
    niche: "Sports Apparel",
    platform: "TikTok Ads (Purchases)",
    duration: "9 Months",
    badge: "ROAS: 6.8x",
    featured: false,
    summary: "Athletic creator creatives converting 14,200 purchases at $4.42 CPA across 25M+ video views.",
    metrics: [
      { label: "Ad Spend", value: "$62,800" },
      { label: "Impressions", value: "25M+" },
      { label: "Conversions", value: "14,200" },
      { label: "Cost / Conv.", value: "$4.42" }
    ]
  },
  {
    id: "tiktok-wanderlust-travel",
    category: "tiktok-ads",
    title: "Wanderlust Travel",
    niche: "Travel & Tourism",
    platform: "TikTok Ads (Lead Gen)",
    duration: "5 Months",
    badge: "Lead Gen",
    featured: false,
    summary: "Destination storytelling ads capturing 3,200 travel booking inquiries at $5.78 CPL.",
    metrics: [
      { label: "Ad Spend", value: "$18,500" },
      { label: "Impressions", value: "10M+" },
      { label: "Conversions", value: "3,200 Leads" },
      { label: "Cost / Lead", value: "$5.78" }
    ]
  },
  {
    id: "tiktok-bytebites",
    category: "tiktok-ads",
    title: "ByteBites",
    niche: "Food Delivery App",
    platform: "TikTok Ads (App Installs)",
    duration: "8 Months",
    badge: "ROAS: 8.8x",
    featured: true,
    summary: "App-install and in-app order optimization acquiring 38,000 installs at $1.94 CPI with 8.8x return.",
    metrics: [
      { label: "Ad Spend", value: "$74,000" },
      { label: "Impressions", value: "40M+" },
      { label: "Conversions", value: "38,000 Installs" },
      { label: "Cost / Install", value: "$1.94" }
    ]
  },
  {
    id: "tiktok-bin-arshad",
    category: "tiktok-ads",
    title: "Bin Arshad",
    niche: "Clothing & Textiles",
    platform: "TikTok Ads (Purchases)",
    duration: "Mar 2024 – Feb 2026",
    badge: "ROAS: 8.1x",
    featured: false,
    summary: "Long-term TikTok commerce engine generating 2,150 purchases at PKR 393 CPA and 8.1x ROAS.",
    metrics: [
      { label: "Ad Spend", value: "PKR 845,000" },
      { label: "Impressions", value: "5.2M+" },
      { label: "Conversions", value: "2,150" },
      { label: "Cost / Conv.", value: "PKR 393" }
    ]
  },
  {
    id: "tiktok-wearup",
    category: "tiktok-ads",
    title: "Wearup",
    niche: "Apparel",
    platform: "TikTok Ads (Purchases)",
    duration: "Aug 2024 – Feb 2026",
    badge: "ROAS: 6.5x",
    featured: false,
    summary: "9.8M+ impressions and 3,420 apparel orders acquired at an ultra-efficient PKR 362 CPA.",
    metrics: [
      { label: "Ad Spend", value: "PKR 1,240,000" },
      { label: "Impressions", value: "9.8M+" },
      { label: "Conversions", value: "3,420" },
      { label: "Cost / Conv.", value: "PKR 362" }
    ]
  },
  {
    id: "tiktok-drizzle",
    category: "tiktok-ads",
    title: "Drizzle",
    niche: "Apparel & Fashion",
    platform: "TikTok Ads (Purchases)",
    duration: "May 2025 – Feb 2026",
    badge: "ROAS: 7.9x",
    featured: false,
    summary: "Rapid TikTok creative iteration scaling Drizzle to 2,850 purchases at 7.9x ROAS.",
    metrics: [
      { label: "Ad Spend", value: "PKR 980,000" },
      { label: "Impressions", value: "7.5M+" },
      { label: "Conversions", value: "2,850" },
      { label: "Cost / Conv.", value: "PKR 343" }
    ]
  },
  {
    id: "tiktok-venari",
    category: "tiktok-ads",
    title: "Venari",
    niche: "Apparel",
    platform: "TikTok Ads (Purchases)",
    duration: "May 2024 – Feb 2026",
    badge: "ROAS: 5.8x",
    featured: false,
    summary: "Multi-season scaling across PKR 2.15M spend delivering 18.4M+ impressions and 4,120 purchases.",
    metrics: [
      { label: "Ad Spend", value: "PKR 2,150,000" },
      { label: "Impressions", value: "18.4M+" },
      { label: "Conversions", value: "4,120" },
      { label: "Cost / Conv.", value: "PKR 521" }
    ]
  },
  {
    id: "tiktok-little-learners",
    category: "tiktok-ads",
    title: "Little Learners",
    niche: "Kids E-Commerce & Apparel",
    platform: "TikTok Ads (Purchases)",
    duration: "Dec 2024 – Jan 2026",
    badge: "ROAS: 4.9x",
    featured: false,
    summary: "Parent-targeted short-form product demonstrations converting 310 orders at PKR 467 CPA.",
    metrics: [
      { label: "Ad Spend", value: "PKR 145,000" },
      { label: "Impressions", value: "914,346" },
      { label: "Conversions", value: "310" },
      { label: "Cost / Conv.", value: "PKR 467" }
    ]
  },
  {
    id: "tiktok-daastan",
    category: "tiktok-ads",
    title: "Daastan",
    niche: "Apparel & Streetwear",
    platform: "TikTok Ads (Purchases)",
    duration: "Sep 2024 – Feb 2026",
    badge: "ROAS: 5.2x",
    featured: false,
    summary: "Winter and seasonal drop campaigns generating 2.25M impressions and 480 orders at 5.2x ROAS.",
    metrics: [
      { label: "Ad Spend", value: "PKR 320,000" },
      { label: "Impressions", value: "2,251,540" },
      { label: "Conversions", value: "480" },
      { label: "Cost / Conv.", value: "PKR 666" }
    ]
  },
  {
    id: "tiktok-deeds",
    category: "tiktok-ads",
    title: "Deeds",
    niche: "Apparel",
    platform: "TikTok Ads (Purchases)",
    duration: "Aug 2025 – Feb 2026",
    badge: "ROAS: 7.4x",
    featured: false,
    summary: "High-converting lookbook hooks driving 920 online orders and 7.4x ROAS over 6 months.",
    metrics: [
      { label: "Ad Spend", value: "PKR 510,000" },
      { label: "Impressions", value: "3,662,036" },
      { label: "Conversions", value: "920" },
      { label: "Cost / Conv.", value: "PKR 554" }
    ]
  },
  {
    id: "tiktok-ethos",
    category: "tiktok-ads",
    title: "Ethos",
    niche: "Healthcare & Wellness",
    platform: "TikTok Ads (Purchases)",
    duration: "Aug 2025 – Feb 2026",
    badge: "ROAS: 1.3x",
    featured: false,
    summary: "Top-of-funnel awareness and new customer acquisition reaching 6.18M impressions and 680 first-time buyers.",
    metrics: [
      { label: "Ad Spend", value: "PKR 840,000" },
      { label: "Impressions", value: "6,183,388" },
      { label: "Conversions", value: "680" },
      { label: "Cost / Conv.", value: "PKR 1,235" }
    ]
  },
  {
    id: "tiktok-urban-wolf",
    category: "tiktok-ads",
    title: "Urban Wolf",
    niche: "Apparel & Streetwear",
    platform: "TikTok Ads (Purchases)",
    duration: "May 2025 – Feb 2026",
    badge: "ROAS: 7.2x",
    featured: false,
    summary: "8.21M impressions and 2,540 purchases delivered at a category-leading PKR 283 CPA.",
    metrics: [
      { label: "Ad Spend", value: "PKR 720,000" },
      { label: "Impressions", value: "8,211,855" },
      { label: "Conversions", value: "2,540" },
      { label: "Cost / Conv.", value: "PKR 283" }
    ]
  },
  {
    id: "tiktok-zero-degree",
    category: "tiktok-ads",
    title: "Zero Degree",
    niche: "Apparel",
    platform: "TikTok Ads (Purchases)",
    duration: "Sep 2025 – Feb 2026",
    badge: "ROAS: 9.8x",
    featured: true,
    summary: "Flagship TikTok scaling engagement: 52.28M impressions and 6,200 orders at a record 9.8x ROAS.",
    metrics: [
      { label: "Ad Spend", value: "PKR 2,850,000" },
      { label: "Impressions", value: "52,284,248" },
      { label: "Conversions", value: "6,200" },
      { label: "Cost / Conv.", value: "PKR 459" }
    ]
  },

  // ==================== SOCIAL MEDIA (3) ====================
  {
    id: "social-jj-electrics",
    category: "social-media",
    title: "J&J Electrics",
    niche: "Electrical Services (UK)",
    platform: "Organic Social & Community",
    duration: "Ongoing Retainer",
    badge: "+350% Growth",
    featured: true,
    liveUrl: "https://jandjelectrics.co.uk/",
    summary: "Transformed a UK electrical contractor's social channels into an authority hub generating 50+ monthly service inquiries.",
    metrics: [
      { label: "Audience Growth", value: "+350%" },
      { label: "Monthly Reach", value: "80K+" },
      { label: "Engagement Rate", value: "4.8%" },
      { label: "Lead Inquiries", value: "50+/month" }
    ]
  },
  {
    id: "social-almafraa",
    category: "social-media",
    title: "Almafraa",
    niche: "Hospitality & Dining (Qatar)",
    platform: "Instagram, TikTok & Meta",
    duration: "Ongoing Retainer",
    badge: "+500% Followers",
    featured: false,
    liveUrl: "http://almafraa.qa",
    summary: "Grew regional brand visibility past 1.2M+ impressions with a 6.2% engagement rate and steady weekly bookings.",
    metrics: [
      { label: "Follower Increase", value: "+500%" },
      { label: "Total Impressions", value: "1.2M+" },
      { label: "Engagement Rate", value: "6.2%" },
      { label: "Weekly Bookings", value: "Avg. 25/week" }
    ]
  },
  {
    id: "social-stark-general-trading",
    category: "social-media",
    title: "Stark General Trading",
    niche: "B2B General Trading (Qatar)",
    platform: "LinkedIn & Corporate Social",
    duration: "Ongoing Retainer",
    badge: "80/mo Leads",
    featured: false,
    liveUrl: "https://stark-qa.com/",
    summary: "Built a 15K+ B2B community with consistent corporate storytelling driving 80+ monthly inbound commercial leads.",
    metrics: [
      { label: "Brand Mentions", value: "+200%" },
      { label: "Community Size", value: "15K+" },
      { label: "Engagement Rate", value: "5.5%" },
      { label: "Inbound Leads", value: "Avg. 80/month" }
    ]
  },

  // ==================== WEB DEVELOPMENT (18) ====================
  {
    id: "web-true-sales-marketing",
    category: "web-development",
    title: "True Sales Marketing",
    niche: "Marketing Agency",
    platform: "WordPress",
    duration: "Full Build",
    badge: "WordPress",
    featured: true,
    liveUrl: "https://truesalesmarketing.com/",
    imageUrl: "/images/projects/truesales.jpg",
    summary: "A comprehensive executive B2B digital marketing agency platform structured around pipeline case studies and consultation booking.",
    metrics: [
      { label: "Platform", value: "WordPress" },
      { label: "Focus", value: "B2B Lead Capture" }
    ]
  },
  {
    id: "web-skinsync-ai",
    category: "web-development",
    title: "SkinSync AI",
    niche: "AI & Skincare",
    platform: "WordPress",
    duration: "Full Web App",
    badge: "AI Web App",
    featured: true,
    liveUrl: "https://skinsyncapp.ai/",
    imageUrl: "/images/projects/skinsync.jpg",
    summary: "AI-powered dermatology and personalized skincare recommendation application with guided diagnostic flows.",
    metrics: [
      { label: "Platform", value: "WordPress + AI" },
      { label: "Focus", value: "Interactive Diagnostics" }
    ]
  },
  {
    id: "web-drizzle-pk",
    category: "web-development",
    title: "Drizzle PK",
    niche: "Clothing Store",
    platform: "Shopify",
    duration: "Storefront & CRO",
    badge: "Shopify",
    featured: true,
    liveUrl: "https://drizzle.pk/",
    imageUrl: "https://s.wordpress.com/mshots/v1/https%3A%2F%2Fdrizzle.pk%2F?w=800&h=600",
    summary: "A sleek, mobile-optimized Shopify storefront for a fashion-forward apparel brand lifting conversion rate by 40% post-launch.",
    metrics: [
      { label: "Platform", value: "Shopify" },
      { label: "CVR Lift", value: "+40%" }
    ]
  },
  {
    id: "web-mango-and-marmalade",
    category: "web-development",
    title: "Mango and Marmalade",
    niche: "Kids Books Brand",
    platform: "WordPress",
    duration: "Landing Page",
    badge: "WordPress",
    featured: false,
    liveUrl: "https://mangoandmarmaladestories.com/landing-page/",
    imageUrl: "/images/projects/mango-marmalade.jpg",
    summary: "A whimsical, illustrated story-driven landing page engineered to showcase and sell a children's book collection.",
    metrics: [
      { label: "Platform", value: "WordPress" },
      { label: "Focus", value: "Direct Book Sales" }
    ]
  },
  {
    id: "web-invotech-corporation",
    category: "web-development",
    title: "Invotech Corporation",
    niche: "Beauty & Barber Kits",
    platform: "WordPress",
    duration: "B2B Catalog",
    badge: "WordPress",
    featured: false,
    liveUrl: "http://invotechcorporation.com/",
    imageUrl: "/images/projects/invotech.svg",
    summary: "A B2B export catalog website showcasing precision stainless-steel beauty, surgical, and barber instruments.",
    metrics: [
      { label: "Platform", value: "WordPress" },
      { label: "Focus", value: "Wholesale RFQ" }
    ]
  },
  {
    id: "web-almafraa",
    category: "web-development",
    title: "Almafraa",
    niche: "Restaurant & Hospitality",
    platform: "WordPress",
    duration: "Website & Booking",
    badge: "WordPress",
    featured: false,
    liveUrl: "http://almafraa.qa/",
    imageUrl: "https://s.wordpress.com/mshots/v1/http%3A%2F%2Falmafraa.qa%2F?w=800&h=600",
    summary: "A rich culinary digital experience featuring interactive menus, visual galleries, and seamless online table reservations.",
    metrics: [
      { label: "Platform", value: "WordPress" },
      { label: "Focus", value: "Online Reservations" }
    ]
  },
  {
    id: "web-jj-electrics-uk",
    category: "web-development",
    title: "J&J Electrics UK",
    niche: "Electrical Contractor",
    platform: "WordPress",
    duration: "Lead-Gen Website",
    badge: "WordPress",
    featured: false,
    liveUrl: "https://jandjelectrics.co.uk/",
    imageUrl: "https://s.wordpress.com/mshots/v1/https%3A%2F%2Fjandjelectrics.co.uk%2F?w=800&h=600",
    summary: "A high-trust UK electrical services site engineered for local SEO visibility and rapid quote generation.",
    metrics: [
      { label: "Platform", value: "WordPress" },
      { label: "Region", value: "United Kingdom" }
    ]
  },
  {
    id: "web-national-house-removals",
    category: "web-development",
    title: "National House Removals",
    niche: "Removals Company",
    platform: "WordPress",
    duration: "Lead-Gen Website",
    badge: "WordPress",
    featured: false,
    liveUrl: "https://nationalhouseremovals.co.uk/",
    imageUrl: "https://s.wordpress.com/mshots/v1/https%3A%2F%2Fnationalhouseremovals.co.uk%2F?w=800&h=600",
    summary: "A conversion-focused website for a UK house removal specialist optimized for local search and instant moving quotes.",
    metrics: [
      { label: "Platform", value: "WordPress" },
      { label: "Region", value: "United Kingdom" }
    ]
  },
  {
    id: "web-movers-for-move",
    category: "web-development",
    title: "Movers For Move",
    niche: "Removals Company",
    platform: "WordPress",
    duration: "Lead-Gen Website",
    badge: "WordPress",
    featured: false,
    liveUrl: "https://moversformove.co.uk/",
    imageUrl: "https://s.wordpress.com/mshots/v1/https%3A%2F%2Fmoversformove.co.uk%2F?w=800&h=600",
    summary: "A clean service architecture for a UK moving company built around trust signals and multi-step quote capture.",
    metrics: [
      { label: "Platform", value: "WordPress" },
      { label: "Region", value: "United Kingdom" }
    ]
  },
  {
    id: "web-stark-qa",
    category: "web-development",
    title: "Stark QA",
    niche: "Electrical & Trading",
    platform: "WordPress",
    duration: "Corporate Site",
    badge: "WordPress",
    featured: false,
    liveUrl: "https://stark-qa.com/",
    imageUrl: "/images/projects/stark-qa.svg",
    summary: "A robust corporate digital presence for an industrial electrical and trading enterprise emphasizing safety and compliance.",
    metrics: [
      { label: "Platform", value: "WordPress" },
      { label: "Region", value: "Qatar" }
    ]
  },
  {
    id: "web-little-learners",
    category: "web-development",
    title: "Little Learners",
    niche: "Kids Toys Store",
    platform: "Shopify",
    duration: "E-Commerce Build",
    badge: "Shopify",
    featured: false,
    liveUrl: "https://littlelearnerspk.com/",
    imageUrl: "https://s.wordpress.com/mshots/v1/https%3A%2F%2Flittlelearnerspk.com%2F?w=800&h=600",
    summary: "A joyful, parent-friendly Shopify storefront for educational children's toys and Montessori learning kits.",
    metrics: [
      { label: "Platform", value: "Shopify" },
      { label: "Focus", value: "D2C E-Commerce" }
    ]
  },
  {
    id: "web-ethos-wellness",
    category: "web-development",
    title: "Ethos Wellness",
    niche: "Healthcare Store",
    platform: "Shopify",
    duration: "E-Commerce Build",
    badge: "Shopify",
    featured: false,
    liveUrl: "https://ethoswellness.pk/",
    imageUrl: "https://s.wordpress.com/mshots/v1/https%3A%2F%2Fethoswellness.pk%2F?w=800&h=600",
    summary: "A clinical, high-credibility Shopify store for nutraceutical and wellness formulations with clear ingredient education.",
    metrics: [
      { label: "Platform", value: "Shopify" },
      { label: "Focus", value: "Health & Supplements" }
    ]
  },
  {
    id: "web-beach-hard",
    category: "web-development",
    title: "Beach Hard",
    niche: "Activewear & Apparel",
    platform: "Shopify",
    duration: "E-Commerce Build",
    badge: "Shopify",
    featured: false,
    liveUrl: "https://beachhard.com/",
    imageUrl: "https://s.wordpress.com/mshots/v1/https%3A%2F%2Fbeachhard.com%2F?w=800&h=600",
    summary: "An energetic, bold international Shopify storefront for a beach lifestyle and performance fitness apparel label.",
    metrics: [
      { label: "Platform", value: "Shopify" },
      { label: "Focus", value: "Global DTC" }
    ]
  },
  {
    id: "web-wearup-uk",
    category: "web-development",
    title: "Wearup UK",
    niche: "Clothing Store",
    platform: "Shopify",
    duration: "E-Commerce Build",
    badge: "Shopify",
    featured: false,
    liveUrl: "https://wearupstore.com/",
    imageUrl: "/images/projects/wearup-uk.svg",
    summary: "A contemporary UK fashion e-commerce platform designed for effortless collection browsing and mobile checkout.",
    metrics: [
      { label: "Platform", value: "Shopify" },
      { label: "Region", value: "United Kingdom" }
    ]
  },
  {
    id: "web-ark-enterprises",
    category: "web-development",
    title: "ARK Enterprises",
    niche: "International Exports",
    platform: "WordPress",
    duration: "Corporate Portal",
    badge: "WordPress",
    featured: false,
    liveUrl: "https://arkexporters.com/",
    imageUrl: "https://s.wordpress.com/mshots/v1/https%3A%2F%2Farkexporters.com%2F?w=800&h=600",
    summary: "A corporate trade and international export portal structured for global procurement buyers and SEO authority.",
    metrics: [
      { label: "Platform", value: "WordPress" },
      { label: "Focus", value: "Global B2B Trade" }
    ]
  },
  {
    id: "web-daastan-official",
    category: "web-development",
    title: "Daastan Official",
    niche: "Clothing Store",
    platform: "Shopify",
    duration: "E-Commerce Build",
    badge: "Shopify",
    featured: false,
    liveUrl: "https://daastanofficial.com/",
    imageUrl: "https://s.wordpress.com/mshots/v1/https%3A%2F%2Fdaastanofficial.com%2F?w=800&h=600",
    summary: "A bold streetwear Shopify storefront showcasing seasonal drops, high-impact editorial imagery, and fast COD/card checkout.",
    metrics: [
      { label: "Platform", value: "Shopify" },
      { label: "Focus", value: "Streetwear DTC" }
    ]
  },
  {
    id: "web-abreen-pk",
    category: "web-development",
    title: "Abreen PK",
    niche: "Eastern & Luxury Apparel",
    platform: "Shopify",
    duration: "E-Commerce Build",
    badge: "Shopify",
    featured: false,
    liveUrl: "https://abreen.pk/",
    imageUrl: "https://s.wordpress.com/mshots/v1/https%3A%2F%2Fabreen.pk%2F?w=800&h=600",
    summary: "An editorial luxury Shopify store specializing in contemporary and traditional Pakistani unstitched & pret collections.",
    metrics: [
      { label: "Platform", value: "Shopify" },
      { label: "Focus", value: "Luxury Fashion" }
    ]
  },
  {
    id: "web-appnector-crm",
    category: "web-development",
    title: "Appnector CRM",
    niche: "SaaS & Marketing Funnel",
    platform: "GHL",
    duration: "Funnel & Automation",
    badge: "GoHighLevel",
    featured: true,
    liveUrl: "https://marketingcrm.appnector.com/landing-page-1330",
    imageUrl: "https://s.wordpress.com/mshots/v1/https%3A%2F%2Fmarketingcrm.appnector.com%2Flanding-page-1330?w=800&h=600",
    summary: "A high-converting GoHighLevel acquisition funnel engineered to pre-qualify leads and book SaaS CRM demos on autopilot.",
    metrics: [
      { label: "Platform", value: "GoHighLevel" },
      { label: "Focus", value: "Funnel Conversion" }
    ]
  }
];

export const INITIAL_CASE_STUDIES = RAW_CASE_STUDIES.map((item, idx) => ({
  ...item,
  ...buildNarrative(item),
  liveUrl: item.liveUrl || "",
  imageUrl: item.imageUrl || "",
  order: idx + 1,
  createdAt: "2026-01-15T09:00:00.000Z",
  updatedAt: "2026-12-18T09:00:00.000Z"
}));
