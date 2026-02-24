import { FarmerRegisterForm } from '@/components/auth/farmer-register-form';

export const metadata = {
  title: 'Inscription Agriculteur - AgriBou',
  description: 'Inscrivez-vous comme agriculteur sur AgriBou',
};

export default function FarmerRegisterPage() {
  return <FarmerRegisterForm />;
}
