# Lietuvos VS skolos projekcijos

Interaktyvus įrankis, rodantis, kaip keičiasi Lietuvos valdžios sektoriaus skola iki 2045 m., kai keičiamos
makroekonominės, fiskalinės ir pensijų sistemos prielaidos. Skaičiavimai atkartoja „Excel“ skaičiuoklę
`VS_deficitai_ir_skola_prognozes_v6.xlsm`.

## Paleidimas

Įrankiui nereikia serverio. Atsidarykite `index.html` naršyklėje arba paskelbkite aplanką per GitHub Pages
(Settings → Pages → Deploy from a branch → `main` / root).

| Failas | Paskirtis |
|---|---|
| `index.html` | puslapis ir stiliai |
| `app.js` | valdikliai, grafikai, tikslų sprendimas, nuorodos |
| `engine.js` | skaičiavimo variklis (Excel lapo „Variklis“ atkartojimas); veikia ir Node.js |
| `data.js` | FM prognozė, istoriniai duomenys ir „Sodros“ modelio rezultatai |
| `zaidimas.html` | žaidimas „Finansų ministro metai“ (naudoja tą patį variklį ir duomenis) |
| `tools/` | skriptai duomenims atnaujinti iš Excel failo |

## Duomenų atnaujinimas (pvz., gavus naują FM prognozę)

1. Atnaujinkite Excel failą ir įdėkite jį į `tools/` kaip `v6.xlsm`.
2. `python3 extract_static.py` – prognozė, konstantos ir istoriniai duomenys (`static.json`).
3. Suskaičiuokite „Sodros“ derinius: `runx.py` pagal `sodra_specs.json` (žymės s0–s3) ir `grid_specs.json`
   (s0d0…s3d4). Perskaičiavimui reikia LibreOffice.
4. `python3 extract_grid.py` – sukuria `data.js`.
5. `node validate.js` – palygina variklį su Excel rezultatais.

## Tikslumas ir supaprastinimai

* Su tomis pačiomis prielaidomis variklis sutampa su Excel 10⁻⁷ p. p. BVP tikslumu (visi 5 „Pulto“ scenarijai,
  20 indeksavimo taisyklės ir pensinio amžiaus derinių).
* „Sodros“ modelis suskaičiuotas keturiems nominaliojo BVP augimo taškams (2,5; 3,8; 5,1; 6,6 %). Tarp jų
  interpoliuojama. Kitoms augimo ir defliatoriaus prielaidoms 2045 m. skola nuo Excel skyrėsi ne daugiau kaip 0,2 p. p. BVP.
* Prognozės laikotarpis (2026–2029 m.) fiksuotas; biudžeto rizikų scenarijaus nėra; rizikos premija taikoma nuo 2030 m.

Nuoroda į konkretų scenarijų saugoma adreso dalyje po `#`, pvz. `#rate-5p6-ra-67` (palūkanos 5,6 %, pensinis amžius 67 m.).
