import { NextRequest, NextResponse } from 'next/server';
import { createUser } from '@/lib/auth';
import { supabase } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    // Vérifier si des comptes test existent déjà
    const { data: existingUsers } = await supabase
      .from('users')
      .select('email')
      .in('email', [
        'client@test.fr',
        'agriculteur@test.fr'
      ]);

    if (existingUsers && existingUsers.length > 0) {
      return NextResponse.json(
        { error: 'Des comptes test existent déjà' },
        { status: 400 }
      );
    }

    // Créer le compte client
    const client = await createUser(
      'client@test.fr',
      'client123',
      'Client Test',
      'customer'
    );

    if (!client) {
      return NextResponse.json(
        { error: 'Erreur lors de la création du compte client' },
        { status: 500 }
      );
    }

    // Créer le compte agriculteur
    const agriculteur = await createUser(
      'agriculteur@test.fr',
      'agri123',
      'Agriculteur Test',
      'farmer'
    );

    if (!agriculteur) {
      return NextResponse.json(
        { error: 'Erreur lors de la création du compte agriculteur' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: 'Comptes test créés avec succès',
        users: [
          {
            email: 'client@test.fr',
            password: 'client123',
            role: 'client',
            fullName: 'Client Test'
          },
          {
            email: 'agriculteur@test.fr',
            password: 'agri123',
            role: 'agriculteur',
            fullName: 'Agriculteur Test'
          }
        ]
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating test users:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}