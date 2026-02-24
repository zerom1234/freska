import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
});

export const registerSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
  fullName: z.string().min(2, 'Le nom complet doit contenir au moins 2 caractères'),
});

export const farmerRegistrationSchema = z.object({
  businessName: z.string().min(2, 'Le nom du business doit contenir au moins 2 caractères'),
  description: z.string().min(10, 'La description doit contenir au moins 10 caractères'),
  location: z.string().min(2, 'La localisation doit contenir au moins 2 caractères'),
});

export const productSchema = z.object({
  name: z.string().min(2, 'Le nom du produit doit contenir au moins 2 caractères'),
  description: z.string().min(10, 'La description doit contenir au moins 10 caractères'),
  price: z.number().positive('Le prix doit être positif'),
  stock: z.number().int().nonnegative('Le stock ne peut pas être négatif'),
  category: z.string().min(2, 'La catégorie doit contenir au moins 2 caractères'),
});
