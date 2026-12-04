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

## Eigen forumberichten

Het forum gebruikt Supabase Anonymous Auth, dus bezoekers hebben geen account nodig. De Supabase-sessie wordt in de browser bewaard (browseropslag, geen losse gebruikersnaam-cookie). Zolang die browsergegevens blijven staan, herkent Supabase dezelfde gebruiker en kan die alleen diens eigen berichten en reacties aanpassen of verwijderen. Wissen van browsergegevens of wisselen van apparaat maakt een nieuwe anonieme gebruiker aan.

De databasebeveiliging staat in `migrations/`. Voer nieuwe migraties vanuit `cod/supabase/` uit met:

```sh
./node_modules/.bin/supabase db push
```

De migratie geeft bezoekers alleen wijzigingsrecht op de inhoud (`content`) van hun eigen berichten en reacties. De bestaande row-level security blijft bepalen welke records ze mogen wijzigen of verwijderen.

De upload- en adminbeveiliging staat ook in database- en Edge Function-migraties: media kan alleen naar de eigen map en met toegestane bestandstypen, en adminpogingen krijgen een server-side blokkade van 15 minuten na drie fouten.

## Beveiligingsgeheimen

De admincode staat alleen in `supabase/.env` en als Supabase Function secret. Dit `.env`-bestand is genegeerd door Git en hoort nooit in GitHub of Vercel te staan. De huidige willekeurige admincode is lokaal opgeslagen in dit bestand; open het daar om de ADMIN-knop te gebruiken. Als de code ooit verandert, werk dan het lokale bestand en het Supabase-geheim tegelijk bij.

De frontend gebruikt alleen de publieke Supabase publishable key. De service-role key blijft in de Supabase Edge Function en wordt niet naar de browser gestuurd.
