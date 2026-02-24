import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/db';
import { convertHTMLToPDF } from '@/lib/html-to-pdf';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      fullName, email, phone, address, 
      farmName, farmLocation, farmSize, farmType, description,
      hasLandDoc, hasIdDoc, hasTaxDoc, hasCertifications, certificationList,
      commitQuality, commitDelivery, commitRules, commitHonest
    } = body;

    // Validation des champs requis
    if (!fullName || !email || !phone || !address || !farmName || !farmLocation || !farmSize || !farmType || !description) {
      return NextResponse.json(
        { error: 'Tous les champs sont requis' },
        { status: 400 }
      );
    }

    // Récupérer le template HTML du formulaire
    const templateResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/forms/application-form.html`);
    if (!templateResponse.ok) {
      throw new Error('Failed to load form template');
    }
    const htmlTemplate = await templateResponse.text();

    // Remplir le template avec les données
    const filledHTML = fillFormTemplate(htmlTemplate, {
      fullName, email, phone, address,
      farmName, farmLocation, farmSize, farmType, description,
      hasLandDoc, hasIdDoc, hasTaxDoc, hasCertifications, certificationList,
      commitQuality, commitDelivery, commitRules, commitHonest
    });

    // Convertir en PDF
    const pdfBuffer = await convertHTMLToPDF(filledHTML);

    // Sauvegarder le PDF localement dans public/uploads/applications
    const fileName = `application_${Date.now()}.pdf`;
    const uploadsDir = join(process.cwd(), 'public', 'uploads', 'applications');
    
    // Créer le dossier s'il n'existe pas
    await mkdir(uploadsDir, { recursive: true });
    
    const filePath = join(uploadsDir, fileName);
    await writeFile(filePath, pdfBuffer);

    // URL publique du fichier (servi statiquement par Next.js)
    const publicUrl = `/uploads/applications/${fileName}`;

    // Créer la candidature dans la base de données
    const { data, error: dbError } = await supabase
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
          form_url: publicUrl,
          status: 'pending',
        },
      ])
      .select()
      .single();

    if (dbError) {
      console.error('Error creating application:', dbError);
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

function fillFormTemplate(html: string, data: {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  farmName: string;
  farmLocation: string;
  farmSize: string;
  farmType: string;
  description: string;
  hasLandDoc: boolean;
  hasIdDoc: boolean;
  hasTaxDoc: boolean;
  hasCertifications: boolean;
  certificationList: string;
  commitQuality: boolean;
  commitDelivery: boolean;
  commitRules: boolean;
  commitHonest: boolean;
}): string {
  let filledHTML = html;

  // Mapping des champs avec leurs IDs et types
  const fieldMappings: Array<{ id: string; type: string; value: string | boolean }> = [
    { id: 'fullName', type: 'input', value: data.fullName },
    { id: 'email', type: 'input', value: data.email },
    { id: 'phone', type: 'input', value: data.phone },
    { id: 'address', type: 'textarea', value: data.address },
    { id: 'farmName', type: 'input', value: data.farmName },
    { id: 'farmLocation', type: 'input', value: data.farmLocation },
    { id: 'farmSize', type: 'input', value: data.farmSize },
    { id: 'farmType', type: 'select', value: data.farmType },
    { id: 'description', type: 'textarea', value: data.description },
    { id: 'certificationList', type: 'textarea', value: data.certificationList },
  ];

  // Remplacer chaque champ
  fieldMappings.forEach(({ id, type, value }) => {
    const escapedValue = escapeHtml(String(value));
    
    if (type === 'input') {
      // Pour les inputs: remplacer la valeur dans l'attribut value
      const regex = new RegExp(`(<input[^>]*id="${id}"[^>]*value=")([^"]*)(")`, 'i');
      filledHTML = filledHTML.replace(regex, `$1${escapedValue}$3`);
      
      // Si l'input n'a pas d'attribut value, l'ajouter
      const noValueRegex = new RegExp(`(<input[^>]*id="${id}"[^>]*)(>)`, 'i');
      if (!filledHTML.match(new RegExp(`id="${id}"[^>]*value=`))) {
        filledHTML = filledHTML.replace(noValueRegex, `$1 value="${escapedValue}"$2`);
      }
    } else if (type === 'textarea') {
      // Pour les textarea: remplacer le contenu entre les balises
      const regex = new RegExp(`(<textarea[^>]*id="${id}"[^>]*>)([^<]*)(</textarea>)`, 'i');
      filledHTML = filledHTML.replace(regex, `$1${escapedValue}$3`);
    } else if (type === 'select') {
      // Pour les select: générer les options avec la bonne valeur sélectionnée
      const options = generateFarmTypeOptions(value as string);
      const regex = new RegExp(`(<select[^>]*id="${id}"[^>]*>)(.*?)(</select>)`, 'is');
      filledHTML = filledHTML.replace(regex, `$1${options}$3`);
    }
  });

  // Gérer les checkboxes
  const checkboxes: Array<{ id: string; checked: boolean }> = [
    { id: 'hasLandDoc', checked: data.hasLandDoc },
    { id: 'hasIdDoc', checked: data.hasIdDoc },
    { id: 'hasTaxDoc', checked: data.hasTaxDoc },
    { id: 'hasCertifications', checked: data.hasCertifications },
    { id: 'commitQuality', checked: data.commitQuality },
    { id: 'commitDelivery', checked: data.commitDelivery },
    { id: 'commitRules', checked: data.commitRules },
    { id: 'commitHonest', checked: data.commitHonest },
  ];

  checkboxes.forEach(({ id, checked }) => {
    const regex = new RegExp(`(<input[^>]*id="${id}"[^>]*type="checkbox"[^>]*)(>)`, 'i');
    if (checked) {
      // Ajouter l'attribut checked
      filledHTML = filledHTML.replace(regex, `$1 checked$2`);
    } else {
      // Supprimer l'attribut checked s'il existe
      filledHTML = filledHTML.replace(regex, `$1$2`.replace(/\s*checked/, ''));
    }
  });

  // Définir la date actuelle
  const currentDate = new Date().toLocaleDateString('fr-FR');
  filledHTML = filledHTML.replace(/<span id="currentDate"><\/span>/g, `<span id="currentDate">${currentDate}</span>`);
  filledHTML = filledHTML.replace(/<span id="signDate1"><\/span>/g, `<span id="signDate1">${currentDate}</span>`);

  return filledHTML;
}

function generateFarmTypeOptions(selectedValue: string): string {
  const farmTypes = [
    { value: '', text: 'Sélectionnez...' },
    { value: 'cereals', text: 'Céréales' },
    { value: 'vegetables', text: 'Légumes' },
    { value: 'fruits', text: 'Fruits' },
    { value: 'livestock', text: 'Élevage' },
    { value: 'mixed', text: 'Mixte (plantes + élevage)' },
    { value: 'organic', text: 'Agriculture biologique' },
    { value: 'other', text: 'Autre' },
  ];

  return farmTypes.map(opt => 
    `<option value="${opt.value}"${opt.value === selectedValue ? ' selected' : ''}>${opt.text}</option>`
  ).join('');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
    .replace(/'/g, '&#039;');
}