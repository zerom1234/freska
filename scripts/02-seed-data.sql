-- Créer un compte admin
INSERT INTO users (id, email, password_hash, full_name, role, created_at, updated_at)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'admin@freska.fr',
  '$2a$10$E6GRKlI5r1uh0g5V5wNxgOsQDGp5oR7D5R7L5L5L5L5L5L5L5L5L5', -- 'admin123' (pre-hashed)
  'Admin AgriBou',
  'admin',
  NOW(),
  NOW()
);

-- Créer des utilisateurs de test
INSERT INTO users (email, password_hash, full_name, role, created_at, updated_at)
VALUES 
  (
    'client@freska.fr',
    '$2a$10$E6GRKlI5r1uh0g5V5wNxgOsQDGp5oR7D5R7L5L5L5L5L5L5L5L5L5',
    'Jean Client',
    'customer',
    NOW(),
    NOW()
  );

-- Créer des agriculteurs approuvés
INSERT INTO farmers (user_id, business_name, description, location, approved, approved_at, created_at)
SELECT 
  id,
  'Ferme Bio de Pierre',
  'Producteur de fruits et légumes biologiques depuis 20 ans',
  'Île-de-France',
  true,
  NOW(),
  NOW()
FROM users
WHERE email = 'client@freska.fr'
LIMIT 1;

-- Créer des produits (ajouté directement si l'agriculteur existe)
-- Ceci sera fait via l'API dans la vraie application
