-- A shop that registers itself now starts with a card of 5 stamps. It was 8.
-- Shops that already exist keep the number they have; the owner can change it in settings.
create or replace function register_shop(p_slug text, p_name text, p_language text, p_card text, p_reward text, p_phone text,
  owner_user text, owner_username text, owner_name text) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare s uuid; begin
  insert into shops (slug, name, language, card_colour, contact_phone)
    values (p_slug, p_name, p_language, p_card, p_phone) returning shops.id into s;
  insert into programs (shop_id, stamps_needed, reward) values (s, 5, p_reward);
  insert into staff (shop_id, user_id, username, name, role) values (s, owner_user, owner_username, owner_name, 'owner');
  return s;
end $$;
