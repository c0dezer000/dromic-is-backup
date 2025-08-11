import { ForgotPasswordForm } from '@/components/forms/forgot-password-form'
import { BrandingPanel } from '@/components/login/branding-panel'
import { TwoColumnAuth, TwoColumnAuthForm, TwoColumnAuthPanel } from '@/components/ui/two-column-auth'

export default function ForgotPasswordPage() {
  return (
    <TwoColumnAuth>
      <TwoColumnAuthForm>
        <ForgotPasswordForm />
      </TwoColumnAuthForm>
      
      <TwoColumnAuthPanel>
        <BrandingPanel />
      </TwoColumnAuthPanel>
    </TwoColumnAuth>
  )
}

export const metadata = {
  title: 'Forgot Password - DROMIC-IS',
  description: 'Reset your DROMIC-IS account password securely.',
}