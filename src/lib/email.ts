import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM = process.env.EMAIL_FROM || 'noreply@fairwayforgood.com'
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://fairwayforgood.com'

export async function sendWelcomeEmail(email: string, name: string) {
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: 'Welcome to Fairway for Good 🏌️',
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#13131a;color:#f0f0f5;padding:40px;border-radius:16px;">
        <h1 style="color:#7fff6e;font-size:28px;margin-bottom:8px;">Welcome, ${name}! 🎉</h1>
        <p style="color:#8888aa;font-size:16px;margin-bottom:24px;">You're now part of Fairway for Good — where every golf score makes a difference.</p>
        <div style="background:#1c1c28;border-radius:12px;padding:24px;margin-bottom:24px;">
          <h2 style="font-size:18px;margin-bottom:12px;">What's next?</h2>
          <ul style="color:#8888aa;line-height:1.8;">
            <li>Enter your 5 latest Stableford scores</li>
            <li>Check your charity contribution settings</li>
            <li>Watch for the monthly draw results</li>
          </ul>
        </div>
        <a href="${APP_URL}/user" style="background:#7fff6e;color:#0a0a0f;padding:14px 28px;border-radius:10px;text-decoration:none;font-weight:700;display:inline-block;">Go to Dashboard →</a>
      </div>
    `,
  })
}

export async function sendDrawResultsEmail(
  email: string,
  name: string,
  drawnNumbers: number[],
  matchCount: number,
  prize: number | null
) {
  const subject = prize
    ? `🏆 You won £${prize.toFixed(2)} in the Fairway draw!`
    : `April Draw Results — Your Fairway for Good Update`

  await resend.emails.send({
    from: FROM,
    to: email,
    subject,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#13131a;color:#f0f0f5;padding:40px;border-radius:16px;">
        <h1 style="color:#7fff6e;font-size:24px;">Monthly Draw Results 🎰</h1>
        <p style="color:#8888aa;">Hi ${name}, here are this month's results.</p>
        <div style="background:#1c1c28;border-radius:12px;padding:24px;margin:20px 0;">
          <p style="color:#8888aa;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:12px;">Drawn Numbers</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            ${drawnNumbers.map(n => `<span style="background:#2a2a3a;border-radius:50%;width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:16px;">${n}</span>`).join('')}
          </div>
        </div>
        ${prize ? `
          <div style="background:rgba(127,255,110,0.08);border:1px solid rgba(127,255,110,0.3);border-radius:12px;padding:24px;margin:20px 0;">
            <h2 style="color:#7fff6e;margin:0 0 8px;">Congratulations! You matched ${matchCount} numbers!</h2>
            <p style="font-size:28px;font-weight:800;color:#7fff6e;margin:0;">Prize: £${prize.toFixed(2)}</p>
            <p style="color:#8888aa;margin-top:8px;">Please log in to submit your verification proof.</p>
          </div>
          <a href="${APP_URL}/user" style="background:#7fff6e;color:#0a0a0f;padding:14px 28px;border-radius:10px;text-decoration:none;font-weight:700;display:inline-block;">Claim Prize →</a>
        ` : `
          <p style="color:#8888aa;">You matched <strong style="color:#f0f0f5;">${matchCount}</strong> number${matchCount !== 1 ? 's' : ''} this month. Keep playing — good luck next draw!</p>
          <a href="${APP_URL}/user" style="background:#1c1c28;color:#f0f0f5;padding:14px 28px;border-radius:10px;text-decoration:none;font-weight:700;display:inline-block;border:1px solid #2a2a3a;">View Dashboard →</a>
        `}
      </div>
    `,
  })
}

export async function sendWinnerVerificationEmail(
  email: string,
  name: string,
  prize: number,
  matchType: string
) {
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: `🏆 Prize Approved! £${prize.toFixed(2)} on its way`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#13131a;color:#f0f0f5;padding:40px;border-radius:16px;">
        <h1 style="color:#f5c842;">Prize Approved! 🏆</h1>
        <p>Hi ${name}, your ${matchType} submission has been verified.</p>
        <div style="background:#1c1c28;border-radius:12px;padding:24px;margin:20px 0;">
          <p style="color:#8888aa;font-size:13px;text-transform:uppercase;">Prize Amount</p>
          <p style="font-size:36px;font-weight:800;color:#f5c842;margin:8px 0;">£${prize.toFixed(2)}</p>
        </div>
        <p style="color:#8888aa;">Your payout is being processed. You'll receive it within 3–5 business days.</p>
      </div>
    `,
  })
}

export async function sendSubscriptionCancelledEmail(email: string, name: string, endDate: string) {
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: 'Your Fairway for Good subscription has been cancelled',
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#13131a;color:#f0f0f5;padding:40px;border-radius:16px;">
        <h1 style="color:#ff6b6b;">Subscription Cancelled</h1>
        <p>Hi ${name}, your subscription has been cancelled.</p>
        <p style="color:#8888aa;">You'll have access until <strong style="color:#f0f0f5;">${endDate}</strong>.</p>
        <p style="color:#8888aa;">We're sorry to see you go. You can resubscribe anytime.</p>
        <a href="${APP_URL}" style="background:#7fff6e;color:#0a0a0f;padding:14px 28px;border-radius:10px;text-decoration:none;font-weight:700;display:inline-block;margin-top:16px;">Resubscribe →</a>
      </div>
    `,
  })
}
