import { NextRequest, NextResponse } from 'next/server';
import { createUser } from '@/lib/auth';
import { supabase } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    // Vérifier qu'il n'y a pas déjà d'admin
    const { data: existingAdmin } = await supabase
      .from('users')
      .select('*')
      .eq('role', 'admin')
      .eq('email', 'admin@freska.fr')
      .single();

    if (existingAdmin) {
      return NextResponse.json(
        { error: 'Un compte admin existe déjà' },
        { status: 400 }
      );
    }

    // Créer le compte admin avec l'ancien système bcrypt
    const admin = await createUser(
      'admin@freska.fr',
      'admin123',
      'Administrateur AgriBou',
      'admin'
    );

    if (!admin) {
      return NextResponse.json(
        { error: 'Erreur lors de la création du compte admin' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: 'Compte admin créé avec succès',
        admin: {
          email: admin.email,
          password: 'admin123',
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error in POST:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
