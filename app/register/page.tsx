import { RegisterForm } from '@/components/forms/register-form'
import { RegistrationBrandingPanel } from '@/components/register/registration-branding-panel'
import { TwoColumnAuth, TwoColumnAuthForm, TwoColumnAuthPanel } from '@/components/ui/two-column-auth'

export default function RegisterPage() {
  return (
    <TwoColumnAuth>
      <TwoColumnAuthForm>
        <RegisterForm />
      </TwoColumnAuthForm>
      <TwoColumnAuthPanel>
        <RegistrationBrandingPanel />
      </TwoColumnAuthPanel>
    </TwoColumnAuth>
  )
}