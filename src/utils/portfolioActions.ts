import { Project, SecondaryListing, ShopItem, ShopOrder, UserInvestment } from '../data/types';

/**
 * Clamp requested shares strictly between 1 and the remaining available shares.
 * Returns 0 if the project is already 100% funded.
 */
export function clampPurchaseShares(requestedShares: number, project: Pick<Project, 'totalShares' | 'fundedShares'>): number {
  const remaining = Math.max(0, project.totalShares - project.fundedShares);
  if (remaining === 0) return 0;
  const safeRequested = Number.isFinite(requestedShares) ? Math.floor(requestedShares) : 1;
  return Math.max(1, Math.min(remaining, safeRequested));
}

/**
 * Execute a secondary market purchase: removes the purchased listing and adds
 * a confirmed investment entry to the buyer's portfolio.
 */
export function purchaseSecondaryListing(params: {
  listingId: string;
  listings: SecondaryListing[];
  investments: UserInvestment[];
  projects: Project[];
  todayIso?: string;
}): {
  purchased: SecondaryListing | null;
  nextListings: SecondaryListing[];
  nextInvestments: UserInvestment[];
} {
  const { listingId, listings, investments, projects, todayIso } = params;
  const target = listings.find((l) => l.id === listingId);
  if (!target) {
    return { purchased: null, nextListings: listings, nextInvestments: investments };
  }

  const matchingProj = projects.find(
    (p) => p.id === target.projectId || p.name === target.projectName
  );
  const investedAmount = target.shares * target.pricePerShare;
  const roiPercent = matchingProj?.expectedRoi ?? 20;
  const expectedReturn = Math.round(investedAmount * (1 + roiPercent / 100));

  const newInv: UserInvestment = {
    id: `inv-sec-${Date.now()}`,
    projectId: matchingProj?.id || target.projectId || `sec-${target.id}`,
    projectName: target.projectName,
    shares: target.shares,
    investedAmount,
    expectedReturn,
    date: todayIso || new Date().toISOString().split('T')[0],
    status: 'Acquis (Marché Secondaire ✓)',
  };

  return {
    purchased: target,
    nextListings: listings.filter((l) => l.id !== listingId),
    nextInvestments: [newInv, ...investments],
  };
}

/**
 * List shares from an existing UserInvestment onto the secondary market.
 * Deducts shares from the investment (or removes it if all shares are listed).
 */
export function listInvestmentOnSecondaryMarket(params: {
  investmentId: string;
  sharesToSell: number;
  askingPricePerShare: number;
  sellerName: string;
  sellerRegion: string;
  investments: UserInvestment[];
  listings: SecondaryListing[];
}): {
  createdListing: SecondaryListing | null;
  nextInvestments: UserInvestment[];
  nextListings: SecondaryListing[];
} {
  const {
    investmentId,
    sharesToSell,
    askingPricePerShare,
    sellerName,
    sellerRegion,
    investments,
    listings,
  } = params;

  const targetInv = investments.find((inv) => inv.id === investmentId);
  if (!targetInv || targetInv.shares <= 0) {
    return { createdListing: null, nextInvestments: investments, nextListings: listings };
  }

  const safeShares = Math.max(1, Math.min(targetInv.shares, Math.floor(sharesToSell)));
  const safePrice = Math.max(1000, Math.round(askingPricePerShare));

  const createdListing: SecondaryListing = {
    id: `sec-${Date.now()}`,
    projectId: targetInv.projectId,
    projectName: targetInv.projectName,
    shares: safeShares,
    pricePerShare: safePrice,
    sellerName,
    region: sellerRegion,
  };

  const remainingShares = targetInv.shares - safeShares;
  const nextInvestments =
    remainingShares <= 0
      ? investments.filter((inv) => inv.id !== investmentId)
      : investments.map((inv) => {
          if (inv.id !== investmentId) return inv;
          const ratio = remainingShares / inv.shares;
          return {
            ...inv,
            shares: remainingShares,
            investedAmount: Math.round(inv.investedAmount * ratio),
            expectedReturn: Math.round(inv.expectedReturn * ratio),
          };
        });

  return {
    createdListing,
    nextInvestments,
    nextListings: [createdListing, ...listings],
  };
}

/**
 * Build a validated ShopOrder for Bio pre-orders.
 */
export function createShopOrder(params: {
  item: ShopItem;
  quantity: number;
  deliveryMode: 'retrait_bamako' | 'livraison_proche';
  todayIso?: string;
}): ShopOrder {
  const safeQty = Math.max(1, Math.min(25, Math.floor(params.quantity || 1)));
  return {
    id: `cmd-${Date.now()}`,
    itemId: params.item.id,
    itemName: params.item.name,
    quantity: safeQty,
    unitPrice: params.item.price,
    totalAmount: safeQty * params.item.price,
    deliveryMode: params.deliveryMode,
    date: params.todayIso || new Date().toISOString().split('T')[0],
    status: 'Confirmée (Séquestre)',
  };
}
