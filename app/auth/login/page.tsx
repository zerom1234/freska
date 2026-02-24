import { LoginForm } from '@/components/auth/login-form';

export const metadata = {
  title: 'Connexion - AgriBou',
  description: 'Connectez-vous à votre compte AgriBou',
};

export default function LoginPage() {
  return <LoginForm />;
}
