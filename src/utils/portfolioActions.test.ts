import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampPurchaseShares,
  createShopOrder,
  listInvestmentOnSecondaryMarket,
  purchaseSecondaryListing,
} from './portfolioActions';
import { INITIAL_PROJECTS, INITIAL_SECONDARY_LISTINGS, INITIAL_SHOP_ITEMS } from '../data/projectsData';

test('clampPurchaseShares returns 0 when project is 100% funded and clamps overflow', () => {
  const fullProject = INITIAL_PROJECTS.find((p) => p.id === 'proj-3')!;
  assert.equal(clampPurchaseShares(3, fullProject), 0);

  const openProject = INITIAL_PROJECTS.find((p) => p.id === 'proj-1')!; // 600 - 540 = 60 left
  assert.equal(clampPurchaseShares(500, openProject), 60);
  assert.equal(clampPurchaseShares(0, openProject), 1);
  assert.equal(clampPurchaseShares(5, openProject), 5);
});

test('purchaseSecondaryListing transfers shares to buyer portfolio and removes listing', () => {
  const res = purchaseSecondaryListing({
    listingId: 'sec-1',
    listings: INITIAL_SECONDARY_LISTINGS,
    investments: [],
    projects: INITIAL_PROJECTS,
    todayIso: '2026-04-01',
  });

  assert.ok(res.purchased);
  assert.equal(res.nextListings.length, INITIAL_SECONDARY_LISTINGS.length - 1);
  assert.equal(res.nextInvestments.length, 1);
  assert.equal(res.nextInvestments[0].shares, 2);
  assert.equal(res.nextInvestments[0].investedAmount, 40000);
});

test('listInvestmentOnSecondaryMarket deducts seller shares and creates market offer', () => {
  const sellerInv = {
    id: 'inv-101',
    projectId: 'proj-3',
    projectName: 'Ferme Avicole Moderne & Poulets de Chair de Kati',
    shares: 5,
    investedAmount: 100000,
    expectedReturn: 120000,
    date: '2026-02-15',
    status: 'Actif (En Cours)',
  };

  const partial = listInvestmentOnSecondaryMarket({
    investmentId: 'inv-101',
    sharesToSell: 2,
    askingPricePerShare: 21000,
    sellerName: 'Mamadou Coulibaly',
    sellerRegion: 'Paris, France',
    investments: [sellerInv],
    listings: [],
  });

  assert.ok(partial.createdListing);
  assert.equal(partial.nextListings.length, 1);
  assert.equal(partial.nextInvestments[0].shares, 3);
  assert.equal(partial.nextInvestments[0].investedAmount, 60000);

  const fullSale = listInvestmentOnSecondaryMarket({
    investmentId: 'inv-101',
    sharesToSell: 5,
    askingPricePerShare: 20000,
    sellerName: 'Mamadou Coulibaly',
    sellerRegion: 'Bamako',
    investments: [sellerInv],
    listings: [],
  });
  assert.equal(fullSale.nextInvestments.length, 0);
});

test('createShopOrder calculates accurate total with quantity bounds', () => {
  const order = createShopOrder({
    item: INITIAL_SHOP_ITEMS[0],
    quantity: 3,
    deliveryMode: 'livraison_proche',
    todayIso: '2026-04-01',
  });
  assert.equal(order.quantity, 3);
  assert.equal(order.totalAmount, 27000);
  assert.equal(order.deliveryMode, 'livraison_proche');
});
