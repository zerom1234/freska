import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/db';
import { convertHTMLToPDF } from '@/lib/html-to-pdf';

export async function POST(request: NextRequest) {
  try {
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

    let fileToUpload: Blob;
    let fileName: string;
    let fileExt: string;

    // Si c'est un fichier HTML, le convertir en PDF
    if (file.type === 'text/html') {
      const htmlContent = await file.text();
      const pdfBuffer = await convertHTMLToPDF(htmlContent);
      // Convert Buffer to Uint8Array properly
      const uint8Array = new Uint8Array(pdfBuffer);
      fileToUpload = new Blob([uint8Array], { type: 'application/pdf' });
      fileExt = 'pdf';
      fileName = `${Date.now()}.pdf`;
    } else {
      // Sinon, utiliser le fichier tel quel
      fileToUpload = file;
      fileExt = file.name.split('.').pop() || 'pdf';
      fileName = `${Date.now()}.${fileExt}`;
    }

    // Upload du fichier vers Supabase Storage
    const filePath = `applications/${fileName}`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('uploads')
      .upload(filePath, fileToUpload, {
        contentType: fileExt === 'pdf' ? 'application/pdf' : file.type,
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

    return NextResponse.json({
      url: publicUrl,
      message: 'Fichier uploadé avec succès',
    });
  } catch (error) {
    console.error('Error in POST:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}