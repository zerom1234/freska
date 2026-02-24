'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/use-auth';
import { Plus, Edit, Trash2, Search, Upload, X } from 'lucide-react';
import Link from 'next/link';

interface Product {
  id: string;
  product_name: string;
  description: string;
  price: number;
  quantity_available: number;
  unit: string;
  category: string;
  image_url?: string;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export default function AdminProductsPage() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    quantity_available: '',
    unit: 'kg',
    category: 'Fruits et légumes',
    image_url: '',
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    if (user?.role !== 'admin') {
      router.push('/');
      return;
    }

    loadProducts();
  }, [isAuthenticated, user, router]);

  async function loadProducts() {
    try {
      const res = await fetch('/api/admin/products');
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
      }
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  }

  const filteredProducts = products.filter(product =>
    product.product_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      let imageUrl = formData.image_url;
      
      // Uploader l'image si une est sélectionnée
      if (imageFile) {
        const formDataImage = new FormData();
        formDataImage.append('image', imageFile);
        
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formDataImage,
        });
        
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          imageUrl = uploadData.imageUrl;
        } else {
          const errorData = await uploadRes.json();
          throw new Error(errorData.error || 'Erreur lors du téléchargement de l\'image');
        }
      }

      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          price: parseFloat(formData.price),
          quantity_available: parseInt(formData.quantity_available),
          unit: formData.unit,
          category: formData.category,
          image_url: imageUrl,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Erreur lors de l\'ajout du produit');
      }

      setFormData({
        name: '',
        description: '',
        price: '',
        quantity_available: '',
        unit: 'kg',
        category: 'Fruits et légumes',
        image_url: '',
      });
      setImagePreview(null);
      setImageFile(null);
      setShowAddForm(false);
      loadProducts();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateProduct(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      let imageUrl = formData.image_url;
      
      // Uploader l'image si une est sélectionnée
      if (imageFile) {
        const formDataImage = new FormData();
        formDataImage.append('image', imageFile);
        
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formDataImage,
        });
        
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          imageUrl = uploadData.imageUrl;
        } else {
          const errorData = await uploadRes.json();
          throw new Error(errorData.error || 'Erreur lors du téléchargement de l\'image');
        }
      }

      const res = await fetch(`/api/admin/products/${editingProduct?.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          price: parseFloat(formData.price),
          quantity_available: parseInt(formData.quantity_available),
          unit: formData.unit,
          category: formData.category,
          image_url: imageUrl,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Erreur lors de la mise à jour du produit');
      }

      setEditingProduct(null);
      setFormData({
        name: '',
        description: '',
        price: '',
        quantity_available: '',
        unit: 'kg',
        category: 'Fruits et légumes',
        image_url: '',
      });
      setImagePreview(null);
      setImageFile(null);
      loadProducts();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteProduct(id: string) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Erreur lors de la suppression du produit');
      }

      loadProducts();
    } catch (err: any) {
      alert(err.message);
    }
  }

  const startEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.product_name,
      description: product.description,
      price: product.price.toString(),
      quantity_available: product.quantity_available.toString(),
      unit: product.unit,
      category: product.category,
      image_url: product.image_url || '',
    });
    setImagePreview(product.image_url || null);
    setShowAddForm(false);
  };

  const startAdd = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      quantity_available: '',
      unit: 'kg',
      category: 'Fruits et légumes',
      image_url: '',
    });
    setImagePreview(null);
    setImageFile(null);
    setShowAddForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    if (editingProduct) {
      handleUpdateProduct(e);
    } else {
      handleAddProduct(e);
    }
  };

  return (
    <>
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Gestion des Produits</h1>
            <p className="text-muted-foreground">
              Ajoutez, modifiez ou supprimez des produits
            </p>
          </div>
          <Button onClick={startAdd} className="gap-2">
            <Plus className="w-4 h-4" />
            Ajouter un produit
          </Button>
        </div>

        {/* Barre de recherche */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              type="text"
              placeholder="Rechercher un produit ou un agriculteur..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Formulaire d'ajout/modification */}
        {(showAddForm || editingProduct) && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>{editingProduct ? 'Modifier un produit' : 'Ajouter un produit'}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nom du produit *</Label>
                    <Input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Catégorie *</Label>
                    <select
                      id="category"
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                      className="w-full px-3 py-2 border rounded-md bg-background"
                      required
                      aria-label="Catégorie du produit"
                    >
                      <option>Fruits et légumes</option>
                      <option>Produits transformés</option>
                      <option>Produits laitiers</option>
                      <option>Viande</option>
                      <option>Œufs</option>
                      <option>Miel</option>
                      <option>Autres</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    required
                    rows={3}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">Prix (Ar) *</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="quantity_available">Quantité disponible *</Label>
                    <Input
                      id="quantity_available"
                      type="number"
                      value={formData.quantity_available}
                      onChange={(e) => setFormData({...formData, quantity_available: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="unit">Unité *</Label>
                    <select
                      id="unit"
                      value={formData.unit}
                      onChange={(e) => setFormData({...formData, unit: e.target.value})}
                      className="w-full px-3 py-2 border rounded-md bg-background"
                      required
                      aria-label="Unité de mesure"
                    >
                      <option value="kg">kg</option>
                      <option value="g">g</option>
                      <option value="L">L</option>
                      <option value="mL">mL</option>
                      <option value="pièce">pièce</option>
                      <option value="botte">botte</option>
                      <option value="barquette">barquette</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="image">Image du produit</Label>
                    <div className="mt-2 flex items-center space-x-4">
                      {imagePreview && (
                        <div className="relative">
                          <img
                            src={imagePreview}
                            alt="Aperçu"
                            className="w-20 h-20 object-cover rounded-lg border"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setImagePreview(null);
                              setImageFile(null);
                            }}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                            aria-label="Supprimer l'image"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                      <div>
                        <input
                          type="file"
                          id="image"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              setImageFile(file);
                              const reader = new FileReader();
                              reader.onload = (e) => {
                                setImagePreview(e.target?.result as string);
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          className="hidden"
                          aria-label="Sélectionner une image"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => document.getElementById('image')?.click()}
                          className="flex items-center gap-2"
                          aria-label="Télécharger une image"
                        >
                          <Upload className="w-4 h-4" />
                          {imagePreview ? 'Changer l\'image' : 'Télécharger une image'}
                        </Button>
                        <p className="text-xs text-muted-foreground mt-1">
                          Formats: JPG, PNG, GIF (max 5MB)
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowAddForm(false);
                      setEditingProduct(null);
                    }}
                  >
                    Annuler
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Enregistrement...' : (editingProduct ? 'Mettre à jour' : 'Ajouter')}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Liste des produits */}
        {loading ? (
          <p>Chargement...</p>
        ) : (
          <div className="space-y-4">
            {filteredProducts.length === 0 ? (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground">
                  {searchTerm ? 'Aucun produit trouvé' : 'Aucun produit trouvé'}
                </p>
              </Card>
            ) : (
              filteredProducts.map((product) => (
                <Card key={product.id} className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-2">
                        <h3 className="font-bold text-lg">{product.product_name}</h3>
                        <span className="bg-secondary px-2 py-1 rounded text-sm">
                          {product.category}
                        </span>
                      </div>
                      <p className="text-muted-foreground mb-2">{product.description}</p>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="font-bold">{product.price.toFixed(2)} Ar</span>
                        <span className="text-muted-foreground">Stock: {product.quantity_available} {product.unit}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => startEdit(product)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteProduct(product.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}
      </main>
    </>
  );
}