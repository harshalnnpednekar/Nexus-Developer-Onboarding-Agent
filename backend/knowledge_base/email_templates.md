# HR Completion Email Template

## Subject
Welcome Aboard, {persona.name}! - Onboarding Complete

## Body (HTML)
<div>
  <h2>Congratulations {persona.name}!</h2>
  <p>You have successfully completed your initial onboarding for the <strong>{persona.role}</strong> position at [Company Name].</p>
  
  <p><strong>Onboarding Summary:</strong></p>
  <ul>
    <li>Time taken: {timeOnboarding}</li>
    <li>Assessment score: {confidenceScore}</li>
  </ul>
  
  <p>Your systems access is now fully provisioned. Please sync up with your Engineering Manager for your first sprint assignments.</p>
  
  <p>Best Regards,</p>
  <p><strong>[HR Manager Name]</strong><br/>
  [HR Manager Title], [Company Name]</p>
</div>

## Body (Plain Text)
Congratulations {persona.name}!

You have successfully completed your initial onboarding for the {persona.role} position at [Company Name].

Onboarding Summary:
- Time taken: {timeOnboarding}
- Assessment score: {confidenceScore}

Your systems access is now fully provisioned. Please sync up with your Engineering Manager for your first sprint assignments.

Best Regards,
[HR Manager Name]
[HR Manager Title], [Company Name]
