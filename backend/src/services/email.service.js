import { env } from '../config/env.js';
import { getMailTransporter } from '../config/mailer.js';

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

  const companyLine = reminder.applicationId?.companyName
    ? `<p><strong>Application:</strong> ${reminder.applicationId.companyName} — ${reminder.applicationId.jobTitle}</p>`
    : '';

  const descriptionLine = reminder.description
    ? `<p>${reminder.description}</p>`
    : '';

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
          <p>Hi ${name || 'there'},</p>
          <p>Your reminder is now due:</p>
          <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 16px; background: #f8fafc;">
            <p style="margin: 0 0 6px;"><strong>${reminder.title}</strong></p>
            ${companyLine}
            ${descriptionLine}
            <p style="margin: 6px 0 0; font-size: 12px; color: #64748b;">
              Scheduled for ${reminder.reminderTime} (${reminder.timezone})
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
