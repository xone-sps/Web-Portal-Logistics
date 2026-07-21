<template>
  <v-container class="condition" style="min-height: 100vh">
    <section class="condition-content">
      <h1 class="headline mb-6">Account Deletion Request</h1>

      <div class="app-info mb-6">
        <h2 class="title">About {{ appName }}</h2>
        <p>This is the official account deletion page for {{ appName }}, developed by {{ developerName }}.</p>
      </div>

      <div class="visual-guide mb-6">
        <h2 class="title">Visual Guide to Delete Your Account</h2>
        <div class="steps-grid">
          <div class="step-card">
            <div class="step-number">1</div>
            <img
                src="@/assets/images/customer/step1.png"
                alt="Open Profile Settings"
                class="step-image"
            />
            <p class="step-description">Open {{ appName }} and tap on your profile icon</p>
          </div>

          <div class="step-card">
            <div class="step-number">2</div>
            <img
                src="@/assets/images/customer/step2.png"
                alt="Navigate to Account"
                class="step-image"
            />
            <p class="step-description">Scroll down and select "Delete Account"</p>
          </div>

          <div class="step-card">
            <div class="step-number">3</div>
            <img
                src="@/assets/images/customer/step3.png"
                alt="Find Delete Option"
                class="step-image"
            />
            <p class="step-description">Tap on "Delete Account"</p>
          </div>

          <div class="step-card">
            <div class="step-number">4</div>
            <img
                src="@/assets/images/customer/step4.png"
                alt="Confirm Delete Account"
                class="step-image"
            />
            <p class="step-description">Confirm to permanently delete your account and follow the final instructions</p>
          </div>
        </div>
      </div>

      <div class="deletion-steps mb-6">
        <h2 class="title">How to Request Account Deletion</h2>
        <ol class="steps-list">
          <li>Send an email to <strong>{{ supportEmail }}</strong> from your email address</li>
          <li>Include your username (phone number) or account ID in the email</li>
          <li>Use the subject line "Account Deletion Request"</li>
          <li>We will process your request within 30 days and send a confirmation email</li>
        </ol>
      </div>

      <div class="data-handling mb-6">
        <h2 class="title">Data Handling Information</h2>

        <h3 class="subtitle">Data That Will Be Deleted:</h3>
        <ul class="data-list">
          <li>Personal profile information</li>
          <li>Account preferences and settings</li>
          <li>User-generated content</li>
          <li>Activity history</li>
        </ul>

        <h3 class="subtitle">Data That Will Be Retained:</h3>
        <ul class="data-list">
          <li>Transaction records (retained for 7 years for legal compliance)</li>
          <li>Communication logs related to support tickets (retained for 2 years)</li>
          <li>Anonymized usage analytics</li>
        </ul>

        <div class="retention-notice mt-4">
          <p>Data Retention Period: We will completely remove all deletable data within 90 days of account deletion. Some data may be retained longer for legal, security, or business requirements as specified above.</p>
        </div>
      </div>

      <div class="additional-info">
        <p>For any questions about the account deletion process, please contact our support team at {{ supportEmail }}</p>
      </div>
    </section>
  </v-container>
</template>

<script>
export default {
  name: "UserCustomerDeleteAccountPage",
  data() {
    return {
      appName: "HAL Express",
      developerName: "HOUNG AH LOUN TECHNOLOGY COMPANY LIMITED",
      supportEmail: "info@haltech.la"
    };
  }
};
</script>

<style lang="scss" scoped>
/* Mobile-first, fluid responsive layout.
   Typography uses clamp() so it scales smoothly across screen sizes
   instead of jumping at fixed breakpoints. */
.condition {
  padding: clamp(16px, 4vw, 40px);

  &-content {
    font-size: 16px;
    line-height: 1.6;
    max-width: 1200px;
    margin: 0 auto;
    width: 100%;

    p {
      margin-bottom: 12px;
      overflow-wrap: break-word;
    }

    .headline {
      font-size: 28px;
      font-weight: 700;
      color: #1a1a1a;
      margin-bottom: 24px;
    }

    .title {
      font-size: 20px;
      font-weight: 600;
      color: #2c3e50;
      margin-bottom: 16px;
    }

    .subtitle {
      font-size: 18px;
      font-weight: 500;
      color: #34495e;
      margin: 16px 0 8px;
    }

    /* Auto-fit grid: reflows from 4 columns on desktop down to
       a single column on phones, with no fixed column count. */
    .steps-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr));
      gap: clamp(16px, 3vw, 28px);
      margin: clamp(20px, 4vw, 32px) 0;
    }

    .step-card {
      background: #ffffff;
      border-radius: 12px;
      padding: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      position: relative;
      display: flex;
      flex-direction: column;

      .step-number {
        position: absolute;
        top: -12px;
        left: -12px;
        width: 36px;
        height: 36px;
        background: #2c3e50;
        color: white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
        font-size: 20px;
        z-index: 1;
      }

      .step-image {
        width: 100%;
        height: auto;
        /* Keep screenshots compact — shorter display height so cards
           don't get too tall, while still showing the full image. */
        max-height: min(38vh, 340px);
        object-fit: contain;
        background: #f5f6f8;
        border-radius: 8px;
        margin-bottom: 16px;
      }

      .step-description {
        font-size: 16px;
        color: #516175;
        text-align: center;
        margin: 0;
        margin-top: auto;
      }
    }

    .steps-list, .data-list {
      padding-left: 24px;
      margin-bottom: 16px;

      li {
        margin-bottom: 12px;
        line-height: 1.5;
      }
    }

    .retention-notice {
      background-color: #f8f9fa;
      padding: 16px;
      border-radius: 8px;

      p {
        font-size: 16px;
        color: #516175;
        margin: 0;
      }
    }
  }
}
</style>
