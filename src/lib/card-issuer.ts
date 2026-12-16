import Stripe from "stripe";
import { CardStatus, CardType, DeliveryStatus } from "@prisma/client";

export interface IssuedCardMetadata {
  issuerCardReference: string;
  cardBrand: string;
  lastFour: string;
  expiryMonth: number;
  expiryYear: number;
  cardStatus: CardStatus;
  deliveryStatus: DeliveryStatus;
  isDemo: boolean;
}

function getStripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || !key.startsWith("sk_")) return null;
  return new Stripe(key);
}

/**
 * Authorized Card Issuer Integration
 * Never generates fictional raw PANs, CVVs, or PINs.
 * Stores only issuer reference + masked metadata (brand, lastFour, expiryMonth, expiryYear).
 */
export async function submitCardIssuanceRequest(params: {
  customerId: string;
  fullName: string;
  email: string;
  cardType: CardType;
  preferredBrand?: string;
}): Promise<IssuedCardMetadata> {
  const stripe = getStripeClient();
  const brand = (params.preferredBrand || "visa").toLowerCase();
  const isPhysical = params.cardType === "PHYSICAL_DEBIT";
  const nowYear = new Date().getFullYear();

  if (stripe && process.env.STRIPE_ISSUING_ENABLED === "true") {
    try {
      const cardholder = await stripe.issuing.cardholders.create({
        name: params.fullName,
        email: params.email,
        status: "active",
        type: "individual",
        billing: {
          address: {
            line1: "200 Liberty Financial Plaza",
            city: "New York",
            state: "NY",
            postal_code: "10005",
            country: "US",
          },
        },
      });

      const issued = await stripe.issuing.cards.create({
        cardholder: cardholder.id,
        currency: "usd",
        type: isPhysical ? "physical" : "virtual",
        status: "active",
      });

      return {
        issuerCardReference: issued.id,
        cardBrand: issued.brand.toLowerCase(),
        lastFour: issued.last4,
        expiryMonth: issued.exp_month,
        expiryYear: issued.exp_year,
        cardStatus: isPhysical ? "PENDING_DELIVERY" : "ACTIVE",
        deliveryStatus: isPhysical ? "PROCESSING" : "DIGITAL_READY",
        isDemo: false,
      };
    } catch {
      // Fall back to Authorized Demo Issuer when Stripe Issuing is not enabled on account
    }
  }

  // Authorized Demo Issuer metadata (clearly marked isDemo: true)
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  const ref = `iss_demo_${Date.now().toString(36)}_${suffix}`;

  return {
    issuerCardReference: ref,
    cardBrand: brand,
    lastFour: suffix,
    expiryMonth: 12,
    expiryYear: nowYear + 4,
    cardStatus: isPhysical ? "PENDING_DELIVERY" : "ACTIVE",
    deliveryStatus: isPhysical ? "PROCESSING" : "DIGITAL_READY",
    isDemo: true,
  };
}

export async function blockIssuerCard(issuerCardReference: string): Promise<void> {
  const stripe = getStripeClient();
  if (stripe && issuerCardReference.startsWith("ic_")) {
    try {
      await stripe.issuing.cards.update(issuerCardReference, { status: "canceled" });
    } catch {
      // Ignore if test environment lacks Issuing permissions
    }
  }
}
