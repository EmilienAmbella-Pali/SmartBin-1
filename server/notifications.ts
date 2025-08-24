import { MailService } from '@sendgrid/mail';
import twilio from 'twilio';

// Initialize services
const mailService = new MailService();
mailService.setApiKey(process.env.SENDGRID_API_KEY!);

const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID!,
  process.env.TWILIO_AUTH_TOKEN!
);

const FROM_PHONE = process.env.TWILIO_PHONE_NUMBER!;
const FROM_EMAIL = 'noreply@smartbin.app'; // You may need to verify this domain in SendGrid

export interface NotificationData {
  emails: string[];
  phones: string[];
  binColor: string;
  binName: string;
  collectionDate?: Date;
  isFirstBin?: boolean;
}

export async function sendBinCreationNotification(data: NotificationData) {
  const message = `Hello! Your ${data.binColor} bin (${data.binName}) has been created!`;
  
  // Send SMS to all phone numbers
  for (const phone of data.phones) {
    try {
      await twilioClient.messages.create({
        body: message,
        from: FROM_PHONE,
        to: phone
      });
      console.log(`SMS sent to ${phone}: ${message}`);
    } catch (error) {
      console.error(`Failed to send SMS to ${phone}:`, error);
    }
  }

  // Send emails
  for (const email of data.emails) {
    try {
      await mailService.send({
        to: email,
        from: FROM_EMAIL,
        subject: `SmartBin: ${data.binColor} bin created`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #22c55e;">SmartBin Confirmation</h2>
            <p>${message}</p>
            <p>You'll receive automatic reminders:</p>
            <ul>
              <li>Day before collection at 5 PM</li>
              <li>Collection day at 6 AM</li>
            </ul>
            <p style="color: #666;">Best regards,<br>SmartBin Team</p>
          </div>
        `
      });
      console.log(`Email sent to ${email}: ${message}`);
    } catch (error) {
      console.error(`Failed to send email to ${email}:`, error);
    }
  }

  // Send welcome email if it's the first bin
  if (data.isFirstBin) {
    await sendWelcomeEmail(data.emails);
  }
}

export async function sendWelcomeEmail(emails: string[]) {
  const welcomeHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h1 style="color: #22c55e;">Welcome to SmartBin! 🚮</h1>
      <p style="font-size: 16px;">You're just a few steps away from effortless bin management! 🎉</p>
      
      <h3 style="color: #1f2937;">Get Started:</h3>
      <ol style="font-size: 14px; line-height: 1.6;">
        <li>Add your address and select your bin colours with designated collection dates.</li>
        <li>Add phone numbers for all residents to stay informed.</li>
      </ol>

      <h3 style="color: #1f2937;">Stay on Track:</h3>
      <p style="font-size: 14px;">Receive timely bin collection reminders:</p>
      <ul style="font-size: 14px; line-height: 1.6;">
        <li>Day-before notifications to plan ahead</li>
        <li>Morning reminders to ensure you're ready</li>
      </ul>

      <p style="font-size: 16px; color: #22c55e; font-weight: bold;">
        Sign up now and enjoy a smarter way to manage your waste! 💚
      </p>
      
      <p style="color: #666; font-size: 12px; margin-top: 30px;">
        Best regards,<br>The SmartBin Team
      </p>
    </div>
  `;

  for (const email of emails) {
    try {
      await mailService.send({
        to: email,
        from: FROM_EMAIL,
        subject: 'Welcome to SmartBin! 🚮',
        html: welcomeHtml
      });
      console.log(`Welcome email sent to ${email}`);
    } catch (error) {
      console.error(`Failed to send welcome email to ${email}:`, error);
    }
  }
}

export async function sendDayBeforeReminder(data: NotificationData) {
  const message = `Hello, your ${data.binColor} bin collection is due tomorrow!`;
  
  // Send SMS
  for (const phone of data.phones) {
    try {
      await twilioClient.messages.create({
        body: message,
        from: FROM_PHONE,
        to: phone
      });
      console.log(`Day-before SMS sent to ${phone}`);
    } catch (error) {
      console.error(`Failed to send day-before SMS to ${phone}:`, error);
    }
  }

  // Send emails
  for (const email of data.emails) {
    try {
      await mailService.send({
        to: email,
        from: FROM_EMAIL,
        subject: `SmartBin Reminder: ${data.binColor} bin due tomorrow`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #f59e0b;">Collection Reminder</h2>
            <p style="font-size: 16px;">${message}</p>
            <p style="color: #666;">Don't forget to put your bin out tonight!</p>
            <p style="color: #666;">Best regards,<br>SmartBin Team</p>
          </div>
        `
      });
      console.log(`Day-before email sent to ${email}`);
    } catch (error) {
      console.error(`Failed to send day-before email to ${email}:`, error);
    }
  }
}

export async function sendCollectionDayReminder(data: NotificationData) {
  const message = `Hello, your ${data.binColor} bin is due today!`;
  
  // Send SMS
  for (const phone of data.phones) {
    try {
      await twilioClient.messages.create({
        body: message,
        from: FROM_PHONE,
        to: phone
      });
      console.log(`Collection day SMS sent to ${phone}`);
    } catch (error) {
      console.error(`Failed to send collection day SMS to ${phone}:`, error);
    }
  }

  // Send emails
  for (const email of data.emails) {
    try {
      await mailService.send({
        to: email,
        from: FROM_EMAIL,
        subject: `SmartBin Alert: ${data.binColor} bin collection today`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #ef4444;">Collection Today!</h2>
            <p style="font-size: 16px;">${message}</p>
            <p style="color: #666;">Make sure your bin is out for collection!</p>
            <p style="color: #666;">Best regards,<br>SmartBin Team</p>
          </div>
        `
      });
      console.log(`Collection day email sent to ${email}`);
    } catch (error) {
      console.error(`Failed to send collection day email to ${email}:`, error);
    }
  }
}

export async function scheduleReminders(
  binId: string, 
  collectionDates: Date[], 
  notificationData: NotificationData
) {
  // This function would integrate with a job scheduler like node-cron
  // For now, we'll create a simple in-memory scheduler
  for (const date of collectionDates) {
    const dayBefore = new Date(date);
    dayBefore.setDate(dayBefore.getDate() - 1);
    dayBefore.setHours(17, 0, 0, 0); // 5 PM day before

    const collectionDay = new Date(date);
    collectionDay.setHours(6, 0, 0, 0); // 6 AM collection day

    // Schedule day-before reminder
    const dayBeforeDelay = dayBefore.getTime() - Date.now();
    if (dayBeforeDelay > 0) {
      setTimeout(() => {
        sendDayBeforeReminder(notificationData);
      }, dayBeforeDelay);
    }

    // Schedule collection day reminder
    const collectionDayDelay = collectionDay.getTime() - Date.now();
    if (collectionDayDelay > 0) {
      setTimeout(() => {
        sendCollectionDayReminder(notificationData);
      }, collectionDayDelay);
    }
  }
}