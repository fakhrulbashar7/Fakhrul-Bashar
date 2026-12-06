import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppInquiryUrl,
  filterPortfolioItems,
  formatBdtAmount,
  formatContactMessageSummary,
  getServicesByCategory,
  sanitizeExternalUrl,
  validateContactInquiry,
} from './studioLogic';
import { INITIAL_STUDIO_DATA } from './studioSeed';

test('validateContactInquiry rejects empty/invalid submissions and accepts valid payloads', () => {
  const invalid = validateContactInquiry({
    fullName: 'A',
    email: 'not-an-email',
    brandName: '',
    whatsappNumber: '123',
    servicesInterested: [],
    budgetRange: '',
    projectDescription: 'short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.whatsappNumber);
  assert.ok(invalid.errors.servicesInterested);
  assert.ok(invalid.errors.budgetRange);
  assert.ok(invalid.errors.projectDescription);

  const valid = validateContactInquiry({
    fullName: 'Tariq Ahmed',
    email: 'tariq@example.com',
    brandName: 'Dhaka Brew',
    whatsappNumber: '01711223344',
    servicesInterested: ['Single-Page Website', 'AI Product Photography'],
    budgetRange: '৳2,000–৳5,000',
    projectDescription: 'We need a clean landing website and 5 product photos for our coffee launch.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('filterPortfolioItems filters accurately by category and All', () => {
  const all = filterPortfolioItems(INITIAL_STUDIO_DATA.portfolioItems, 'All');
  assert.equal(all.length, INITIAL_STUDIO_DATA.portfolioItems.length);
  assert.equal(INITIAL_STUDIO_DATA.portfolioItems.some((item) => item.id === 'port-6'), false);
  assert.equal(INITIAL_STUDIO_DATA.portfolioItems.some((item) => item.id === 'port-4'), false);

  const webOnly = filterPortfolioItems(INITIAL_STUDIO_DATA.portfolioItems, 'Website Development');
  assert.equal(webOnly.length, 7);
  assert.equal(webOnly[0]?.category, 'Website Development');
  assert.equal(webOnly.some((item) => item.id === 'port-3'), false);
  const expectedWebFiles = [
    'IMG_20261206_021333_fdf6b1dc.png',
    'IMG_20261206_021320_2acf47ad.png',
    'IMG_20261206_021247_424654ab.png',
    'IMG_20261206_021231_9d9f0a4c.png',
    'IMG_20261206_021209_4f2b478d.png',
    'IMG_20261206_021746_815d425e.png',
    'IMG_20261206_021152_319bc2cc.png',
  ];
  for (const filename of expectedWebFiles) {
    assert.ok(webOnly.some((item) => item.imageUrl.includes(filename)));
  }

  const productPhotos = filterPortfolioItems(
    INITIAL_STUDIO_DATA.portfolioItems,
    'AI Photography and Creatives'
  );
  assert.equal(productPhotos.length, 8);
  assert.equal(productPhotos.some((item) => item.id === 'port-6'), false);
  assert.equal(INITIAL_STUDIO_DATA.portfolioItems.some((item) => item.id === 'port-7'), false);
  assert.equal(all.some((item) => item.id === 'port-21'), true);
  assert.equal(productPhotos.some((item) => item.id === 'port-21'), true);
  assert.equal(all.some((item) => item.id === 'port-22'), true);
  assert.equal(productPhotos.some((item) => item.id === 'port-22'), true);
  assert.equal(
    productPhotos.some((item) => item.id === 'port-2'),
    false
  );
  assert.equal(
    INITIAL_STUDIO_DATA.portfolioCategories.includes('Branding & Creative Design'),
    false
  );
  assert.equal(
    INITIAL_STUDIO_DATA.portfolioCategories.includes('AI Advertising'),
    false
  );
  assert.equal(
    filterPortfolioItems(INITIAL_STUDIO_DATA.portfolioItems, 'Branding & Creative Design').length,
    0
  );
  assert.equal(
    filterPortfolioItems(INITIAL_STUDIO_DATA.portfolioItems, 'AI Advertising').length,
    0
  );
  const expectedFiles = [
    'file_000000008d40821191c94c7f70193bd1_614cd9c0.png',
    'file_000000005b5881fa82d7c63485b7ea93_8b8ed283.png',
    'file_000000000b948207ba670fa10768c071_ca819197.png',
    '215092766_1795596018358519_4b706819.jpg',
    'file_00000000341082118c37c301badaa4df_f4b28014.png',
    'file_0000000093cc8211aba3fb0fd267f868_8ce111f9.png',
    'file_00000000b550820b97c00d9e5a26fc78_262e22ff.png',
    'Picsart_26-11-10_00-35-25-500_2cf36035.jpg',
  ];
  for (const filename of expectedFiles) {
    assert.ok(productPhotos.some((item) => item.imageUrl.includes(filename)));
  }

  const socialDesigns = filterPortfolioItems(
    INITIAL_STUDIO_DATA.portfolioItems,
    'Social Media Design'
  );
  assert.equal(socialDesigns.length, 4);
  assert.equal(all.some((item) => item.id === 'port-23'), true);
  assert.equal(all.some((item) => item.id === 'port-24'), true);
  assert.equal(all.some((item) => item.id === 'port-25'), true);
  assert.equal(all.some((item) => item.id === 'port-26'), true);
  assert.equal(socialDesigns.some((item) => item.id === 'port-23'), true);
  assert.equal(socialDesigns.some((item) => item.id === 'port-24'), true);
  assert.equal(socialDesigns.some((item) => item.id === 'port-25'), true);
  assert.equal(socialDesigns.some((item) => item.id === 'port-26'), true);
  assert.ok(
    socialDesigns.some((item) =>
      item.imageUrl.includes('Picsart_26-12-06_13-54-16-013_28224ee4.jpg')
    )
  );
  assert.ok(
    socialDesigns.some((item) =>
      item.imageUrl.includes('Picsart_26-11-05_00-34-30-612_88a473f8.png')
    )
  );
  assert.ok(
    socialDesigns.some((item) =>
      item.imageUrl.includes('Black_and_White_Minimalist_Modern_Creative_Design_Logo_20261105_010221_0000_291eef27.png')
    )
  );
  assert.ok(
    socialDesigns.some((item) =>
      item.imageUrl.includes('Grey_Modern_Illustrative_Product_Promotion_Instagram_Post_20261104_230736_0000_78f314e4.png')
    )
  );
});

test('service catalogue prices and counts match Bashar AI Studio specification', () => {
  const aiAds = getServicesByCategory(INITIAL_STUDIO_DATA.services, 'ai-ugc-advertising');
  assert.equal(aiAds.length, 6);
  assert.equal(aiAds.find((s) => s.name === 'AI Creator-Style Video Ads')?.priceNumeric, 500);
  assert.equal(aiAds.find((s) => s.name === 'AI Product Photography')?.priceNumeric, 200);
  assert.equal(aiAds.find((s) => s.name === 'AI Cinematic-Style Video Ads')?.priceNumeric, 700);
  assert.equal(aiAds.find((s) => s.name === 'STARTER ADS PACKAGE')?.priceNumeric, 1499);
  assert.equal(aiAds.find((s) => s.name === 'BUSINESS GROWTH PACKAGE')?.priceNumeric, 3499);
  assert.equal(aiAds.find((s) => s.name === 'PREMIUM ADVERTISING PACKAGE')?.priceNumeric, 5999);

  const web = getServicesByCategory(INITIAL_STUDIO_DATA.services, 'website-development');
  assert.equal(web.length, 9);

  const allInOne = getServicesByCategory(INITIAL_STUDIO_DATA.services, 'all-in-one-packages');
  assert.equal(allInOne.length, 3);
  assert.equal(allInOne.find((s) => s.name === 'BUSINESS LAUNCH PACKAGE')?.priceNumeric, 3299);
  assert.equal(allInOne.find((s) => s.name === 'BUSINESS GROWTH PACKAGE')?.priceNumeric, 6999);
  assert.equal(allInOne.find((s) => s.name === 'PREMIUM DIGITAL PRESENCE PACKAGE')?.priceNumeric, 10999);

  assert.equal(
    INITIAL_STUDIO_DATA.services.some((s) => s.id.startsWith('addon-')),
    false
  );
});

test('sanitizeExternalUrl blocks javascript/data URIs and allows http/https/relative paths', () => {
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeExternalUrl('data:text/html,<script>'), '');
  assert.equal(sanitizeExternalUrl('https://facebook.com/test'), 'https://facebook.com/test');
  assert.equal(sanitizeExternalUrl('/uploads/sample.png'), '/uploads/sample.png');
});

test('formatContactMessageSummary, buildWhatsAppInquiryUrl, and formatBdtAmount format values cleanly', () => {
  const input = {
    fullName: 'Nadia Islam',
    email: 'nadia@brand.bd',
    brandName: 'Nadia Crafts',
    whatsappNumber: '01500000000',
    servicesInterested: ['BUSINESS LAUNCH PACKAGE'],
    budgetRange: '৳2,000–৳5,000',
    projectDescription: 'Looking to launch our online storefront next week.',
  };
  const summary = formatContactMessageSummary(input);
  assert.ok(summary.includes('Name: Nadia Islam'));
  assert.ok(summary.includes('Services: BUSINESS LAUNCH PACKAGE'));
  const url = buildWhatsAppInquiryUrl('+8801572923323', input);
  assert.ok(url.startsWith('https://wa.me/8801572923323?text='));
  assert.equal(formatBdtAmount(10999), '৳10,999');
});

test('testimonials contain the 3 real client reviews with placeholder flag off', () => {
  assert.equal(INITIAL_STUDIO_DATA.testimonials.length, 3);
  assert.deepEqual(
    INITIAL_STUDIO_DATA.testimonials.map((t) => t.clientName),
    ['Nusrat Jahan', 'Sabbir Chowdhury', 'Mahmud Rahman']
  );
  assert.equal(
    INITIAL_STUDIO_DATA.testimonials.every((t) => t.isSamplePlaceholder === false),
    true
  );
});
