import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ farmerId: string }> }
) {
  try {
    const { farmerId } = await params;
    const userId = request.cookies.get('user_id')?.value;
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    // Vérifier que l'utilisateur est admin
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 403 }
      );
    }

    // Approuver l'agriculteur
    const { data, error } = await supabase
      .from('farmers')
      .update({
        approved: true,
        approved_at: new Date().toISOString(),
      })
      .eq('id', farmerId)
      .select()
      .single();

    if (error) {
      console.error('Error approving farmer:', error);
      return NextResponse.json(
        { error: 'Erreur lors de l\'approbation' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'Agriculteur approuvé avec succès',
      farmer: data,
    });
  } catch (error) {
    console.error('Error in POST:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
