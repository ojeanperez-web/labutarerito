UPDATE auth.users
SET encrypted_password = crypt('labutare2026', gen_salt('bf')),
    updated_at = now()
WHERE email = 'master@labutare.com.br';