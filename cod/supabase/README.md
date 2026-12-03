# Forum-admincode

Het forum toont een **ADMIN**-knop. Na drie onjuiste codes verdwijnt hij voor de huidige paginaweergave. Een juiste code opent de adminfuncties voor het huidige tabblad.

## Lokale omgeving

De lokale code staat in `.env` naast dit bestand. Dit bestand staat in `.gitignore` en wordt niet naar de repository geüpload. Start de functie lokaal vanuit `cod/supabase/` met:

```sh
supabase functions serve forum-admin --env-file .env
```

## Online zetten

Een lokale `.env` wordt niet automatisch naar Supabase geüpload. Stel de secret in vanuit deze map en deploy daarna de Edge Function:

```sh
supabase secrets set --env-file .env
supabase functions deploy forum-admin
```

De functie gebruikt daarnaast `SUPABASE_URL` en `SUPABASE_SERVICE_ROLE_KEY` uit de Supabase server environment. Zet de service-role key nooit in frontendbestanden.
