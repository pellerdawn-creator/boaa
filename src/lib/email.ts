import { Resend } from "resend";
import { prisma } from "./prisma";

export type EmailTemplateKey =
  | "registration_confirmation"
  | "application_received"
  | "application_approved"
  | "card_issued"
  | "additional_info_requested"
  | "application_rejected"
  | "replacement_approved";

export interface TemplateContext {
  customerName: string;
  referenceNumber?: string;
  cardType?: string;
  status?: string;
  customMessage?: string;
  verificationUrl?: string;
}

export function renderEmailTemplate(
  templateKey: EmailTemplateKey,
  ctx: TemplateContext
): { subject: string; text: string; html: string } {
  const ref = ctx.referenceNumber ?? "VC-APP-PENDING";
  const noteBlock = ctx.customMessage
    ? `\nBanking Operations Note:\n${ctx.customMessage}\n`
    : "";

  let subject = "";
  let text = "";

  switch (templateKey) {
    case "registration_confirmation":
      subject = "Confirm Your VERICORE FINANCIAL Digital Banking Account";
      text = `Hello ${ctx.customerName},\n\nThank you for opening your VERICORE FINANCIAL digital banking account.\n\nPlease confirm your email ownership:${ctx.verificationUrl ? `\n${ctx.verificationUrl}` : ""}\n${noteBlock}\nIMPORTANT: VERICORE FINANCIAL will never ask you for your card PIN, CVV, or OTP via email.`;
      break;

    case "application_received":
      subject = "Your VERICORE Card Application Has Been Received";
      text = `Hello ${ctx.customerName},\n\nThank you for choosing VERICORE FINANCIAL.\n\nYour card application has been successfully submitted.\n\nApplication Reference: ${ref}\n\nStatus: Pending Review.\n${noteBlock}\nOur team will review your application and notify you of the next steps.`;
      break;

    case "application_approved":
      subject = "Your VERICORE Card Application Has Been Approved";
      text = `Hello ${ctx.customerName},\n\nGood news! Your card application has been approved.\n\nApplication Reference: ${ref}\n\nYour card issuance process has been initiated.\n${noteBlock}\nYou can track the progress of your card through your secure dashboard.`;
      break;

    case "card_issued":
      subject = "Your VERICORE Card Is Ready";
      text = `Hello ${ctx.customerName},\n\nYour card has been successfully issued.\n\nApplication Reference: ${ref}\n${noteBlock}\nLog in to your secure VERICORE FINANCIAL dashboard to access your available card services.\n\nFor your security, full card credentials, CVVs, and PINs are never sent in email messages.`;
      break;

    case "additional_info_requested":
      subject = `Action Required: Additional Information Needed — ${ref}`;
      text = `Hello ${ctx.customerName},\n\nOur banking operations team needs additional verification details before completing your card application (${ref}).\n${noteBlock}\nLog in to your VERICORE FINANCIAL dashboard to review this request.`;
      break;

    case "application_rejected":
      subject = `VERICORE Card Application Update — ${ref}`;
      text = `Hello ${ctx.customerName},\n\nThank you for applying with VERICORE FINANCIAL.\n\nAfter reviewing application ${ref}, we are unable to approve the request at this time.\n${noteBlock}\nContact VERICORE FINANCIAL Customer Support if you have questions.`;
      break;

    case "replacement_approved":
      subject = `Replacement Card Approved & Previous Card Blocked — ${ref}`;
      text = `Hello ${ctx.customerName},\n\nYour replacement card request (${ref}) has been approved. Your previous card has been permanently blocked for your protection and your new card issuance has been initiated.\n${noteBlock}\nLog in to your VERICORE FINANCIAL dashboard to view delivery status.`;
      break;
  }

  const escapedHtml = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br />");

  const html = `
  <div style="font-family: Arial, Helvetica, sans-serif; background:#F7F9FC; padding:32px 16px; color:#1A202C;">
    <div style="max-width:600px; margin:0 auto; background:#FFFFFF; border:1px solid #D9E1EC; border-radius:8px; overflow:hidden;">
      <div style="height:5px; background:#E31837;"></div>
      <div style="background:#012169; padding:20px 28px; color:#FFFFFF;">
        <div style="font-size:11px; letter-spacing:0.12em; text-transform:uppercase; color:#D9E1EC;">Digital Banking &amp; Card Services</div>
        <div style="font-size:20px; font-weight:700; margin-top:4px;">VERICORE FINANCIAL</div>
      </div>
      <div style="padding:28px; font-size:15px; line-height:1.6;">
        ${escapedHtml}
      </div>
      <div style="background:#F7F9FC; padding:16px 28px; font-size:12px; color:#4A5568; border-top:1px solid #D9E1EC;">
        <strong>IMPORTANT SECURITY NOTICE:</strong> VERICORE FINANCIAL will never ask you for your card PIN, CVV, OTP, or password via email, phone, or social media.
      </div>
    </div>
  </div>`;

  return { subject, text, html };
}

export async function sendAndLogEmail(params: {
  applicationId?: string | null;
  recipient: string;
  templateKey: EmailTemplateKey;
  subject: string;
  text: string;
  html: string;
  sentByAdminId?: string | null;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "VERICORE FINANCIAL <onboarding@resend.dev>";

  let deliveryStatus = "SIMULATED";
  let providerMessageId: string | null = null;

  if (apiKey && apiKey.startsWith("re_")) {
    try {
      const resend = new Resend(apiKey);
      const result = await resend.emails.send({
        from: fromEmail,
        to: params.recipient,
        subject: params.subject,
        text: params.text,
        html: params.html,
      });
      if (result.error) {
        deliveryStatus = "FAILED";
      } else {
        deliveryStatus = "SENT";
        providerMessageId = result.data?.id ?? null;
      }
    } catch {
      deliveryStatus = "FAILED";
    }
  } else {
    providerMessageId = `sim_email_${Date.now().toString(36)}`;
  }

  return prisma.emailLog.create({
    data: {
      applicationId: params.applicationId ?? null,
      recipient: params.recipient,
      templateKey: params.templateKey,
      subject: params.subject,
      bodyPreview: params.text.slice(0, 600),
      deliveryStatus,
      providerMessageId,
      sentByAdminId: params.sentByAdminId ?? null,
    },
  });
}
