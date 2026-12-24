// Sends through Brevo's HTTPS API (Render's free plan blocks SMTP).
async function sendResetEmail(to, name, link) {
  const { BREVO_API_KEY, MAIL_FROM, NODE_ENV } = process.env;
  if (!BREVO_API_KEY || !MAIL_FROM) {
    if (NODE_ENV !== "production") console.log(`Password reset link for ${to}: ${link}`);
    else console.error("Email is not configured: set BREVO_API_KEY and MAIL_FROM.");
    return;
  }
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": BREVO_API_KEY, "content-type": "application/json" },
    body: JSON.stringify({
      sender: { name: "Visitor Management System", email: MAIL_FROM },
      to: [{ email: to, name }],
      subject: "Reset your VMS password",
      textContent: `Hello ${name},\n\nOpen this link to set a new password. It works once, for 30 minutes:\n${link}\n\nIf you did not ask for this, ignore this email.`
    })
  });
  if (!response.ok) throw new Error(`Email service replied ${response.status}: ${await response.text()}`);
}

module.exports = { sendResetEmail };
