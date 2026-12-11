-- Mina & Marley: put the storage bucket ("wedding-assets/") back on the image paths.
-- Without it the app requests .../object/public/<file> and every photo fails to load.
-- Safe to run more than once: it only touches the three image fields.
update weddings
set config = jsonb_set(jsonb_set(jsonb_set(config,
  '{hero,image}', '"wedding-assets/ab502395-397e-40c2-81a2-ad9a569f111c_cover1.jpeg"'),
  '{og,image}',   '"wedding-assets/ab502395-397e-40c2-81a2-ad9a569f111c_cover1.jpeg"'),
  '{gallery}', '[
    "wedding-assets/ab502395-397e-40c2-81a2-ad9a569f111c_cover2.jpeg",
    "wedding-assets/ab502395-397e-40c2-81a2-ad9a569f111c_1.jpeg",
    "wedding-assets/ab502395-397e-40c2-81a2-ad9a569f111c_2.jpeg",
    "wedding-assets/ab502395-397e-40c2-81a2-ad9a569f111c_3.jpeg",
    "wedding-assets/ab502395-397e-40c2-81a2-ad9a569f111c_4.jpeg"
  ]')
where slug = 'mina-marley';

-- Check: every path should start with wedding-assets/
select config->'hero'->>'image' as hero, config->'og'->>'image' as og, config->'gallery' as gallery
from weddings where slug = 'mina-marley';
