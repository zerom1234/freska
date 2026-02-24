import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { fullName, email, phone, address, farmName, farmLocation, farmSize, farmType, description, formUrl } = body;

    // Validation
    if (!fullName || !email || !phone || !address || !farmName || !farmLocation || !farmSize || !farmType || !description || !formUrl) {
      return NextResponse.json(
        { error: 'Tous les champs sont requis' },
        { status: 400 }
      );
    }

    // Créer la candidature
    const { data, error } = await supabase
      .from('applications')
      .insert([
        {
          full_name: fullName,
          email,
          phone,
          address,
          farm_name: farmName,
          farm_location: farmLocation,
          farm_size: farmSize,
          farm_type: farmType,
          description,
          form_url: formUrl,
          status: 'pending',
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Error creating application:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la soumission de la candidature' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'Candidature soumise avec succès',
      application: data,
    }, { status: 201 });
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
    // Récupérer uniquement les candidatures en attente
    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .eq('status', 'pending')
      .order('submitted_at', { ascending: false });

    if (error) {
      console.error('Error fetching applications:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la récupération des candidatures' },
        { status: 500 }
      );
    }

    return NextResponse.json({ applications: data || [] });
  } catch (error) {
    console.error('Error in GET:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}