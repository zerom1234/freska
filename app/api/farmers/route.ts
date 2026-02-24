import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const userId = request.cookies.get('user_id')?.value;
    if (!userId) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { businessName, description, location } = body;

    if (!businessName || !description || !location) {
      return NextResponse.json(
        { error: 'Tous les champs sont requis' },
        { status: 400 }
      );
    }

    // Mettre à jour le rôle de l'utilisateur à 'farmer'
    await supabase
      .from('users')
      .update({ role: 'farmer' })
      .eq('id', userId);

    // Créer le profil agriculteur
    const { data, error } = await supabase
      .from('farmers')
      .insert([
        {
          user_id: userId,
          business_name: businessName,
          description,
          location,
          approved: false,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Error creating farmer profile:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la création du profil' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { farmer: data },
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

export async function GET(request: NextRequest) {
  try {
    const userId = request.cookies.get('user_id')?.value;
    if (!userId) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    const { data, error } = await supabase
      .from('farmers')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: 'Profil agriculteur non trouvé' },
        { status: 404 }
      );
    }

    return NextResponse.json({ farmer: data });
  } catch (error) {
    console.error('Error in GET:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
