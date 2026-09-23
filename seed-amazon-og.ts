import { db } from './src/db/index.ts';
import { categories, products, variants, reviews } from './src/db/schema.ts';
import { eq } from 'drizzle-orm';

async function seedAmazonOG() {
  console.log('Seeding Amazon OG Categories & Products...');

  // 1. Ensure categories exist
  const existingCats = await db.select().from(categories);
  const catMap = new Map(existingCats.map((c) => [c.slug, c.id]));

  if (!catMap.has('amazon-devices')) {
    const inserted = await db.insert(categories).values({
      slug: 'amazon-devices',
      name: 'Amazon Devices & Alexa',
      description: 'Echo smart speakers, Fire TV sticks, Kindle e-readers, and smart displays',
      icon: 'Speaker',
      image: 'https://images.unsplash.com/photo-1543512214-318c7553f230?w=600&auto=format&fit=crop&q=80',
    }).returning();
    catMap.set('amazon-devices', inserted[0].id);
  }

  if (!catMap.has('amazon-basics')) {
    const inserted = await db.insert(categories).values({
      slug: 'amazon-basics',
      name: 'Amazon Basics & Daily',
      description: 'Reliable everyday essentials, fast-charging cables, kettles, and ergonomics',
      icon: 'PackageCheck',
      image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
    }).returning();
    catMap.set('amazon-basics', inserted[0].id);
  }

  console.log('Categories ready:', Array.from(catMap.entries()));

  const amazonProducts = [
    {
      title: 'All-new Echo Dot (5th Gen) | Smart speaker with bigger sound, motion detection, and Alexa (Black)',
      slug: 'amazon-echo-dot-5th-gen',
      brand: 'Amazon',
      categoryId: catMap.get('amazon-devices') || catMap.get('electronics')!,
      description: 'Our best-sounding Echo Dot yet: enjoy clearer vocals and deeper bass in any room. Ask Alexa for English or Hindi music, control compatible smart lights and plugs, or set timers with hands-free convenience. Features built-in temperature sensor and motion detection for ambient smart automation.',
      mrpPaise: 549900,
      pricePaise: 449900,
      gstRate: 18,
      rating: 4.6,
      reviewCount: 88430,
      isFeatured: true,
      isFlashSale: true,
      stock: 45,
      images: [
        'https://images.unsplash.com/photo-1543512214-318c7553f230?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1589003077984-894e133dabab?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1518444065439-e933c06ce9cd?w=800&auto=format&fit=crop&q=80',
      ],
      features: [
        'Bigger, more vibrant sound with deeper bass and clear vocals',
        'Built-in motion detection & indoor temperature sensor',
        'Hands-free Alexa in both English and Hindi',
        'Smart home voice control for lights, ACs, TVs & plugs',
        'Microphone Off button with multiple layers of privacy controls',
      ],
      variantsList: [
        { sku: 'echo-dot-5-blk', color: 'Charcoal Black', colorHex: '#222222', pricePaise: 449900, mrpPaise: 549900, stock: 25 },
        { sku: 'echo-dot-5-wht', color: 'Glacier White', colorHex: '#F5F5F7', pricePaise: 449900, mrpPaise: 549900, stock: 15 },
        { sku: 'echo-dot-5-blu', color: 'Deep Sea Blue', colorHex: '#1E3A5F', pricePaise: 449900, mrpPaise: 549900, stock: 5 },
      ],
    },
    {
      title: 'Amazon Fire TV Stick 4K (2nd Gen) streaming device with Alexa Voice Remote | Dolby Vision & Atmos',
      slug: 'amazon-fire-tv-stick-4k',
      brand: 'Amazon',
      categoryId: catMap.get('amazon-devices') || catMap.get('electronics')!,
      description: 'Elevate your entertainment with the next generation of our best-selling 4K streaming stick. Watch in vibrant 4K Ultra HD with support for Dolby Vision, HDR10+, and immersive Dolby Atmos audio. Powered by Wi-Fi 6 for ultra-smooth 4K streaming even with multiple devices connected.',
      mrpPaise: 599900,
      pricePaise: 399900,
      gstRate: 18,
      rating: 4.7,
      reviewCount: 124190,
      isFeatured: true,
      isFlashSale: true,
      stock: 60,
      images: [
        'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1461151304267-38535e780c79?w=800&auto=format&fit=crop&q=80',
      ],
      features: [
        'Cinematic 4K Ultra HD streaming at up to 60fps',
        'Support for Dolby Vision, HDR, HDR10+, and Dolby Atmos audio',
        'Next-gen Wi-Fi 6 support for zero-buffering playback',
        'Alexa Voice Remote with dedicated TV power and volume buttons',
        'Access thousands of movies & series on Prime Video, Netflix, Disney+ Hotstar, JioCinema',
      ],
      variantsList: [
        { sku: 'firetv-4k-gen2', size: 'Standard 4K (Wi-Fi 6)', pricePaise: 399900, mrpPaise: 599900, stock: 40 },
        { sku: 'firetv-4k-max', size: '4K Max (Ambient Experience)', pricePaise: 649900, mrpPaise: 799900, stock: 20 },
      ],
    },
    {
      title: 'Amazon Kindle Paperwhite (16 GB) – 6.8" glare-free display with adjustable warm light & IPX8 waterproof',
      slug: 'amazon-kindle-paperwhite-16gb',
      brand: 'Amazon',
      categoryId: catMap.get('amazon-devices') || catMap.get('electronics')!,
      description: 'Now with a larger 6.8" 300 ppi glare-free display, thinner borders, adjustable warm light, and up to 10 weeks of battery life. Built to withstand accidental immersion in water (IPX8 rated), so you are good to read from the beach to the bath. A single USB-C charge lasts up to 10 weeks.',
      mrpPaise: 1499900,
      pricePaise: 1399900,
      gstRate: 18,
      rating: 4.8,
      reviewCount: 34120,
      isFeatured: true,
      isFlashSale: false,
      stock: 18,
      images: [
        'https://images.unsplash.com/photo-1592496001020-d31bd830651f?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80',
      ],
      features: [
        '6.8-inch glare-free 300 ppi display reads like real paper even in direct sunlight',
        'Adjustable warm light shifts screen shade from white to amber for nighttime reading',
        'Up to 10 weeks of battery life on a single USB-C charge',
        'IPX8 waterproof rated for relaxed poolside or bathtub reading',
        'Holds thousands of titles with 16 GB high-capacity storage',
      ],
      variantsList: [
        { sku: 'kindle-pw-16-blk', color: 'Black (16 GB)', colorHex: '#1A1A1A', pricePaise: 1399900, mrpPaise: 1499900, stock: 12 },
        { sku: 'kindle-pw-16-grn', color: 'Agave Green (16 GB)', colorHex: '#4A6B53', pricePaise: 1399900, mrpPaise: 1499900, stock: 6 },
      ],
    },
    {
      title: 'Amazon Echo Show 8 (2nd Gen) | HD Smart Display with stereo sound and 13 MP camera with Alexa',
      slug: 'amazon-echo-show-8',
      brand: 'Amazon',
      categoryId: catMap.get('amazon-devices') || catMap.get('electronics')!,
      description: 'Make video calls with a 13 MP camera that frames and centers automatically. The 8" HD touchscreen with adaptive color brings entertainment to life in rich stereo sound. Ask Alexa to stream Prime Video, Netflix, YouTube, Spotify, and check smart security camera feeds.',
      mrpPaise: 1399900,
      pricePaise: 899900,
      gstRate: 18,
      rating: 4.6,
      reviewCount: 19850,
      isFeatured: false,
      isFlashSale: true,
      stock: 14,
      images: [
        'https://images.unsplash.com/photo-1518444065439-e933c06ce9cd?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1589003077984-894e133dabab?w=800&auto=format&fit=crop&q=80',
      ],
      features: [
        'Vibrant 8-inch HD touchscreen with adaptive color',
        '13 MP auto-framing camera keeps you centered during video calls',
        'Dual stereo speakers deliver punchy acoustics and clear podcasts',
        'Glance at your calendars, reminders, and control smart home devices',
        'Built-in camera shutter & mic off switch for absolute privacy',
      ],
      variantsList: [
        { sku: 'show-8-blk', color: 'Charcoal Black', colorHex: '#1C1C1C', pricePaise: 899900, mrpPaise: 1399900, stock: 10 },
        { sku: 'show-8-wht', color: 'Glacier White', colorHex: '#F0F0F2', pricePaise: 899900, mrpPaise: 1399900, stock: 4 },
      ],
    },
    {
      title: 'Amazon Basics 1500W Stainless Steel Electric Fast-Boiling Kettle (1.5L, Auto-Off)',
      slug: 'amazon-basics-electric-kettle-1-5l',
      brand: 'Amazon Basics',
      categoryId: catMap.get('amazon-basics') || catMap.get('home-kitchen')!,
      description: 'Boil up to 1.5 litres of water in minutes with the 1500W Amazon Basics electric kettle. Crafted with food-grade 304 stainless steel interior and a concealed heating element for limescale prevention. Features automatic shut-off and boil-dry protection certified by global safety standards.',
      mrpPaise: 149900,
      pricePaise: 84900,
      gstRate: 18,
      rating: 4.5,
      reviewCount: 64280,
      isFeatured: true,
      isFlashSale: true,
      stock: 80,
      images: [
        'https://images.unsplash.com/photo-1594213114663-ddf4f24cf242?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&auto=format&fit=crop&q=80',
      ],
      features: [
        '1500W rapid boiling element boils full kettle in under 4 minutes',
        '100% Food-grade SUS304 stainless steel body & spout',
        'Automatic shut-off & Strix boil-dry safety protection',
        '360-degree cordless swivel base with cord-wrap storage',
        'One-touch push button lid with wide opening for easy cleaning',
      ],
      variantsList: [
        { sku: 'amz-kettle-1500w', size: '1.5 Litres', pricePaise: 84900, mrpPaise: 149900, stock: 80 },
      ],
    },
    {
      title: 'Amazon Basics Ergonomic High-Back Executive Mesh Office Chair with Lumbar Support',
      slug: 'amazon-basics-ergonomic-mesh-chair',
      brand: 'Amazon Basics',
      categoryId: catMap.get('amazon-basics') || catMap.get('home-kitchen')!,
      description: 'Engineered for long working hours and productive comfort. The contoured high-back breathable mesh keeps your back cool while the integrated adjustable lumbar pad supports proper spine alignment. Heavy-duty chrome star base certified to BIFMA durability standards supporting up to 136 kg.',
      mrpPaise: 1299900,
      pricePaise: 649900,
      gstRate: 18,
      rating: 4.4,
      reviewCount: 18940,
      isFeatured: true,
      isFlashSale: false,
      stock: 20,
      images: [
        'https://images.unsplash.com/photo-1580481077195-c3a82104e362?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=800&auto=format&fit=crop&q=80',
      ],
      features: [
        'High-density Korean breathable mesh back for active air circulation',
        'Pneumatic seat height adjustment with 120° tilt-lock tension control',
        'Heavy-duty chrome metal base rated up to 136 kg capacity',
        'Thickly cushioned waterfall seat cushion relieves thigh pressure',
        '360-degree silent multi-surface nylon caster wheels',
      ],
      variantsList: [
        { sku: 'amz-chair-blk', color: 'Midnight Black', colorHex: '#111111', pricePaise: 649900, mrpPaise: 1299900, stock: 15 },
        { sku: 'amz-chair-gry', color: 'Steel Grey', colorHex: '#707070', pricePaise: 679900, mrpPaise: 1349900, stock: 5 },
      ],
    },
    {
      title: 'Amazon Basics 100W Double-Braided Type-C to Type-C 2.0 Fast Charging Cable (6ft / 1.8m)',
      slug: 'amazon-basics-100w-type-c-cable',
      brand: 'Amazon Basics',
      categoryId: catMap.get('amazon-basics') || catMap.get('electronics')!,
      description: 'Power delivery up to 100W (20V/5A) for ultra-fast charging of MacBooks, iPad Pro, Galaxy S24, OnePlus, and laptops. Double nylon-braided exterior tested to endure 25,000+ 90-degree bend cycles. Built-in smart E-Marker chip protects battery health with intelligent current regulation.',
      mrpPaise: 99900,
      pricePaise: 39900,
      gstRate: 18,
      rating: 4.6,
      reviewCount: 42100,
      isFeatured: false,
      isFlashSale: true,
      stock: 120,
      images: [
        'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&auto=format&fit=crop&q=80',
      ],
      features: [
        'Blazing 100W Power Delivery 3.0 fast charging for laptops, tablets & phones',
        'Double-braided premium nylon jacket resists tangles and fraying',
        'Tested to withstand over 25,000 rigorous 90° bends',
        'Integrated E-Marker chip ensures safe, stable voltage supply',
        'Generous 6 feet (1.8 metre) length with Velcro cable strap included',
      ],
      variantsList: [
        { sku: 'amz-c2c-100w-blk', color: 'Matte Black (1.8m)', colorHex: '#1E1E1E', pricePaise: 39900, mrpPaise: 99900, stock: 80 },
        { sku: 'amz-c2c-100w-slv', color: 'Braided Silver (1.8m)', colorHex: '#C0C0C0', pricePaise: 39900, mrpPaise: 99900, stock: 40 },
      ],
    },
    {
      title: 'Amazon Brand - Solimo 100% Cotton 144 TC Double Bedsheet with 2 Pillow Covers (Geometric Blue)',
      slug: 'solimo-100-percent-cotton-bedsheet',
      brand: 'Solimo',
      categoryId: catMap.get('home-kitchen') || catMap.get('fashion')!,
      description: 'Crafted from 100% premium long-staple combed cotton fabric that feels soft and cozy against the skin. Rigorously tested for color fastness and tear resistance across 43 quality checks. Large dimensions ensure hassle-free tucking under double and king mattresses.',
      mrpPaise: 159900,
      pricePaise: 79900,
      gstRate: 5,
      rating: 4.5,
      reviewCount: 31450,
      isFeatured: false,
      isFlashSale: false,
      stock: 55,
      images: [
        'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800&auto=format&fit=crop&q=80',
      ],
      features: [
        '100% long-staple combed cotton with 144 thread count breathable weave',
        'Package contains 1 Double Bedsheet (230 x 250 cm) + 2 Pillow Covers (46 x 69 cm)',
        'Lab-certified colorfastness prevents fading even after repeated washes',
        'Gentle and non-allergenic on sensitive Indian skin',
        'Machine wash warm, tumble dry low for hassle-free care',
      ],
      variantsList: [
        { sku: 'sol-bed-geo-blu', color: 'Geometric Indigo Blue', colorHex: '#1D3557', pricePaise: 79900, mrpPaise: 159900, stock: 30 },
        { sku: 'sol-bed-flr-grn', color: 'Floral Sage Green', colorHex: '#84A98C', pricePaise: 79900, mrpPaise: 159900, stock: 25 },
      ],
    },
    {
      title: 'Amazon Brand - Solimo Tri-Ply Stainless Steel Induction Dutch Oven Casserole with Glass Lid (4.2L)',
      slug: 'solimo-tri-ply-dutch-oven-4-2l',
      brand: 'Solimo',
      categoryId: catMap.get('home-kitchen')!,
      description: 'Experience professional cooking with 3-ply full clad construction. An aluminum core sandwiched between food-grade 18/8 stainless steel and magnetic stainless steel ensures uniform heat distribution from base to rim, eliminating hotspots so milk and gravies never scorch.',
      mrpPaise: 320000,
      pricePaise: 169900,
      gstRate: 12,
      rating: 4.6,
      reviewCount: 14230,
      isFeatured: false,
      isFlashSale: true,
      stock: 35,
      images: [
        'https://images.unsplash.com/photo-1584990347449-389f41b4c6e9?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&auto=format&fit=crop&q=80',
      ],
      features: [
        'Tri-ply construction: 18/8 food-safe inner steel + Aluminum heat core + Induction steel outer',
        'Large 4.2-litre capacity ideal for family biryanis, curries, and stews',
        'Toughened glass lid with precision steam escape vent',
        'Stay-cool stainless steel riveted handles for safe handling',
        'Works on gas stove, induction, ceramic cooktops and is 100% dishwasher safe',
      ],
      variantsList: [
        { sku: 'sol-casserole-4-2l', size: '4.2 Litres (with Glass Lid)', pricePaise: 169900, mrpPaise: 320000, stock: 35 },
      ],
    },
    {
      title: 'Amazon Brand - Presto! Dishwash Gel with Real Lemon Power (2 Litres Concentrated Refill)',
      slug: 'presto-dishwash-gel-2l-lemon',
      brand: 'Presto!',
      categoryId: catMap.get('home-kitchen')!,
      description: 'Formulated with real lemon extracts for tough grease removal. Cleans greasy tawas, burnt oil, and milk utensils with just one spoonful. Leaves no white powder residue behind on crockery or non-stick cookware and is dermatologically tested to be gentle on hands.',
      mrpPaise: 49900,
      pricePaise: 27900,
      gstRate: 18,
      rating: 4.6,
      reviewCount: 56800,
      isFeatured: false,
      isFlashSale: false,
      stock: 150,
      images: [
        'https://images.unsplash.com/photo-1585670149967-b4f4da88cc9f?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1584473457406-6240486418e9?w=800&auto=format&fit=crop&q=80',
      ],
      features: [
        'Ultra grease-cutting power with concentrated natural lemon extract',
        'Economical 2-litre refill pack fills regular bottles up to 8 times',
        'Leaves zero white chalky residue on stainless steel, glass, and ceramic',
        'Dermatologically tested formula is gentle and soft on hands',
        'Pleasant fresh lime fragrance eliminates stubborn food smells like fish and eggs',
      ],
      variantsList: [
        { sku: 'presto-gel-2l', size: '2 Litres Refill', pricePaise: 27900, mrpPaise: 49900, stock: 150 },
      ],
    },
    {
      title: 'boAt Rockerz 450 Bluetooth On Ear Headphones with Mic, 40mm Drivers, 15H Playtime & Padded Ear Cushions',
      slug: 'boat-rockerz-450-bluetooth-headphones',
      brand: 'boAt',
      categoryId: catMap.get('electronics')!,
      description: 'Immerse into nirvana with boAt Rockerz 450. Equipped with 40mm dynamic drivers, it pumps out rhythmic, punchy bass for high-energy music. Ergonomically designed with comfortable padded earcups and a lightweight frame so you can groove for up to 15 hours non-stop.',
      mrpPaise: 399000,
      pricePaise: 129900,
      gstRate: 18,
      rating: 4.5,
      reviewCount: 114350,
      isFeatured: true,
      isFlashSale: true,
      stock: 75,
      images: [
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&auto=format&fit=crop&q=80',
      ],
      features: [
        '40mm dynamic drivers deliver signature boAt Super Extra Bass',
        'Up to 15 hours of continuous playback with 300mAh battery',
        'Ultra-plush foam ear cushions with foldable adaptive earcups',
        'Dual connectivity: seamless Bluetooth v5.0 or 3.5mm AUX mode',
        'Integrated controls with built-in mic for crystal clear calls & voice assistant',
      ],
      variantsList: [
        { sku: 'boat-r450-blk', color: 'Luscious Black', colorHex: '#1A1A1A', pricePaise: 129900, mrpPaise: 399000, stock: 45 },
        { sku: 'boat-r450-bge', color: 'Hazel Beige', colorHex: '#D4C5B9', pricePaise: 129900, mrpPaise: 399000, stock: 20 },
        { sku: 'boat-r450-blu', color: 'Aqua Blue', colorHex: '#3A86C8', pricePaise: 129900, mrpPaise: 399000, stock: 10 },
      ],
    },
    {
      title: 'Noise Pulse 2 Max 1.85" Display Bluetooth Calling Smartwatch with 550 Nits Brightness & 100 Sports Modes',
      slug: 'noise-pulse-2-max-smartwatch',
      brand: 'Noise',
      categoryId: catMap.get('electronics')!,
      description: 'View your notifications clearly under blazing sunlight with the 1.85" TFT display and 550 nits brightness. Enjoy uninterrupted, crisp Bluetooth calling with Noise Tru Sync technology that ensures lower battery drain and rapid Bluetooth pairing.',
      mrpPaise: 599900,
      pricePaise: 149900,
      gstRate: 18,
      rating: 4.4,
      reviewCount: 95200,
      isFeatured: true,
      isFlashSale: false,
      stock: 40,
      images: [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop&q=80',
      ],
      features: [
        'Massive 1.85-inch TFT LCD with 550 nits peak outdoor brightness',
        'Tru Sync Bluetooth calling with dial pad and recent call logs',
        'Noise Health Suite: 24*7 heart rate, SpO2 monitor & stress tracking',
        '100 sports modes with auto-exercise recognition & IP68 water resistance',
        'Up to 10 days of battery life on a single magnetic charge',
      ],
      variantsList: [
        { sku: 'noise-p2m-blk', color: 'Jet Black', colorHex: '#111111', pricePaise: 149900, mrpPaise: 599900, stock: 25 },
        { sku: 'noise-p2m-ros', color: 'Rose Gold', colorHex: '#B76E79', pricePaise: 149900, mrpPaise: 599900, stock: 15 },
      ],
    },
    {
      title: 'OnePlus 12R 5G (Cool Blue, 8GB RAM, 128GB Storage, 100W SUPERVOOC, Snapdragon 8 Gen 2)',
      slug: 'oneplus-12r-5g-cool-blue',
      brand: 'OnePlus',
      categoryId: catMap.get('electronics')!,
      description: 'Driven by the flagship Snapdragon 8 Gen 2 processor and a high-efficiency 4th Gen 120Hz ProXDR AMOLED display with LTPO 4.0. Features 50MP Sony IMX890 flagship camera with OIS and huge 5,500mAh dual-cell battery charged to 100% in 26 minutes via 100W SUPERVOOC.',
      mrpPaise: 3999900,
      pricePaise: 3599900,
      gstRate: 18,
      rating: 4.7,
      reviewCount: 28900,
      isFeatured: true,
      isFlashSale: false,
      stock: 25,
      images: [
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800&auto=format&fit=crop&q=80',
      ],
      features: [
        'Qualcomm Snapdragon 8 Gen 2 4nm mobile platform with Adreno 740 GPU',
        '6.78-inch 1.5K 120Hz LTPO 4.0 ProXDR AMOLED display with Aqua Touch',
        '50MP Sony IMX890 main camera with optical image stabilization (OIS)',
        'Largest 5500 mAh battery on any OnePlus with 100W SUPERVOOC charging',
        'Dual Cryo-velocity VC cooling system for peak gaming frame rates',
      ],
      variantsList: [
        { sku: 'op-12r-8-128-blu', color: 'Cool Blue (8GB+128GB)', colorHex: '#4A90E2', pricePaise: 3599900, mrpPaise: 3999900, stock: 15 },
        { sku: 'op-12r-16-256-gry', color: 'Iron Gray (16GB+256GB)', colorHex: '#333333', pricePaise: 4299900, mrpPaise: 4599900, stock: 10 },
      ],
    },
    {
      title: 'Pigeon by Stovekraft Cruise 1800-Watt Induction Cooktop with 7 Indian Preset Menus',
      slug: 'pigeon-cruise-1800w-induction-cooktop',
      brand: 'Pigeon',
      categoryId: catMap.get('home-kitchen')!,
      description: 'Pigeon Cruise induction cooktop features a high-grade micro-crystal glass top and 1800W electromagnetic heating. Features 7 programmed Indian cooking menus for roti, dosa, curry, milk, and deep fry, with intelligent auto-off timer and dual heat sensors.',
      mrpPaise: 319500,
      pricePaise: 154900,
      gstRate: 18,
      rating: 4.5,
      reviewCount: 82400,
      isFeatured: false,
      isFlashSale: true,
      stock: 45,
      images: [
        'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1584990347449-389f41b4c6e9?w=800&auto=format&fit=crop&q=80',
      ],
      features: [
        '1800W high-efficiency electromagnetic crystal glass plate for rapid heating',
        '7 customized Indian cooking pre-set menus with push-button controls',
        'Dual smart sensors prevent overheating and voltage fluctuation damage',
        'Auto switch-off when cookware is removed saves power',
        'Sleek and portable design is easy to wipe clean after daily use',
      ],
      variantsList: [
        { sku: 'pigeon-cruise-1800w', size: '1800W Crystal Plate', pricePaise: 154900, mrpPaise: 319500, stock: 45 },
      ],
    },
    {
      title: 'Biotique Morning Nectar Flawless Skin Moisturizer (190ml, 100% Botanical Extracts)',
      slug: 'biotique-morning-nectar-moisturizer-190ml',
      brand: 'Biotique',
      categoryId: catMap.get('beauty-wellness')!,
      description: 'A light, delightfully refreshing Ayurvedic moisturizer enriched with pure wild honey, wheatgerm, and seaweed extracts. Replaces natural moisture lost during the day, smoothing away dry lines and leaving the face velvety soft with a luminous youthful glow.',
      mrpPaise: 33000,
      pricePaise: 19900,
      gstRate: 18,
      rating: 4.6,
      reviewCount: 68700,
      isFeatured: false,
      isFlashSale: false,
      stock: 90,
      images: [
        'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&auto=format&fit=crop&q=80',
      ],
      features: [
        '100% pure botanical extracts of wild honey, wheat germ & seaweed',
        'Fast-absorbing and non-greasy formula perfect for all Indian climates',
        'Clinically proven to hydrate skin for up to 24 hours',
        'Free from harsh parabens, silicones, and synthetic sulfates',
        'Dermatologically tested and suitable for all skin types',
      ],
      variantsList: [
        { sku: 'bio-nectar-190ml', size: '190 ml Bottle', pricePaise: 19900, mrpPaise: 33000, stock: 90 },
      ],
    },
    {
      title: 'Wildcraft 44L Casual Waterproof Travel & Laptop Backpack with Integrated Rain Cover',
      slug: 'wildcraft-44l-waterproof-backpack',
      brand: 'Wildcraft',
      categoryId: catMap.get('fashion')!,
      description: 'Built for daily college commutes, office work, and weekend road trips. Offers 44 litres of spacious storage with 3 full-sized compartments and an internal padded organizer sleeve for 15.6" laptops. Comes with an attached waterproof rain cover tucked into a bottom pocket.',
      mrpPaise: 349900,
      pricePaise: 179900,
      gstRate: 18,
      rating: 4.5,
      reviewCount: 45800,
      isFeatured: false,
      isFlashSale: true,
      stock: 35,
      images: [
        'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=800&auto=format&fit=crop&q=80',
      ],
      features: [
        'Spacious 44-litre storage capacity with 3 large zipped compartments',
        'Integrated high-visibility monsoon rain cover stowed in hidden base pocket',
        'Dedicated padded laptop compartment holds laptops up to 15.6 inches',
        'Ergonomic back padding with breathable air-mesh shoulder harness',
        'Abrasion-resistant heavy-duty ripstop polyester fabric',
      ],
      variantsList: [
        { sku: 'wc-44l-blk', color: 'Stealth Black', colorHex: '#181818', pricePaise: 179900, mrpPaise: 349900, stock: 20 },
        { sku: 'wc-44l-nav', color: 'Navy Blue', colorHex: '#1E3A8A', pricePaise: 179900, mrpPaise: 349900, stock: 15 },
      ],
    },
  ];

  for (const item of amazonProducts) {
    const existing = await db.select().from(products).where(eq(products.slug, item.slug));
    let prodId: number;

    if (existing.length > 0) {
      console.log(`Updating existing product: ${item.slug}`);
      await db.update(products).set({
        title: item.title,
        brand: item.brand,
        categoryId: item.categoryId,
        description: item.description,
        mrpPaise: item.mrpPaise,
        pricePaise: item.pricePaise,
        gstRate: item.gstRate,
        rating: item.rating,
        reviewCount: item.reviewCount,
        imagesJson: JSON.stringify(item.images),
        featuresJson: JSON.stringify(item.features),
        isFeatured: item.isFeatured,
        isFlashSale: item.isFlashSale,
        stock: item.stock,
      }).where(eq(products.slug, item.slug));
      prodId = existing[0].id;
    } else {
      console.log(`Inserting new Amazon product: ${item.slug}`);
      const inserted = await db.insert(products).values({
        title: item.title,
        slug: item.slug,
        brand: item.brand,
        categoryId: item.categoryId,
        description: item.description,
        mrpPaise: item.mrpPaise,
        pricePaise: item.pricePaise,
        gstRate: item.gstRate,
        rating: item.rating,
        reviewCount: item.reviewCount,
        imagesJson: JSON.stringify(item.images),
        featuresJson: JSON.stringify(item.features),
        isFeatured: item.isFeatured,
        isFlashSale: item.isFlashSale,
        stock: item.stock,
      }).returning();
      prodId = inserted[0].id;
    }

    // Insert variants
    for (const v of item.variantsList) {
      const vExisting = await db.select().from(variants).where(eq(variants.sku, v.sku));
      if (vExisting.length === 0) {
        await db.insert(variants).values({
          productId: prodId,
          sku: v.sku,
          size: (v as any).size || null,
          color: (v as any).color || null,
          colorHex: (v as any).colorHex || null,
          pricePaise: v.pricePaise,
          mrpPaise: v.mrpPaise,
          stock: v.stock,
        });
      }
    }

    // Insert top verified review
    const revExisting = await db.select().from(reviews).where(eq(reviews.productId, prodId));
    if (revExisting.length === 0) {
      await db.insert(reviews).values({
        productId: prodId,
        userId: 'verified_buyer_1',
        userName: 'Aakash Sharma',
        rating: 5,
        title: 'Authentic product with superfast delivery!',
        comment: 'Received 100% genuine product in sealed manufacturer packaging. Performance is top notch and delivered next day via BlueDart express.',
        verifiedPurchase: true,
      });
    }
  }

  console.log('Seeding Amazon OG completed successfully!');
  process.exit(0);
}

seedAmazonOG().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
