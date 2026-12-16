import { z } from "zod";

const FORBIDDEN_CREDENTIAL_KEYS = [
  "cvv",
  "cvc",
  "pin",
  "cardPin",
  "card_pin",
  "securityCode",
  "security_code",
  "ssn",
  "socialSecurityNumber",
  "social_security_number",
  "pan",
  "cardNumber",
  "card_number",
];

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full legal name is required").max(120),
    email: z.string().trim().email("Enter a valid email address").toLowerCase(),
    phone: z.string().trim().min(7, "Phone number is required").max(30),
    country: z.string().trim().min(2, "Country of residence is required").max(80),
    address: z.string().trim().max(220).optional(),
    dateOfBirth: z.string().trim().min(8, "Date of birth is required").max(20),
    password: z
      .string()
      .min(10, "Password must be at least 10 characters")
      .max(128)
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/[a-z]/, "Include at least one lowercase letter")
      .regex(/[0-9]/, "Include at least one number")
      .regex(/[^A-Za-z0-9]/, "Include at least one special character"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const mfaVerifySchema = z.object({
  code: z.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit verification code"),
});

export const cardApplicationSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full legal name is required").max(120),
    email: z.string().trim().email("Enter a valid email address").toLowerCase(),
    phone: z.string().trim().min(7, "Phone number is required").max(30),
    country: z.string().trim().min(2, "Country of residence is required").max(80),
    dateOfBirth: z.string().trim().min(4, "Date of birth is required").max(20),
    address: z.string().trim().max(220).optional(),
    cardType: z.enum(["VIRTUAL_DEBIT", "PHYSICAL_DEBIT", "REPLACEMENT_CARD"]),
    deliveryPreference: z.enum([
      "INSTANT_DIGITAL",
      "STANDARD_MAIL",
      "EXPRESS_COURIER",
    ]),
    // Replacement-only safe non-sensitive identification metadata
    replacementReason: z
      .enum([
        "LOST_CARD",
        "STOLEN_CARD",
        "DAMAGED_CARD",
        "EXPIRED_CARD",
        "SUSPECTED_UNAUTHORIZED_ACTIVITY",
      ])
      .optional(),
    existingCardBrand: z.string().trim().max(40).optional(),
    existingCardLastFour: z
      .string()
      .trim()
      .regex(/^\d{4}$/, "Provide masked last 4 digits only")
      .optional(),
    existingExpiryMonth: z.coerce.number().int().min(1).max(12).optional(),
    existingExpiryYear: z.coerce.number().int().min(2020).max(2040).optional(),
    issuingBank: z.string().trim().max(100).optional(),
    termsAccepted: z.literal(true, {
      errorMap: () => ({ message: "You must accept the Terms & Conditions." }),
    }),
    privacyAccepted: z.literal(true, {
      errorMap: () => ({ message: "You must accept the Privacy Policy." }),
    }),
  })
  .passthrough()
  .superRefine((val, ctx) => {
    for (const key of FORBIDDEN_CREDENTIAL_KEYS) {
      if (key in val && val[key] !== undefined && val[key] !== "") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Sensitive credential "${key}" must never be transmitted or stored by VERICORE FINANCIAL.`,
        });
      }
    }
    if (val.cardType === "REPLACEMENT_CARD" && !val.replacementReason) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please select a reason for card replacement.",
      });
    }
  });

export const adminReviewActionSchema = z.object({
  action: z.enum(["APPROVE", "REJECT", "REQUEST_INFO", "ESCALATE"]),
  reviewNote: z
    .string()
    .trim()
    .min(10, "An internal review note (minimum 10 characters) is required.")
    .max(2000),
  cardBrand: z.enum(["visa", "mastercard"]).default("visa"),
  identityVerificationStatus: z
    .enum(["PENDING", "VERIFIED", "ADDITIONAL_INFO_REQUIRED", "FLAGGED", "REJECTED"])
    .optional(),
  sendEmail: z.boolean().default(true),
});

export const cardReplacementRequestSchema = z.object({
  previousCardId: z.string().trim().min(1, "Select the card to replace"),
  reason: z.enum([
    "LOST_CARD",
    "STOLEN_CARD",
    "DAMAGED_CARD",
    "EXPIRED_CARD",
    "SUSPECTED_UNAUTHORIZED_ACTIVITY",
  ]),
});

export const adminReplacementActionSchema = z.object({
  action: z.enum(["BLOCK_AND_APPROVE", "ISSUE_REPLACEMENT", "REJECT"]),
  reviewNote: z
    .string()
    .trim()
    .min(10, "Review note (minimum 10 characters) is required.")
    .max(2000),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(30),
  country: z.string().trim().min(2).max(80),
  address: z.string().trim().max(220).optional(),
  dateOfBirth: z.string().trim().min(4).max(20),
});

export const adminEmailSendSchema = z.object({
  applicationId: z.string().trim().min(1, "Select an application"),
  templateKey: z.enum([
    "registration_confirmation",
    "application_received",
    "application_approved",
    "card_issued",
    "additional_info_requested",
    "application_rejected",
    "replacement_approved",
  ]),
  recipient: z.string().trim().email(),
  subject: z.string().trim().min(3).max(200),
  customMessage: z.string().trim().max(2000).optional(),
});
