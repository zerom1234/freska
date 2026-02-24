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

    // Récupérer les statistiques
    const [usersRes, farmersRes, productsRes, ordersRes, pendingFarmersRes] = await Promise.all([
      supabase.from('users').select('*', { count: 'exact', head: true }),
      supabase.from('farmers').select('*', { count: 'exact', head: true }).eq('approved', true),
      supabase.from('products').select('*', { count: 'exact', head: true }),
      supabase.from('orders').select('*', { count: 'exact', head: true }),
      supabase
        .from('farmers')
        .select(`
          *,
          user:users(full_name, email)
        `)
        .eq('approved', false),
    ]);

    return NextResponse.json({
      stats: {
        users: usersRes.count || 0,
        farmers: farmersRes.count || 0,
        products: productsRes.count || 0,
        orders: ordersRes.count || 0,
      },
      pendingFarmers: pendingFarmersRes.data || [],
    });
  } catch (error) {
    console.error('Error in GET:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
