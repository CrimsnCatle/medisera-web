# Medisera – naudotojo sąsaja

**Modulis:** T120B165 Saityno taikomųjų programų projektavimas
**Studentas:** Pijus Buknys, IF-4

Registracijos pas gydytojus sistemos „Medisera“ naudotojo sąsaja. Ji naudoja [Medisera API](https://github.com/CrimsnCatle/Medisera-api).

## Technologijos

| Paskirtis | Technologija |
|---|---|
| Karkasas | React 19 |
| Kūrimo įrankis | Vite |
| Maršrutai | React Router |
| Ikonėlės (SVG) | lucide-react |
| Šriftas | Onest (`@fontsource-variable/onest`) |
| Stiliai | Paprastas CSS (`src/styles/`) |

## Paleidimas

Pirmiausia turi veikti API (`npm start` projekte `medisera-api`, adresu http://localhost:3000).

```bash
npm install
npm run dev        # http://localhost:5173
```

Kūrimo metu Vite užklausas į `/api` persiunčia API serveriui (`vite.config.js`, `server.proxy`). Naršyklei sąsaja ir API atrodo kaip vienas adresas, todėl refresh slapukas veikia be papildomų nustatymų.

Talpinimui: `npm run build` sukuria aplanką `dist/`. API adresas nurodomas `.env` faile, kintamuoju `VITE_API_URL` (žr. `.env.example`).

Demonstracinės paskyros (slaptažodis `Medisera2026!`): `admin@medisera.lt`, `tomas.petraitis@medisera.lt`, `jonas.jonaitis@example.com`.

## Struktūra

```
src/
  main.jsx            programos pradžia, šriftas ir CSS failai
  App.jsx             maršrutai
  api.js              API klientas: žetonai, automatinis refresh
  auth.jsx            prisijungimo būsena (React Context)
  messages.js         API klaidų vertimas į lietuvių kalbą
  components/         Layout (header, meniu, footer), Modal, Toast, Ticket, ui
  forms/Forms.jsx     klinikos, paslaugos, registracijos ir vizito formos
  pages/              puslapiai
  styles/
    tokens.css        spalvų paletė, šriftas, tarpai
    base.css          bazinis stilius
    components.css    komponentų stiliai
    animations.css    visos animacijos
    responsive.css    lūžio taškai ir „hamburger“ meniu
public/images/        SVG iliustracijos
```

## Puslapiai ir API metodai

| Puslapis | Kas gali | API |
|---|---|---|
| Pradžia, klinikų sąrašas | visi | `GET /api/clinics` (paieška, miestas, puslapiai), `POST /api/clinics` (ADMIN) |
| Klinika ir jos paslaugos | visi | `GET/PUT/DELETE /api/clinics/{id}`, `GET/POST/PUT/DELETE .../services` |
| Registracija vizitui | PATIENT, ADMIN | `POST .../services/{id}/appointments` |
| Mano vizitai | prisijungę | `GET /api/appointments`, `PUT/DELETE .../appointments/{id}` |
| Klinikos panelė | ADMIN, DOCTOR | `GET /api/clinics/{id}/dashboard` |
| Naudotojai | ADMIN | `GET /api/users`, `PUT /api/users/{id}/role` |
| Prisijungimas, registracija | svečias | `POST /api/auth/login`, `/register`, `/refresh`, `/logout` |

## Kur kas realizuota (gynimui)

- **Karkasas – React.** Komponentais paremta biblioteka: puslapis sudedamas iš funkcijų-komponentų (`Ticket`, `Modal` ir kt.), kurios grąžina JSX. Alternatyvos: Vue, Angular, Svelte.
- **Būsena.** Komponento būsena – `useState` (pvz. formos laukai). Bendra visai programai prisijungimo būsena – React Context (`src/auth.jsx`). Access žetonas laikomas tik atmintyje (`src/api.js`), ne `localStorage`, kad XSS skriptas negalėtų jo rasti.
- **Žetonų atnaujinimas.** Perkrovus puslapį iškart kviečiamas `/api/auth/refresh` (`auth.jsx`). Gavus 401 dėl pasibaigusio žetono, `api.js` atnaujina žetoną ir pakartoja užklausą.
- **Nestandartinis šriftas.** Paketas `@fontsource-variable/onest` importuojamas `src/main.jsx`, šeima nurodoma `src/styles/tokens.css` (`--font`). Šrifto failai įtraukiami į programos rinkinį, Google Fonts nenaudojamas.
- **Animacijos.** Visos – `src/styles/animations.css`: krovimo mirguliavimas (`shimmer`), įvado pasirodymas (`rise`, `slip-in`), kortelių pakilimas užvedus pelę, modalinio lango atsivėrimas, pranešimų įslydimas, antspaudas ant talono (`stamp`). Išjungiamos, kai naudotojas pasirinkęs „mažinti judesį“.
- **Lūžio taškai.** `src/styles/responsive.css`: `@media (max-width: 960px)`, `860px` (meniu virsta „hamburgeriu“), `560px` (telefonas).
- **Vektorinė grafika.** Ikonėlės – `lucide-react` (SVG komponentai, ryškios bet kokiu dydžiu ir keičia spalvą per CSS `currentColor`). Iliustracijos – `public/images/*.svg`, logotipas – `Layout.jsx`.
- **Įvesties elementai:** text, email, password, tel, number, datetime-local, range, search, select, textarea, radio.
- **Modaliniai langai:** HTML `<dialog>` (`components/Modal.jsx`) – kūrimo, redagavimo ir trynimo formoms.
- **Grįžtamasis ryšys:** pranešimai (`components/Toast.jsx`) ir klaidos prie formų laukų, be `alert()`.
