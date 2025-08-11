import { LoginForm } from '@/components/forms/login-form'
import { BrandingPanel } from '@/components/login/branding-panel'
import { TwoColumnAuth, TwoColumnAuthForm, TwoColumnAuthPanel } from '@/components/ui/two-column-auth'

export default function LoginPage() {
  return (
    <TwoColumnAuth>
      <TwoColumnAuthForm>
        <LoginForm />
      </TwoColumnAuthForm>
      
      <TwoColumnAuthPanel>
        <BrandingPanel />
      </TwoColumnAuthPanel>
    </TwoColumnAuth>
  )
}