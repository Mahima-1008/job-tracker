import { env } from '../config/env.js';
import { getMailTransporter } from '../config/mailer.js';

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Sends a follow-up reminder email safely without throwing unhandled errors
 * or exposing SMTP credentials.
 */
export async function sendReminderEmail({ to, name, reminder }) {
  const transporter = getMailTransporter();
  if (!transporter) {
    console.info(
      `[ReminderEmail] SMTP not configured; skipped email for reminder ${reminder._id}`
    );
    return { sent: false, reason: 'smtp_not_configured' };
  }

  const safeName = escapeHtml(name || 'there');
  const safeTitle = escapeHtml(reminder.title);
  const safeDescription = escapeHtml(reminder.description || '');
  const safeTime = escapeHtml(reminder.reminderTime);
  const safeTz = escapeHtml(reminder.timezone);
  const safeCompany = reminder.applicationId?.companyName
    ? escapeHtml(reminder.applicationId.companyName)
    : '';
  const safeJobTitle = reminder.applicationId?.jobTitle
    ? escapeHtml(reminder.applicationId.jobTitle)
    : '';

  const companyLine = safeCompany
    ? `<p><strong>Application:</strong> ${safeCompany} — ${safeJobTitle}</p>`
    : '';

  const descriptionLine = safeDescription ? `<p>${safeDescription}</p>` : '';

  try {
    await transporter.sendMail({
      from: env.SMTP_FROM,
      to,
      subject: `JobTrack Reminder: ${reminder.title}`,
      text: [
        `Hi ${name || 'there'},`,
        '',
        `Reminder due: ${reminder.title}`,
        reminder.applicationId?.companyName
          ? `Application: ${reminder.applicationId.companyName} — ${reminder.applicationId.jobTitle}`
          : '',
        reminder.description || '',
        `Scheduled: ${reminder.reminderTime} (${reminder.timezone})`,
      ]
        .filter(Boolean)
        .join('\n'),
      html: `
        <div style="font-family: sans-serif; color: #0f172a; line-height: 1.5;">
          <h2 style="margin-bottom: 8px;">JobTrack Follow-Up Reminder</h2>
          <p>Hi ${safeName},</p>
          <p>Your reminder is now due:</p>
          <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 16px; background: #f8fafc;">
            <p style="margin: 0 0 6px;"><strong>${safeTitle}</strong></p>
            ${companyLine}
            ${descriptionLine}
            <p style="margin: 6px 0 0; font-size: 12px; color: #64748b;">
              Scheduled for ${safeTime} (${safeTz})
            </p>
          </div>
        </div>
      `,
    });

    return { sent: true };
  } catch (err) {
    console.error(
      `[ReminderEmail] Failed to deliver reminder ${reminder._id}:`,
      err?.message || 'Unknown mail error'
    );
    return { sent: false, reason: 'delivery_failed' };
  }
}
