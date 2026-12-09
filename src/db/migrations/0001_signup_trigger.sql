-- Cria o perfil e a assinatura básica automaticamente quando alguém se cadastra
-- (auth.users é gerenciada pelo Supabase Auth; não entra no schema.ts do Drizzle).
create or replace function public.handle_new_user()
returns trigger
set search_path = ''
as $$
begin
  -- 'nome'/'telefone' vêm do cadastro por e-mail; 'full_name'/'name' vêm do Google
  -- (login social não coleta telefone, então fica nulo nesse caso).
  insert into public.perfis (id, nome, telefone)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'nome',
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name',
      split_part(new.email, '@', 1)
    ),
    new.raw_user_meta_data->>'telefone'
  );

  insert into public.assinaturas (dono_id, plano)
  values (new.id, 'basico');

  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
