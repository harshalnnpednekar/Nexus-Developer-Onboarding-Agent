const { Resend } = require('resend');
const dotenv = require('dotenv');

dotenv.config();

/**
 * Sends a high-premium completion email to the HR team.
 */
const sendCompletionEmail = async (user, session, scoreData, recipientEmail) => {
    // Re-initialize Resend client
    const resend = new Resend(process.env.RESEND_API_KEY);
    
    try {
        const { score } = scoreData;
        
        const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: 'Inter', -apple-system, sans-serif; color: #1e293b; background-color: #f8fafc; margin: 0; padding: 0; }
                .container { max-width: 600px; margin: 40px auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1); }
                .header { background: #0f172a; padding: 40px; text-align: center; color: white; }
                .header h1 { margin: 0; font-size: 16px; font-weight: 800; text-transform: uppercase; letter-spacing: 2px; }
                .content { padding: 40px; line-height: 1.8; }
                .content h2 { color: #0f172a; font-size: 24px; margin-top: 0; }
                .summary { background: #f8fafc; padding: 24px; border-radius: 12px; margin: 24px 0; border: 1px solid #e2e8f0; }
                .summary p { margin: 0 0 10px 0; font-weight: 700; color: #475569; font-size: 14px; text-transform: uppercase; }
                .summary ul { margin: 0; padding-left: 20px; color: #1e293b; }
                .footer { padding: 30px; border-top: 1px solid #f1f5f9; text-align: left; background: #ffffff; font-size: 11px; color: #94a3b8; }
                .signature { margin-top: 30px; padding-top: 20px; border-top: 1px solid #f1f5f9; }
                .signature strong { color: #0f172a; display: block; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>[Company Name]</h1>
                </div>
                <div class="content">
                    <h2>Congratulations ${user.name}!</h2>
                    <p>You have successfully completed your initial onboarding for the <strong>${user.role}</strong> position at [Company Name].</p>
                    
                    <div class="summary">
                        <p>Onboarding Summary:</p>
                        <ul>
                            <li>Time taken: 2 minutes</li>
                            <li>Assessment score: ${score}%</li>
                        </ul>
                    </div>
                    
                    <p>Your systems access is now fully provisioned. Please sync up with your Engineering Manager for your first sprint assignments.</p>
                    
                    <div class="signature">
                        <p>Best Regards,</p>
                        <strong>[HR Manager Name]</strong>
                        <span>[HR Manager Title], [Company Name]</span>
                    </div>
                </div>
                <div class="footer">
                    Sent via Project Nexus Onboarding Agent • Ref: ${session.sessionId.substring(0,8)}
                </div>
            </div>
        </body>
        </html>
        `;

        const { data, error } = await resend.emails.send({
            from: 'Nexus Onboarding <onboarding@resend.dev>',
            to: recipientEmail || process.env.HR_EMAIL || 'recipient@example.com',
            subject: `Welcome Aboard, ${user.name}! - Onboarding Complete`,
            html: html,
        });

        if (error) {
            console.error("Resend Error:", error);
            return { success: false, error };
        }

        return { success: true, data };
    } catch (err) {
        console.error("Email Service Error:", err);
        return { success: false, error: err.message };
    }
};

module.exports = {
    sendCompletionEmail
};
