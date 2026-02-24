import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const userId = request.cookies.get('user_id')?.value;
    if (!userId) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    // Vérifier que l'utilisateur est agriculteur
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (!user || user.role !== 'farmer') {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 403 }
      );
    }

    // Récupérer l'agriculteur
    const { data: farmer } = await supabase
      .from('farmers')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (!farmer) {
      return NextResponse.json(
        { error: 'Aucun profil agriculteur trouvé' },
        { status: 404 }
      );
    }

    // Vérifier que l'agriculteur est approuvé
    if (!farmer.approved) {
      return NextResponse.json(
        { error: 'Votre compte agriculteur n\'est pas encore approuvé. Veuillez attendre l\'approbation administrative.' },
        { status: 403 }
      );
    }

    // Récupérer les produits de l'agriculteur
    const { data: products, error } = await supabase
      .from('products')
      .select('*')
      .eq('farmer_id', farmer.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching products:', error);
      return NextResponse.json(
        { error: 'Erreur lors du chargement des produits' },
        { status: 500 }
      );
    }

    return NextResponse.json({ products: products || [] });
  } catch (error) {
    console.error('Error in GET:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}