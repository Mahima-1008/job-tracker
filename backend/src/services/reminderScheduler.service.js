import cron from 'node-cron';
import { Reminder } from '../models/Reminder.js';
import { sendReminderEmail } from './email.service.js';
import { createAndEmitNotification } from './notification.service.js';

let cronTask = null;

/**
 * Atomically claims due, unnotified, incomplete reminders and dispatches emails
 * if the owning user has emailRemindersEnabled=true.
 */
export async function processDueReminders() {
  const now = new Date();

  while (true) {
    const claimed = await Reminder.findOneAndUpdate(
      {
        completed: false,
        notified: false,
        dueAt: { $lte: now },
      },
      {
        $set: {
          notified: true,
          notifiedAt: new Date(),
        },
      },
      { new: true }
    )
      .populate('userId', 'name email emailRemindersEnabled')
      .populate('applicationId', 'companyName jobTitle');

    if (!claimed) break;

    const owner = claimed.userId;
    if (owner) {
      await createAndEmitNotification({
        userId: owner._id,
        title: 'Reminder Due',
        message: claimed.applicationId?.companyName
          ? `${claimed.title} (${claimed.applicationId.companyName})`
          : claimed.title,
        type: 'reminder_due',
        relatedId: claimed._id,
      });

      if (owner.email && owner.emailRemindersEnabled !== false) {
        await sendReminderEmail({
          to: owner.email,
          name: owner.name,
          reminder: claimed,
        });
      }
    }
  }
}

/**
 * Starts the node-cron background job checking for due reminders every minute.
 */
export function startReminderScheduler() {
  if (cronTask) return cronTask;

  cronTask = cron.schedule('* * * * *', () => {
    processDueReminders().catch((err) => {
      console.error('[ReminderScheduler] Error checking due reminders:', err?.message || err);
    });
  });

  console.log('Reminder scheduler started (runs every minute)');
  return cronTask;
}

export function stopReminderScheduler() {
  if (cronTask) {
    cronTask.stop();
    cronTask = null;
  }
}
