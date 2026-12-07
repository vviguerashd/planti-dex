-- planti-dex · cambio de temporada (diciembre 2026): se van las calabazas, llegan dos nochebuenas.
-- Las calabazas se dan de baja (no se borran: su historial se queda y sus ids no se reutilizan).
update plants set active = false where id in ('P23', 'P27');

insert into plants (id, name, species, zone, tracking, location_note, indoor, medium, light, water_interval_days, care_action, toxic_pets, frost_sensitive, notes) values
  ('P28', 'Nochebuena roja (maceta negra 1)', 'Euphorbia pulcherrima', 'jardin', 'temporal', 'Pasillo, junto a la entrada de la casita (donde estaban las calabazas)', false, 'Maceta negra ovalada', 'Luz brillante sin sol de mediodía', 3, 'watered', 'irritante', true, 'De temporada. Regar cuando la tierra esté seca al tacto; nunca encharcar. Sufre con frío por debajo de ~10 °C. Después de la temporada puede ir al gym de la azotea.'),
  ('P29', 'Nochebuena roja (maceta negra 2)', 'Euphorbia pulcherrima', 'jardin', 'temporal', 'Pasillo, junto a la entrada de la casita (donde estaban las calabazas)', false, 'Maceta negra ovalada', 'Luz brillante sin sol de mediodía', 3, 'watered', 'irritante', true, 'De temporada. Regar cuando la tierra esté seca al tacto; nunca encharcar. Sufre con frío por debajo de ~10 °C. Después de la temporada puede ir al gym de la azotea.')
on conflict (id) do nothing;
