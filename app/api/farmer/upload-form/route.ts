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

    // Récupérer le profil agriculteur de l'utilisateur
    const { data: farmer, error: farmerError } = await supabase
      .from('farmers')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (farmerError || !farmer) {
      return NextResponse.json(
        { error: 'Profil agriculteur non trouvé' },
        { status: 404 }
      );
    }

    // Vérifier si l'utilisateur a déjà soumis un formulaire
    const { data: existingSubmission } = await supabase
      .from('form_submissions')
      .select('*')
      .eq('farmer_id', farmer.id)
      .order('submitted_at', { ascending: false })
      .limit(1)
      .single();

    if (existingSubmission) {
      return NextResponse.json(
        { error: 'Vous avez déjà soumis un formulaire. Veuillez contacter l\'administrateur pour toute modification.' },
        { status: 400 }
      );
    }

    // Récupérer le fichier du formulaire
    const formData = await request.formData();
    const file = formData.get('formFile') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'Aucun fichier fourni' },
        { status: 400 }
      );
    }

    // Vérifier le type de fichier (PDF, image, ou HTML)
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg', 'text/html'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Type de fichier non autorisé. Formats acceptés: PDF, JPEG, PNG, HTML' },
        { status: 400 }
      );
    }

    // Vérifier la taille du fichier (max 10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'Fichier trop volumineux. Taille maximum: 10MB' },
        { status: 400 }
      );
    }

    // Upload du fichier vers Supabase Storage
    const fileExt = file.name.split('.').pop();
    const fileName = `${farmer.id}/${Date.now()}.${fileExt}`;
    const filePath = `form-submissions/${fileName}`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('uploads')
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error('Error uploading file:', uploadError);
      return NextResponse.json(
        { error: 'Erreur lors de l\'upload du fichier' },
        { status: 500 }
      );
    }

    // Récupérer l'URL publique du fichier
    const { data: { publicUrl } } = supabase.storage
      .from('uploads')
      .getPublicUrl(filePath);

    // Créer l'enregistrement dans form_submissions
    const { data: submission, error: submissionError } = await supabase
      .from('form_submissions')
      .insert([
        {
          farmer_id: farmer.id,
          form_url: publicUrl,
          status: 'pending',
        },
      ])
      .select()
      .single();

    if (submissionError) {
      console.error('Error creating submission:', submissionError);
      // Supprimer le fichier uploadé en cas d'erreur
      await supabase.storage.from('uploads').remove([filePath]);
      return NextResponse.json(
        { error: 'Erreur lors de l\'enregistrement de la soumission' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'Formulaire soumis avec succès',
      submission,
    });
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

    // Récupérer le profil agriculteur
    const { data: farmer, error: farmerError } = await supabase
      .from('farmers')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (farmerError || !farmer) {
      return NextResponse.json(
        { error: 'Profil agriculteur non trouvé' },
        { status: 404 }
      );
    }

    // Récupérer la soumission du formulaire
    const { data: submission, error: submissionError } = await supabase
      .from('form_submissions')
      .select('*')
      .eq('farmer_id', farmer.id)
      .order('submitted_at', { ascending: false })
      .limit(1)
      .single();

    if (submissionError || !submission) {
      return NextResponse.json({
        hasSubmission: false,
      });
    }

    return NextResponse.json({
      hasSubmission: true,
      submission,
    });
  } catch (error) {
    console.error('Error in GET:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}