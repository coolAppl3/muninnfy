import { emailTransporter } from './initTransporter';
import accountVerificationEmailTemplate, {
  AccountVerificationEmailTemplate,
} from './emailTemplates/accountVerificationEmailTemplate';
import emailUpdateStartEmailTemplate, {
  EmailUpdateStartEmailTemplate,
} from './emailTemplates/emailChangeStartEmailTemplate';
import accountRecoveryEmailTemplate, {
  AccountRecoveryEmailTemplate,
} from './emailTemplates/accountRecoveryEmailTemplate';
import accountDeletionEmailTemplate, {
  AccountDeletionEmailTemplate,
} from './emailTemplates/accountDeletionEmailTemplate';
import { NodemailerError } from 'nodemailer';

type SendEmailService = {
  receiver: string;
  subject: string;
  html: string;
};

type SendEmailServiceData = {
  emailSent: boolean;
  quotaReached: boolean;
};

async function sendEmailService({
  receiver,
  subject,
  html,
}: SendEmailService): Promise<SendEmailServiceData> {
  try {
    const { accepted } = await emailTransporter.sendMail({
      from: `Muninnfy <no-reply@${process.env.TRANSPORTER_EMAIL}>`,
      to: receiver,
      subject,
      html,
    });

    const emailSent: boolean = accepted.length > 0;

    if (!emailSent) {
      return {
        emailSent: false,
        quotaReached: false,
      };
    }

    return {
      emailSent,
      quotaReached: false,
    };
  } catch (err: unknown) {
    console.log(err);

    if (!isNodeMailerError(err)) {
      return {
        emailSent: false,
        quotaReached: false,
      };
    }

    if (err.response === 'Sending rate or daily sending limit exceeded. Retry later.') {
      return {
        emailSent: false,
        quotaReached: true,
      };
    }

    return {
      emailSent: false,
      quotaReached: false,
    };
  }
}

function isNodeMailerError(err: unknown): err is NodemailerError {
  if (typeof err !== 'object' || err === null) {
    return false;
  }

  if (!('response' in err) || !('responseCode' in err)) {
    return false;
  }

  return true;
}

export async function sendAccountVerificationEmailService(
  payload: { receiver: string } & AccountVerificationEmailTemplate
): Promise<SendEmailServiceData> {
  const { receiver, ...rest } = payload;

  return await sendEmailService({
    receiver,
    subject: 'Muninnfy - Account Verification',
    html: accountVerificationEmailTemplate({ ...rest }),
  });
}

export async function sendEmailUpdateStartEmailService(
  payload: { receiver: string } & EmailUpdateStartEmailTemplate
): Promise<SendEmailServiceData> {
  const { receiver, ...rest } = payload;

  return await sendEmailService({
    receiver,
    subject: 'Muninnfy - Email Change',
    html: emailUpdateStartEmailTemplate({ ...rest }),
  });
}

export async function sendAccountRecoveryEmailService(
  payload: { receiver: string } & AccountRecoveryEmailTemplate
): Promise<SendEmailServiceData> {
  const { receiver, ...rest } = payload;

  return await sendEmailService({
    receiver,
    subject: 'Muninnfy - Account Recovery',
    html: accountRecoveryEmailTemplate({ ...rest }),
  });
}

export async function sendAccountDeletionEmailService(
  payload: { receiver: string } & AccountDeletionEmailTemplate
): Promise<SendEmailServiceData> {
  const { receiver, ...rest } = payload;

  return await sendEmailService({
    receiver,
    subject: 'Muninnfy - Account Deletion',
    html: accountDeletionEmailTemplate({ ...rest }),
  });
}
