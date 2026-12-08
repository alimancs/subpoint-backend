export const BRAND = {
  primary: "#0F172A",       // dark slate — trust
  accent: "#C9A227",        // gold — matches sp-gold-text; adjust to your real token
  text: "#1a1a1a",
  muted: "#666666",
  border: "#e5e5e5",
  cardBg: "#ffffff",
  pageBg: "#f7f7f5",
  success: "#16A34A",
  danger: "#DC2626",
  warning: "#D97706",
};

// Replace with your real hosted assets once the brand is finalized
const LOGO_URL = "https://subpoint.ng/logo-horizontal.png";
const SUPPORT_EMAIL = "support@subpoint.ng";
const APP_URL = "https://subpoint.ng";

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => {
    const entities: Record<string, string> = {
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    };
    return entities[c];
  });
}

export function formatNaira(amount: number | string): string {
  const n = typeof amount === "number" ? amount : Number(amount);
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
  }).format(n);
}

export function formatLagosDate(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(date);
}

export function renderEmailLayout(subject: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="light" />
<meta name="supported-color-schemes" content="light" />
<title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0; padding:0; background-color:${BRAND.pageBg}; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${BRAND.pageBg};">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px; background-color:${BRAND.cardBg}; border:1px solid ${BRAND.border}; border-radius:14px; overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="padding:28px 32px 20px 32px; border-bottom:1px solid ${BRAND.border};">
              <img src="${LOGO_URL}" alt="Subpoint" width="160" height="auto"
                   style="display:block; max-width:160px; height:auto; border:0;" />
            </td>
          </tr>
          <!-- Body slot -->
          <tr>
            <td style="padding:28px 32px;">
              ${bodyHtml}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding:20px 32px 28px 32px; border-top:1px solid ${BRAND.border};">
              <p style="margin:0; font-size:12px; line-height:1.6; color:${BRAND.muted};">
                Subpoint — Simplify your everyday digital payment.<br/>
                Need help? <a href="mailto:${SUPPORT_EMAIL}" style="color:${BRAND.accent}; text-decoration:none;">${SUPPORT_EMAIL}</a>
                &nbsp;·&nbsp;
                <a href="${APP_URL}" style="color:${BRAND.muted}; text-decoration:none;">${APP_URL.replace(/^https?:\/\//, "")}</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}