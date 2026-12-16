import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding VERICORE FINANCIAL Digital Banking PostgreSQL database...");

  const adminHash = await bcrypt.hash("AdminVericore#2026", 12);
  const customerHash = await bcrypt.hash("CustomerDemo#2026", 12);

  // 1. Seed Administrator (MFA enabled, TOTP Secret: JBSWY3DPEHPK3PXP)
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@vericore.financial" },
    update: {
      passwordHash: adminHash,
      role: "ADMIN",
      emailVerified: true,
      emailVerifiedAt: new Date(),
      mfaEnabled: true,
      mfaSecret: "JBSWY3DPEHPK3PXP",
    },
    create: {
      email: "admin@vericore.financial",
      passwordHash: adminHash,
      role: "ADMIN",
      emailVerified: true,
      emailVerifiedAt: new Date(),
      mfaEnabled: true,
      mfaSecret: "JBSWY3DPEHPK3PXP",
    },
  });

  // 2. Seed Fictional Digital Banking Customers
  const customersData = [
    {
      email: "elena.vance@vericore-demo.com",
      fullName: "Elena Vance",
      phone: "+1 (212) 555-0142",
      country: "United States",
      address: "450 Lexington Ave, Apt 14B, New York, NY 10017",
      dateOfBirth: "1991-06-14",
      accountNumber: "VC-88401923",
      accountStatus: "ACTIVE" as const,
      balanceCents: 1482550, // $14,825.50
      identityVerificationStatus: "VERIFIED" as const,
      emailVerified: true,
    },
    {
      email: "marcus.sterling@vericore-demo.com",
      fullName: "Marcus Sterling",
      phone: "+1 (415) 555-0188",
      country: "United States",
      address: "780 Mission St, Suite 400, San Francisco, CA 94103",
      dateOfBirth: "1987-11-03",
      accountNumber: "VC-73920144",
      accountStatus: "ACTIVE" as const,
      balanceCents: 642000,
      identityVerificationStatus: "VERIFIED" as const,
      emailVerified: true,
    },
    {
      email: "hannah.brooks@vericore-demo.com",
      fullName: "Hannah Brooks",
      phone: "+1 (416) 555-0191",
      country: "Canada",
      address: "120 Adelaide St W, Toronto, ON M5H 1T1",
      dateOfBirth: "1994-03-22",
      accountNumber: "VC-55192837",
      accountStatus: "ACTIVE" as const,
      balanceCents: 319075,
      identityVerificationStatus: "VERIFIED" as const,
      emailVerified: true,
    },
    {
      email: "victor.mercer@vericore-demo.com",
      fullName: "Victor K. Mercer",
      phone: "+44 20 7946 0921",
      country: "United Kingdom",
      address: "18 Bishopsgate, London EC2N 4BQ",
      dateOfBirth: "1983-09-09",
      accountNumber: "VC-39104812",
      accountStatus: "PENDING_REVIEW" as const,
      balanceCents: 0,
      identityVerificationStatus: "FLAGGED" as const,
      emailVerified: false,
    },
    {
      email: "sophia.chen@vericore-demo.com",
      fullName: "Sophia Chen",
      phone: "+65 6555 0177",
      country: "Singapore",
      address: "10 Marina Blvd, Tower 2, Singapore 018983",
      dateOfBirth: "1990-01-29",
      accountNumber: "VC-66401955",
      accountStatus: "ACTIVE" as const,
      balanceCents: 890500,
      identityVerificationStatus: "VERIFIED" as const,
      emailVerified: true,
    },
    {
      email: "david.alvarez@vericore-demo.com",
      fullName: "David Alvarez",
      phone: "+1 (617) 555-0133",
      country: "United States",
      address: "200 Clarendon St, Boston, MA 02116",
      dateOfBirth: "1996-08-18",
      accountNumber: "VC-90218473",
      accountStatus: "PENDING_REVIEW" as const,
      balanceCents: 125000,
      identityVerificationStatus: "PENDING" as const,
      emailVerified: true,
    },
  ];

  const customerMap = new Map<string, { customerId: string; userId: string; fullName: string; email: string }>();

  for (const c of customersData) {
    const user = await prisma.user.upsert({
      where: { email: c.email },
      update: {
        passwordHash: customerHash,
        role: "CUSTOMER",
        emailVerified: c.emailVerified,
        emailVerifiedAt: c.emailVerified ? new Date() : null,
      },
      create: {
        email: c.email,
        passwordHash: customerHash,
        role: "CUSTOMER",
        emailVerified: c.emailVerified,
        emailVerifiedAt: c.emailVerified ? new Date() : null,
      },
    });

    const customer = await prisma.customer.upsert({
      where: { userId: user.id },
      update: {
        fullName: c.fullName,
        phone: c.phone,
        country: c.country,
        address: c.address,
        dateOfBirth: c.dateOfBirth,
        accountNumber: c.accountNumber,
        accountStatus: c.accountStatus,
        balanceCents: c.balanceCents,
        identityVerificationStatus: c.identityVerificationStatus,
      },
      create: {
        userId: user.id,
        fullName: c.fullName,
        phone: c.phone,
        country: c.country,
        address: c.address,
        dateOfBirth: c.dateOfBirth,
        accountNumber: c.accountNumber,
        accountStatus: c.accountStatus,
        balanceCents: c.balanceCents,
        identityVerificationStatus: c.identityVerificationStatus,
      },
    });

    customerMap.set(c.email, {
      customerId: customer.id,
      userId: user.id,
      fullName: c.fullName,
      email: c.email,
    });
  }

  // Reset demo rows cleanly
  await prisma.cardReplacement.deleteMany({});
  await prisma.transaction.deleteMany({ where: { isDemo: true } });
  await prisma.issuedCard.deleteMany({ where: { isDemo: true } });
  await prisma.cardApplication.deleteMany({ where: { isDemo: true } });

  const now = Date.now();
  const daysAgo = (d: number) => new Date(now - d * 24 * 60 * 60 * 1000);

  const elena = customerMap.get("elena.vance@vericore-demo.com")!;
  const marcus = customerMap.get("marcus.sterling@vericore-demo.com")!;
  const hannah = customerMap.get("hannah.brooks@vericore-demo.com")!;
  const victor = customerMap.get("victor.mercer@vericore-demo.com")!;
  const sophia = customerMap.get("sophia.chen@vericore-demo.com")!;
  const david = customerMap.get("david.alvarez@vericore-demo.com")!;

  // 3. Seed 10 Demo Card Applications
  const apps = [
    {
      referenceNumber: "VC-APP-2026-001",
      customer: elena,
      cardType: "VIRTUAL_DEBIT" as const,
      requestType: "NEW_CARD" as const,
      deliveryPreference: "INSTANT_DIGITAL" as const,
      status: "ISSUED" as const,
      riskLevel: "LOW" as const,
      reviewNote: "Identity verified; virtual Visa debit card issued immediately.",
      reviewedBy: adminUser.id,
      submittedAt: daysAgo(14),
      reviewedAt: daysAgo(13),
      issueCard: {
        issuerCardReference: "iss_demo_elena_4242",
        cardBrand: "visa",
        lastFour: "4242",
        expiryMonth: 12,
        expiryYear: 2029,
        cardStatus: "ACTIVE" as const,
        deliveryStatus: "DIGITAL_READY" as const,
      },
    },
    {
      referenceNumber: "VC-APP-2026-002",
      customer: elena,
      cardType: "PHYSICAL_DEBIT" as const,
      requestType: "NEW_CARD" as const,
      deliveryPreference: "EXPRESS_COURIER" as const,
      status: "ISSUED" as const,
      riskLevel: "LOW" as const,
      reviewNote: "Approved physical Mastercard debit issuance via express courier.",
      reviewedBy: adminUser.id,
      submittedAt: daysAgo(9),
      reviewedAt: daysAgo(8),
      issueCard: {
        issuerCardReference: "iss_demo_elena_4444",
        cardBrand: "mastercard",
        lastFour: "4444",
        expiryMonth: 8,
        expiryYear: 2029,
        cardStatus: "ACTIVE" as const,
        deliveryStatus: "DELIVERED" as const,
      },
    },
    {
      referenceNumber: "VC-APP-2026-003",
      customer: elena,
      cardType: "PHYSICAL_DEBIT" as const,
      requestType: "NEW_CARD" as const,
      deliveryPreference: "STANDARD_MAIL" as const,
      status: "PENDING_REVIEW" as const,
      riskLevel: "LOW" as const,
      reviewNote: null,
      reviewedBy: null,
      submittedAt: daysAgo(1),
      reviewedAt: null,
    },
    {
      referenceNumber: "VC-APP-2026-004",
      customer: marcus,
      cardType: "VIRTUAL_DEBIT" as const,
      requestType: "NEW_CARD" as const,
      deliveryPreference: "INSTANT_DIGITAL" as const,
      status: "ISSUED" as const,
      riskLevel: "LOW" as const,
      reviewNote: "Verified California residential address; virtual card issued.",
      reviewedBy: adminUser.id,
      submittedAt: daysAgo(11),
      reviewedAt: daysAgo(10),
      issueCard: {
        issuerCardReference: "iss_demo_marcus_8812",
        cardBrand: "visa",
        lastFour: "8812",
        expiryMonth: 5,
        expiryYear: 2029,
        cardStatus: "ACTIVE" as const,
        deliveryStatus: "DIGITAL_READY" as const,
      },
    },
    {
      referenceNumber: "VC-APP-2026-005",
      customer: hannah,
      cardType: "REPLACEMENT_CARD" as const,
      requestType: "REPLACEMENT" as const,
      deliveryPreference: "EXPRESS_COURIER" as const,
      replacementReason: "LOST_CARD" as const,
      existingCardBrand: "visa",
      existingCardLastFour: "3155",
      existingExpiryMonth: 11,
      existingExpiryYear: 2028,
      issuingBank: "VERICORE FINANCIAL",
      status: "PENDING_REVIEW" as const,
      riskLevel: "MEDIUM" as const,
      riskNotes: "Replacement requested for lost physical card; confirm address before blocking & re-issuing.",
      reviewNote: null,
      reviewedBy: null,
      submittedAt: daysAgo(2),
      reviewedAt: null,
    },
    {
      referenceNumber: "VC-APP-2026-006",
      customer: victor,
      cardType: "PHYSICAL_DEBIT" as const,
      requestType: "NEW_CARD" as const,
      deliveryPreference: "EXPRESS_COURIER" as const,
      status: "REJECTED" as const,
      riskLevel: "HIGH" as const,
      riskNotes: "Unverified email ownership and incomplete residential identity verification.",
      reviewNote: "Rejected due to unverified email and mismatched UK proof of address.",
      reviewedBy: adminUser.id,
      submittedAt: daysAgo(7),
      reviewedAt: daysAgo(6),
    },
    {
      referenceNumber: "VC-APP-2026-007",
      customer: sophia,
      cardType: "VIRTUAL_DEBIT" as const,
      requestType: "NEW_CARD" as const,
      deliveryPreference: "INSTANT_DIGITAL" as const,
      status: "APPROVED" as const,
      riskLevel: "LOW" as const,
      reviewNote: "Approved for Singapore digital banking account; pending final issuer confirmation.",
      reviewedBy: adminUser.id,
      submittedAt: daysAgo(3),
      reviewedAt: daysAgo(2),
    },
    {
      referenceNumber: "VC-APP-2026-008",
      customer: david,
      cardType: "PHYSICAL_DEBIT" as const,
      requestType: "NEW_CARD" as const,
      deliveryPreference: "STANDARD_MAIL" as const,
      status: "PENDING_REVIEW" as const,
      riskLevel: "LOW" as const,
      reviewNote: null,
      reviewedBy: null,
      submittedAt: daysAgo(1),
      reviewedAt: null,
    },
    {
      referenceNumber: "VC-APP-2026-009",
      customer: marcus,
      cardType: "REPLACEMENT_CARD" as const,
      requestType: "REPLACEMENT" as const,
      deliveryPreference: "STANDARD_MAIL" as const,
      replacementReason: "DAMAGED_CARD" as const,
      existingCardBrand: "mastercard",
      existingCardLastFour: "5521",
      existingExpiryMonth: 4,
      existingExpiryYear: 2027,
      issuingBank: "VERICORE FINANCIAL",
      status: "ADDITIONAL_INFO_REQUIRED" as const,
      riskLevel: "MEDIUM" as const,
      riskNotes: "Requested confirmation of updated San Francisco mailing suite.",
      reviewNote: "Requested mailing address confirmation prior to replacement dispatch.",
      reviewedBy: adminUser.id,
      submittedAt: daysAgo(5),
      reviewedAt: daysAgo(4),
    },
    {
      referenceNumber: "VC-APP-2026-010",
      customer: victor,
      cardType: "REPLACEMENT_CARD" as const,
      requestType: "REPLACEMENT" as const,
      deliveryPreference: "EXPRESS_COURIER" as const,
      replacementReason: "SUSPECTED_UNAUTHORIZED_ACTIVITY" as const,
      existingCardBrand: "visa",
      existingCardLastFour: "0341",
      existingExpiryMonth: 2,
      existingExpiryYear: 2027,
      issuingBank: "VERICORE FINANCIAL",
      status: "ESCALATED" as const,
      riskLevel: "CRITICAL" as const,
      riskNotes: "Suspected unauthorized activity flag requires Senior Fraud Operations review.",
      reviewNote: "Escalated to Security Operations to freeze account and verify caller identity.",
      reviewedBy: adminUser.id,
      submittedAt: daysAgo(2),
      reviewedAt: daysAgo(1),
    },
  ];

  let elenaPrimaryCardId: string | null = null;
  let elenaSecondCardId: string | null = null;

  for (const app of apps) {
    const createdApp = await prisma.cardApplication.create({
      data: {
        referenceNumber: app.referenceNumber,
        customerId: app.customer.customerId,
        cardType: app.cardType,
        requestType: app.requestType,
        deliveryPreference: app.deliveryPreference,
        replacementReason: app.replacementReason ?? null,
        existingCardBrand: app.existingCardBrand ?? null,
        existingCardLastFour: app.existingCardLastFour ?? null,
        existingExpiryMonth: app.existingExpiryMonth ?? null,
        existingExpiryYear: app.existingExpiryYear ?? null,
        issuingBank: app.issuingBank ?? null,
        status: app.status,
        riskLevel: app.riskLevel,
        riskNotes: app.riskNotes ?? null,
        reviewNote: app.reviewNote,
        reviewedBy: app.reviewedBy,
        submittedAt: app.submittedAt,
        reviewedAt: app.reviewedAt,
        isDemo: true,
      },
    });

    if (app.issueCard) {
      const issued = await prisma.issuedCard.create({
        data: {
          customerId: app.customer.customerId,
          applicationId: createdApp.id,
          issuerCardReference: app.issueCard.issuerCardReference,
          cardBrand: app.issueCard.cardBrand,
          lastFour: app.issueCard.lastFour,
          expiryMonth: app.issueCard.expiryMonth,
          expiryYear: app.issueCard.expiryYear,
          cardType: app.cardType,
          cardholderName: app.customer.fullName,
          cardStatus: app.issueCard.cardStatus,
          deliveryStatus: app.issueCard.deliveryStatus,
          isDemo: true,
          issuedAt: createdApp.reviewedAt ?? createdApp.submittedAt,
        },
      });
      if (app.referenceNumber === "VC-APP-2026-001") elenaPrimaryCardId = issued.id;
      if (app.referenceNumber === "VC-APP-2026-002") elenaSecondCardId = issued.id;
    }

    await prisma.emailLog.create({
      data: {
        applicationId: createdApp.id,
        recipient: app.customer.email,
        templateKey:
          app.status === "ISSUED"
            ? "card_issued"
            : app.status === "APPROVED"
              ? "application_approved"
              : "application_received",
        subject:
          app.status === "ISSUED"
            ? "Your VERICORE Card Is Ready"
            : app.status === "APPROVED"
              ? "Your VERICORE Card Application Has Been Approved"
              : "Your VERICORE Card Application Has Been Received",
        bodyPreview: `Demo banking notice for ${app.customer.fullName} (${app.referenceNumber})`,
        deliveryStatus: "SIMULATED",
        providerMessageId: `sim_seed_${app.referenceNumber}`,
        sentByAdminId: app.reviewedBy,
        sentAt: app.reviewedAt ?? app.submittedAt,
      },
    });
  }

  // 4. Seed Demo Card Replacement Requests (for Admin Replacements Queue)
  if (elenaSecondCardId) {
    await prisma.cardReplacement.create({
      data: {
        customerId: elena.customerId,
        previousCardId: elenaSecondCardId,
        reason: "DAMAGED_CARD",
        status: "PENDING_REVIEW",
        reviewNote: "Customer reported worn contactless chip on physical debit card.",
      },
    });
  }

  // 5. Seed Demo Transactions for Elena Vance
  await prisma.transaction.createMany({
    data: [
      {
        customerId: elena.customerId,
        cardId: elenaPrimaryCardId,
        reference: "TXN-DEMO-9012",
        merchant: "Direct Payroll Deposit — Meridian Logistics",
        category: "Direct Deposit",
        amountCents: 625000,
        type: "CREDIT",
        status: "COMPLETED",
        isDemo: true,
        createdAt: daysAgo(4),
      },
      {
        customerId: elena.customerId,
        cardId: elenaPrimaryCardId,
        reference: "TXN-DEMO-9013",
        merchant: "AWS Cloud Billing (Virtual Visa •••• 4242)",
        category: "Cloud & Software",
        amountCents: 18450,
        type: "DEBIT",
        status: "COMPLETED",
        isDemo: true,
        createdAt: daysAgo(3),
      },
      {
        customerId: elena.customerId,
        cardId: elenaSecondCardId,
        reference: "TXN-DEMO-9014",
        merchant: "Delta Air Lines Corporate Travel (•••• 4444)",
        category: "Travel",
        amountCents: 49200,
        type: "DEBIT",
        status: "COMPLETED",
        isDemo: true,
        createdAt: daysAgo(2),
      },
      {
        customerId: elena.customerId,
        cardId: elenaPrimaryCardId,
        reference: "TXN-DEMO-9015",
        merchant: "VERICORE Card Issuance Fee (Waived)",
        category: "Banking Service",
        amountCents: 0,
        type: "CARD_ISSUANCE",
        status: "COMPLETED",
        isDemo: true,
        createdAt: daysAgo(1),
      },
    ],
  });

  // 6. Seed Notifications for Elena Vance
  await prisma.notification.deleteMany({ where: { customerId: elena.customerId } });
  await prisma.notification.createMany({
    data: [
      {
        customerId: elena.customerId,
        type: "SUCCESS",
        title: "Virtual Debit Card Ready (•••• 4242)",
        message: "Your virtual Visa debit card has been issued and is ready for secure digital payments.",
      },
      {
        customerId: elena.customerId,
        type: "INFO",
        title: "Card Application VC-APP-2026-003 Received",
        message: "Your physical debit card application is currently awaiting review by our banking operations team.",
      },
    ],
  });

  // 7. Seed Audit Logs
  await prisma.auditLog.createMany({
    data: [
      {
        adminId: adminUser.id,
        action: "CARD_ISSUED",
        entityType: "CardApplication",
        entityId: "VC-APP-2026-001",
        metadata: { issuerCardReference: "iss_demo_elena_4242", lastFour: "4242" },
      },
      {
        adminId: adminUser.id,
        action: "APPLICATION_REJECTED",
        entityType: "CardApplication",
        entityId: "VC-APP-2026-006",
        metadata: { reason: "Unverified identity and email ownership" },
      },
      {
        adminId: adminUser.id,
        action: "APPLICATION_ESCALATED",
        entityType: "CardApplication",
        entityId: "VC-APP-2026-010",
        metadata: { reason: "Suspected unauthorized activity flag" },
      },
    ],
  });

  console.log("Digital Banking seed completed: 1 Admin, 6 Customers, 10 Card Applications, 3 Issued Cards.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
