import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/db';

export async function PUT(request: NextRequest) {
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

    const body = await request.json();
    const { submissionId, status, notes } = body;

    if (!submissionId || !status) {
      return NextResponse.json(
        { error: 'ID de soumission et statut requis' },
        { status: 400 }
      );
    }

    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return NextResponse.json(
        { error: 'Statut invalide' },
        { status: 400 }
      );
    }

    // Mettre à jour la soumission
    const updateData: any = {
      status,
      updated_at: new Date().toISOString(),
    };

    if (status !== 'pending') {
      updateData.reviewed_by = userId;
      updateData.reviewed_at = new Date().toISOString();
    }

    if (notes !== undefined) {
      updateData.notes = notes;
    }

    const { data: updated, error } = await supabase
      .from('applications')
      .update(updateData)
      .eq('id', submissionId)
      .select()
      .single();

    if (error) {
      console.error('Error updating submission:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la mise à jour' },
        { status: 500 }
      );
    }

    // Si le statut est approuvé, approuver également l'agriculteur
    if (status === 'approved') {
      // Récupérer la soumission pour obtenir le farmer_id
      const { data: submission } = await supabase
        .from('applications')
        .select('farmer_id')
        .eq('id', submissionId)
        .single();

      if (submission && submission.farmer_id) {
        await supabase
          .from('farmers')
          .update({
            approved: true,
            approved_at: new Date().toISOString(),
          })
          .eq('id', submission.farmer_id);
      }
    }

    // Supprimer automatiquement les candidatures approuvées ou rejetées
    if (status === 'approved' || status === 'rejected') {
      await supabase
        .from('applications')
        .delete()
        .eq('id', submissionId);
    }

    return NextResponse.json({
      message: 'Soumission mise à jour avec succès',
      submission: updated,
    });
  } catch (error) {
    console.error('Error in PUT:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);
    const submissionId = searchParams.get('id');

    if (!submissionId) {
      return NextResponse.json(
        { error: 'ID de soumission requis' },
        { status: 400 }
      );
    }

    // Supprimer la soumission
    const { error } = await supabase
      .from('applications')
      .delete()
      .eq('id', submissionId);

    if (error) {
      console.error('Error deleting submission:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la suppression' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'Soumission supprimée avec succès',
    });
  } catch (error) {
    console.error('Error in DELETE:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}