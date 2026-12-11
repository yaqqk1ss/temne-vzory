# Temné vzory

Vzdělávací a zároveň satirický web o **dark patterns** (klamavých designových vzorech). Návštěvník se nejdřív dozví, co dark patterns jsou, proč vznikají a jak působí, a potom si je na čtyřech přehnaných ukázkách zkusí na vlastní kůži.

- **GitHub repozitář:** https://github.com/vase-jmeno/temne-vzory 
- **Web na školním serveru:** https://yarmolma25.llmp.spse-net.cz/temne-vzory/
- **Autor:** Maksym Yarmolenko 2.D 

## Obsah webu

| Stránka | Soubor | O čem je |
| --- | --- | --- |
| Úvod | `index.html` | Vysvětlení dark patterns, motivace, psychologie, rozcestník ukázek, katalog vzorů, jak se bránit |
| Cookie peklo | `cookies.html` | Cookie lišta, kde je přijetí jedno kliknutí a odmítnutí čtyřkrokový kvest |
| Košík pastí | `kosik.html` | E-shop s falešným odpočtem, předzaškrtnutými doplňky a poplatky, které se objeví až na konci |
| Kolo štěstí | `kolo.html` | Zmanipulované kolo s „skoro-výhrou“ a sběrem e-mailů |
| Zrušit odběr | `odber.html` | Utíkající tlačítko, povinná anketa, confirmshaming a ověření „nejste robot“ |

Všechny ukázky jsou fiktivní. Nic se neodesílá, neplatí ani neukládá a web nepoužívá žádné cookies ani externí knihovny.

## Použité dark patterns v ukázkách

- **Cookie peklo:** asymetrie voleb, obstrukce, předvolené zapnutí, „oprávněný zájem“, souhlas mlčením (odpočet), confirmshaming
- **Košík pastí:** falešná naléhavost (odpočet, který se resetuje), falešný nedostatek a sociální důkaz, přeškrtnutá „původní cena“, předzaškrtnuté doplňky, drip pricing, předvybraná nejdražší doprava, confirmshaming
- **Kolo štěstí:** zmanipulovaný výsledek (efekt skoro-výhry), gamifikace, předzaškrtnutý souhlas, falešná omezenost, falešná odměna
- **Zrušit odběr:** roach motel, utíkající tlačítko, povinná anketa, confirmshaming, zbytečná „zkouška robota“

## Struktura projektu

```
temne-vzory/
├── index.html
├── cookies.html
├── kosik.html
├── kolo.html
├── odber.html
├── css/
│   ├── style.css     # sdílené styly (proměnné, navigace, tlačítka, karty, patička)
│   └── demos.css     # styly interaktivních ukázek
├── js/
│   ├── main.js       # hamburger menu, akordeon, „podmínky“ v patičce
│   ├── cookies.js    # logika cookie lišty
│   ├── kosik.js      # logika košíku, odpočet, poplatky
│   ├── kolo.js       # logika kola štěstí
│   └── odber.js      # utíkající tlačítko a kroky zrušení odběru
└── README.md
```


## Splnění zadání

- **Minimálně 3 HTML stránky:** úvod + 4 podstránky s ukázkami
- **Společné prvky:** navigační lišta (na desktopu v řádku), funkční hamburger menu na mobilu, patička s autorem, odkazem na GitHub a vtipnými „falešnými podmínkami“ (otevírají se jako okno)
- **Mobile-first:** CSS je psané pro mobil a rozšiřuje se přes `@media (min-width: 640px / 820px / 1000px)`. Kontrola v prohlížeči na šířkách 320, 375, 768 a 1280 px: žádný horizontální posuvník
- **CSS transitions:** hamburger (animace na křížek a vysouvání menu), hover efekty tlačítek a karet, přepínače a zaškrtávátka, akordeon, vyjíždění cookie lišty, postupné „vyklápění“ poplatků, otáčení kola štěstí, skoky utíkajícího tlačítka, modální okno
- **Sémantické HTML5:** `header`, `nav`, `main`, `section`, `article`, `footer`, správná hierarchie nadpisů, `lang="cs"`
- **Přehledný a komentovaný kód:** CSS je rozdělené do očíslovaných sekcí, JS je rozdělené podle ukázek a komentované

## Přístupnost

Web je záměrně manipulativní jen **uvnitř ukázek**. Zbytek počítá s běžnými zásadami:

- odkaz „Přeskočit na obsah“, viditelný fokus, ovládání klávesnicí (včetně utíkajícího tlačítka, které se klávesnicí dá aktivovat)
- `aria-expanded` na hamburger menu a akordeonu, `aria-live` u dynamických hlášek
- respektuje se nastavení `prefers-reduced-motion` (animace se vypnou a tlačítko přestane utíkat)

