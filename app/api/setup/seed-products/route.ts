import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/db';
import { createUser } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    // Créer un agriculteur de test
    const farmer = await createUser(
      'farmer1@freska.fr',
      'farmer123',
      'Pierre Dupont',
      'farmer'
    );

    if (!farmer) {
      return NextResponse.json(
        { error: 'Erreur lors de la création de l\'agriculteur' },
        { status: 500 }
      );
    }

    // Créer le profil agriculteur
    const { data: farmerProfile } = await supabase
      .from('farmers')
      .insert([
        {
          user_id: farmer.id,
          business_name: 'Ferme Bio de Pierre',
          description: 'Producteur de fruits et légumes biologiques depuis 20 ans. Nous cultivons nos produits sans pesticides et utilisons des méthodes de culture durables.',
          location: 'Île-de-France',
          approved: true,
          approved_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (!farmerProfile) {
      return NextResponse.json(
        { error: 'Erreur lors de la création du profil' },
        { status: 500 }
      );
    }

    // Créer des produits de test
    const products = [
      {
        product_name: 'Tomates fraîches bio',
        description: 'Délicieuses tomates cultivées sans pesticides. Parfaites pour vos salades et sauces tomate maison.',
        price: 3.5,
        quantity_available: 50,
        unit: 'kg',
        category: 'Fruits et légumes',
        image_url: 'https://images.unsplash.com/photo-1592521473947-a94c4dc53d3d?w=400',
        is_available: true,
      },
      {
        product_name: 'Laitue verte',
        description: 'Laitue verte fraîchement cueillie. Croquante et savoureuse, idéale pour vos salades composées.',
        price: 2.0,
        quantity_available: 100,
        unit: 'pièce',
        category: 'Fruits et légumes',
        image_url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400',
        is_available: true,
      },
      {
        product_name: 'Carottes bio',
        description: 'Carottes orange vif cultivées biologiquement. Sucrées et savoureuses, parfaites crues ou cuites.',
        price: 2.5,
        quantity_available: 75,
        unit: 'kg',
        category: 'Fruits et légumes',
        image_url: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=400',
        is_available: true,
      },
      {
        product_name: 'Fraises de saison',
        description: 'Fraises rouges et sucrées de saison. Parfaites pour les desserts ou à déguster nature.',
        price: 5.0,
        quantity_available: 30,
        unit: 'kg',
        category: 'Fruits et légumes',
        image_url: 'https://images.unsplash.com/photo-1464454709131-ffd692591ee5?w=400',
        is_available: true,
      },
      {
        product_name: 'Poivrons rouges',
        description: 'Poivrons rouges charnus et sucrés. Riches en vitamine C, parfaits pour toutes vos recettes.',
        price: 2.8,
        quantity_available: 60,
        unit: 'kg',
        category: 'Fruits et légumes',
        image_url: 'https://images.unsplash.com/photo-1599599810694-d1682a2c2a97?w=400',
        is_available: true,
      },
      {
        product_name: 'Concombres frais',
        description: 'Concombres croquants et rafraîchissants. Parfaits pour vos salades d\'été.',
        price: 1.5,
        quantity_available: 80,
        unit: 'kg',
        category: 'Fruits et légumes',
        image_url: 'https://images.unsplash.com/photo-1609075905834-41d9e0bd50d5?w=400',
        is_available: true,
      },
    ];

    const { data: createdProducts, error: productsError } = await supabase
      .from('products')
      .insert(products)
      .select();

    if (productsError || !createdProducts) {
      console.error('Error creating products:', productsError);
      return NextResponse.json(
        { error: 'Erreur lors de la création des produits' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: 'Données de test créées avec succès',
        farmer: {
          email: farmer.email,
          password: 'farmer123',
          businessName: farmerProfile.business_name,
        },
        productsCount: createdProducts.length,
      },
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
