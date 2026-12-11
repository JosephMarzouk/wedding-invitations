-- Mina & Marley: switch the invitation to English, use cover1 as the WhatsApp/envelope cover,
-- cover2 as the second envelope photo and first gallery photo. Run in the Supabase SQL editor.
update weddings
set config = config || $cfg${
  "locale": "en",
  "couple": {
    "a": "Mina",
    "b": "Marley"
  },
  "city": "Cairo",
  "intro": {
    "heading": "With love, we invite you to celebrate our engagement",
    "body": "Mina Sabry and Marley Wagdy would be delighted to have you share the joy of the beginning of their story"
  },
  "hero": {
    "image": "wedding-assets/ab502395-397e-40c2-81a2-ad9a569f111c_cover1.jpeg",
    "overlay": "",
    "scrollCue": ""
  },
  "og": {
    "image": "wedding-assets/ab502395-397e-40c2-81a2-ad9a569f111c_cover1.jpeg",
    "description": "Mina & Marley's engagement — Saturday, January 23, 2027 at 6:30 PM"
  },
  "gallery": [
    "wedding-assets/ab502395-397e-40c2-81a2-ad9a569f111c_cover2.jpeg",
    "wedding-assets/ab502395-397e-40c2-81a2-ad9a569f111c_1.jpeg",
    "wedding-assets/ab502395-397e-40c2-81a2-ad9a569f111c_2.jpeg",
    "wedding-assets/ab502395-397e-40c2-81a2-ad9a569f111c_3.jpeg",
    "wedding-assets/ab502395-397e-40c2-81a2-ad9a569f111c_4.jpeg"
  ],
  "events": [
    {
      "end": "21:30",
      "type": "Engagement Party",
      "start": "18:30",
      "title": "St. Mary Church, East Abbassia",
      "mapsUrl": "https://maps.app.goo.gl/tQy1usP8sC8hq2bp8"
    }
  ],
  "rsvp": {
    "deadline": "January 16"
  }
}$cfg$::jsonb
where slug = 'mina-marley';

-- Check the result:
select config->>'locale', config->'og', config->'gallery' from weddings where slug = 'mina-marley';
