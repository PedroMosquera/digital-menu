-- Seed: menu_settings
INSERT INTO "public"."menu_settings" ("id", "restaurant_name", "show_prices", "google_review_url", "instagram_url", "facebook_url", "tiktok_url", "updated_at", "menu_type", "sections") VALUES
	(1, 'Demo Rooftop', false, '', '', '', '', '2026-02-13 16:15:57.231+00', '', '[]');


-- Seed: dishes (first 10 from prod)
INSERT INTO "public"."dishes" ("id", "created_at", "updated_at", "title", "description", "price", "section", "image_url", "video_url", "disabled", "display_order", "title_i18n", "description_i18n", "allergens") VALUES
	('e1547420-8401-4d77-b452-1f4c8c7a90d6', '2025-08-10 21:59:00.202924+00', '2026-03-25 21:46:14.346055+00', 'Pizza Al Uovo', 'Wood-fired crust crowned with melted cheese, farm-fresh eggs, and a touch of rustic simplicity.', 12.5, 'Main Dishes', '', '', true, 10, '{"ca": "Pizza Al Uovo", "en": "Pizza Al Uovo", "es": "Pizza Al Uovo"}', '{"ca": "Massa al forn de llenya coronada amb formatge fos, ous frescos de granja i un toc de simplicitat rústica.", "en": "Wood-fired crust crowned with melted cheese, farm-fresh eggs, and a touch of rustic simplicity.", "es": "Masa al horno de leña coronada con queso fundido, huevos frescos de granja y un toque de simplicidad rústica."}', '["gluten", "dairy", "egg"]'),
	('d84de712-011f-4f80-888f-5871e83a7921', '2025-08-10 21:59:00.202924+00', '2026-03-25 21:46:14.346055+00', 'Midnight Maracuyá Blast', 'A signature cocktail featuring premium vodka, blue curaçao, and fresh blueberries, garnished with a twist of lemon and served in a sugar‑rimmed martini glass.', 9.95, 'Drinks', '', '', true, 0, '{"ca": "Midnight Maracuyá Blast", "en": "Midnight Maracuyá Blast", "es": "Midnight Maracuyá Blast"}', '{"ca": "A signature cocktail featuring premium vodka, blue curaçao, and fresh blueberries, garnished with a twist of lemon and served in a sugar‑rimmed martini glass.", "en": "A signature cocktail featuring premium vodka, blue curaçao, and fresh blueberries, garnished with a twist of lemon and served in a sugar‑rimmed martini glass.", "es": "A signature cocktail featuring premium vodka, blue curaçao, and fresh blueberries, garnished with a twist of lemon and served in a sugar‑rimmed martini glass."}', '["sulfites"]'),
	('8b18a2c5-5097-48c6-b80d-282cdf51d921', '2026-01-26 20:26:30.186838+00', '2026-03-25 21:46:14.346055+00', 'Double BBQ Smash Burger', 'Double smash beef burger with Cheddar cheese and barbecue sauce', 0, 'Main Dishes', '', '', false, 0, '{"ca": "Doble Smash Burger BBQ", "en": "Double BBQ Smash Burger", "es": "Doble Smash Burger BBQ"}', '{"ca": "Hamburguesa doble smash de vedella amb formatge Cheddar i salsa barbacoa", "en": "Double smash beef burger with Cheddar cheese and barbecue sauce", "es": "Hamburguesa doble smash de ternera con queso Cheddar y salsa barbacoa"}', '["gluten", "egg", "fish", "dairy", "mustard", "sulfites"]'),
	('bfde94a5-c5ac-407f-b2f6-f41529e10ea3', '2026-01-26 20:26:57.835135+00', '2026-03-25 21:46:14.346055+00', 'Maple & Red Berry Pancakes', 'Pancakes with maple syrup, vanilla chantilly, and stewed red berries', 0, 'Main Dishes', '', '', false, 1, '{"ca": "Pancakes amb Xarop d''Auró i Fruits Vermells", "en": "Maple & Red Berry Pancakes", "es": "Pancakes con Sirope de Arce y Frutos Rojos"}', '{"ca": "Pancakes amb xarop d''auró, chantilly de vainilla i fruits vermells estofats", "en": "Pancakes with maple syrup, vanilla chantilly, and stewed red berries", "es": "Pancakes con sirope de arce, chantilly de vainilla y frutos rojos estofados"}', '["gluten", "egg", "dairy"]'),
	('872f9df3-a331-4724-9cb4-db36eacfdf2e', '2026-01-26 20:39:42.011554+00', '2026-03-27 09:17:31.778929+00', 'Fiero Spritz', 'Martini Fiero, cava and a splash of soda', 0, 'Drinks', '', '', false, 2, '{"ca": "Fiero Spritz", "en": "Fiero Spritz", "es": "Fiero Spritz"}', '{"ca": "Martini Fiero, cava i un toc de soda", "en": "Martini Fiero, cava and a splash of soda", "es": "Martini Fiero, cava y un toque de soda"}', '[]'),
	('71eef8c4-437c-471b-9d24-64c278f6a1f5', '2026-01-26 20:39:07.842706+00', '2026-03-25 21:46:14.346055+00', 'Mimosa', 'Freshly squeezed orange juice topped with chilled Cava for a classic, sparkling brunch favorite.', 0, 'Drinks', '', '', false, 1, '{"ca": "Mimosa", "en": "Mimosa", "es": "Mimosa"}', '{"ca": "Suc de taronja acabat d''exprémer coronat amb Cava fred per a un clàssic favorit escumós de brunch.", "en": "Freshly squeezed orange juice topped with chilled Cava for a classic, sparkling brunch favorite.", "es": "Zumo de naranja recién exprimido coronado con Cava frío para un clásico favorito espumoso de brunch."}', '["sulfites"]'),
	('66911eb7-6ccb-4f91-b2cf-b795dbff07a7', '2026-01-26 20:40:01.96027+00', '2026-03-25 21:46:14.346055+00', 'Bloody Mary', 'Vodka and tomato juice seasoned with Worcestershire sauce, hot sauce, lemon juice, and a signature blend of spices.', 0, 'Drinks', '', '', false, 4, '{"ca": "Bloody Mary", "en": "Bloody Mary", "es": "Bloody Mary"}', '{"ca": "Vodka i suc de tomàquet amanit amb salsa Worcestershire, salsa picant, suc de llimona i una barreja exclusiva d''espècies.", "en": "Vodka and tomato juice seasoned with Worcestershire sauce, hot sauce, lemon juice, and a signature blend of spices.", "es": "Vodka y zumo de tomate sazonado con salsa Worcestershire, salsa picante, zumo de limón y una mezcla exclusiva de especias."}', '[]'),
	('4eaabe3a-973f-404f-9271-93bdbc5cc514', '2026-01-26 19:28:34.549447+00', '2026-03-25 21:46:14.346055+00', 'Smoky Iberian Poached Eggs', 'Poached eggs with potato parmentier, La Vera paprika and crispy Iberian ham', 0, 'Main Dishes', '', '', false, 4, '{"ca": "Ous Escalfats Ibèrics", "en": "Smoky Iberian Poached Eggs", "es": "Huevos Escalfados Ibéricos"}', '{"ca": "Ous escalfats amb parmentier de patata, pebre vermell de La Vera i pernil ibèric cruixent", "en": "Poached eggs with potato parmentier, La Vera paprika and crispy Iberian ham", "es": "Huevos escalfados con parmentier de patata, pimentón de La Vera y jamón ibérico crujiente"}', '["egg"]'),
	('b8fed4fa-d9b8-4af9-b8e9-e722b53d4d95', '2025-08-10 21:59:00.202924+00', '2026-03-25 21:46:14.346055+00', 'Lemon Pie', 'Our famous lemon pie with a soft and cream scoop of vainilla ice cream', 6.99, 'Desserts', '', '', true, 0, '{"ca": "Pastís de Llimona", "en": "Lemon Pie", "es": "Tarta de Limón"}', '{"ca": "El nostre famós pastís de llimona amb una bola suau i cremosa de gelat de vainilla", "en": "Our famous lemon pie with a soft and cream scoop of vainilla ice cream", "es": "Nuestro famoso pastel de limón con una bola suave y cremosa de helado de vainilla"}', '["gluten", "egg", "dairy"]'),
	('07f21aaa-4360-43f3-9496-5fcfbdf93800', '2026-01-26 20:24:24.749443+00', '2026-03-25 21:46:14.346055+00', 'Authentic Salvadoran Enchilada', '“Salvadoran enchilada” (Fried corn arepa with shredded chicken, pickled cabbage, cheese, sour cream, and pico de gallo)', 0, 'Main Dishes', '', '', false, 8, '{"ca": "Enchilada Salvadorenca Autèntica", "en": "Authentic Salvadoran Enchilada", "es": "Enchilada Salvadoreña Auténtica"}', '{"ca": "\"Enxilada salvadorenca\" (Arepa fregida de blat de moro amb pollastre esfilagarsat, col en escabetx, formatge, crema agria i pico de gallo)", "en": "\"Salvadoran enchilada\" (Fried corn arepa with shredded chicken, pickled cabbage, cheese, sour cream, and pico de gallo)", "es": "\"Enchilada salvadoreña\" (Arepa frita de maíz con pollo desmenuzado, col encurtida, queso, crema agria y pico de gallo)"}', '["dairy"]');


-- Seed: test admin user
-- Password: testpassword123
INSERT INTO auth.users (
  id,
  instance_id,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_user_meta_data,
  raw_app_meta_data,
  aud,
  role,
  is_super_admin
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000000',
  'admin@test.local',
  extensions.crypt('testpassword123', extensions.gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"is_admin": true}'::jsonb,
  '{"provider": "email", "providers": ["email"]}'::jsonb,
  'authenticated',
  'authenticated',
  false
);

INSERT INTO auth.identities (
  id,
  user_id,
  provider_id,
  identity_data,
  provider,
  created_at,
  updated_at,
  last_sign_in_at
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000001',
  'admin@test.local',
  '{"sub": "00000000-0000-0000-0000-000000000001", "email": "admin@test.local"}'::jsonb,
  'email',
  now(),
  now(),
  now()
);
