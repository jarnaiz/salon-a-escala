const laborBySku={sofa_patio:1,sofa_umbria:1,sofa_olivo:1,sofa_arcilla:1.5,sofa_azul:1,sofa_biblioteca:1,butaca_ratan:.25,butaca_lectura:.5,tvPale:.75,tvWalnut:.75,sideOak:1.75,sideWalnut:1.25,shelf40:.75,shelf80:.75,hol:.5,ortrask:.5,borgeby:.5,vittsjo:.5,kentia:0,ragkorn:0,bowl:0,navlinge:.125};
Object.assign(laborBySku,{"hemnesGreen":2.25,"bestaWide":1.65,"holmerud":0.5,"poangGreen":0.5,"morumGreen":0.1,"oxbergOak":1.2,"lauters":0.4,"vineClimb":0.1,"vineHang":0.5,"vineDrape":0.1,"walnutMirror":0.35,"ridstigRed":0.1,"pillowGold":0,"pillowBlue":0,"pillowGreen":0,"azulejoDuo":0.5,"wallLedge":0.4,"applePair":0.35});
Object.assign(laborBySku,{"tikaNoe":0,"tikaEve":0.08333333333333333,"kenOrsay":0.25,"kenTay":0.5,"mdmLilo":0.65,"mdmKerala":0.25,"skAitana":0.3,"skKaela":0.45});
const templates={
  "sofa_patio": {
    "product": "sofa_patio",
    "n": "KIVIK · Gunnared beige",
    "k": "sofa",
    "w": 228,
    "d": 95,
    "h": 83,
    "material": "IKEA · Gunnared beige",
    "note": "Precio promocional público válido hasta el 31/12/2026."
  },
  "hol": {
    "product": "hol",
    "n": "HOL · mesa baúl de acacia",
    "k": "table",
    "w": 98,
    "d": 50,
    "h": 50,
    "material": "IKEA · mesa baúl de acacia",
    "note": "Acacia maciza con laterales de celosía y tapa extraíble."
  },
  "tvPale": {
    "product": "tvPale",
    "n": "BESTÅ / LAPPVIKEN · mueble de TV efecto roble claro",
    "k": "tv",
    "w": 120,
    "d": 42,
    "h": 48,
    "material": "IKEA · mueble de TV efecto roble claro",
    "note": "Banco colocado bajo tu tele en la pared actual. La posición exacta del soporte se ajusta en casa."
  },
  "sideOak": {
    "product": "sideOak",
    "n": "TONSTAD · aparador en chapa de roble",
    "k": "cab",
    "w": 120.6,
    "d": 47.2,
    "h": 89.9,
    "material": "IKEA · aparador en chapa de roble",
    "note": "Medidas exteriores de la referencia comercial seleccionada."
  },
  "butaca_ratan": {
    "product": "butaca_ratan",
    "n": "BUSKBO · ratán tejido",
    "k": "armchair",
    "w": 72,
    "d": 63,
    "h": 75,
    "material": "IKEA · ratán tejido",
    "note": "Butaca sin cojín adicional."
  },
  "kentia": {
    "product": "kentia",
    "n": "HOWEA FORSTERIANA · kentia natural",
    "k": "plant",
    "w": 28,
    "d": 28,
    "h": 140,
    "material": "IKEA · kentia natural",
    "note": "El plano representa los 28 cm de diámetro del cubremaceta. La copa de la planta puede sobresalir."
  },
  "sofa_umbria": {
    "product": "sofa_umbria",
    "n": "KIVIK · Tallmyra verde oscuro",
    "k": "sofa",
    "w": 228,
    "d": 95,
    "h": 83,
    "material": "IKEA · Tallmyra verde oscuro",
    "note": "Precio promocional público válido hasta el 31/12/2026."
  },
  "ortrask": {
    "product": "ortrask",
    "n": "ÖRTRÄSK · mesa de centro de fresno marrón",
    "k": "oval",
    "w": 110,
    "d": 68,
    "h": 35,
    "material": "IKEA · mesa de centro de fresno marrón",
    "note": "Tablero orgánico de chapa de fresno."
  },
  "tvWalnut": {
    "product": "tvWalnut",
    "n": "BESTÅ / LAPPVIKEN · mueble de TV efecto nogal",
    "k": "tv",
    "w": 120,
    "d": 42,
    "h": 48,
    "material": "IKEA · mueble de TV efecto nogal",
    "note": "Banco colocado bajo tu tele en la pared actual. La posición exacta del soporte se ajusta en casa."
  },
  "sideWalnut": {
    "product": "sideWalnut",
    "n": "BESTÅ / LAPPVIKEN · aparador efecto nogal",
    "k": "cab",
    "w": 120,
    "d": 42,
    "h": 74,
    "material": "IKEA · aparador efecto nogal",
    "note": "Precio público hasta el 31/12/2026 o fin de existencias."
  },
  "sofa_olivo": {
    "product": "sofa_olivo",
    "n": "KIVIK · Tallmyra verde claro",
    "k": "sofa",
    "w": 228,
    "d": 95,
    "h": 83,
    "material": "IKEA · Tallmyra verde claro",
    "note": "Precio promocional público válido hasta el 31/12/2026."
  },
  "borgeby": {
    "product": "borgeby",
    "n": "BORGEBY · mesa redonda de abedul",
    "k": "round",
    "w": 70,
    "d": 70,
    "h": 42,
    "material": "IKEA · mesa redonda de abedul",
    "note": "Tablero circular de 70 cm y almacenaje abierto."
  },
  "sofa_arcilla": {
    "product": "sofa_arcilla",
    "n": "EKTORP con chaise longue · Alhamn rojo anaranjado oscuro",
    "k": "chaise",
    "w": 252,
    "d": 163,
    "h": 88,
    "material": "IKEA · Alhamn rojo anaranjado oscuro",
    "note": "Fondo del cuerpo recto 88 cm, fondo total con chaise longue 163 cm."
  },
  "vittsjo": {
    "product": "vittsjo",
    "n": "VITTSJÖ · mesa redonda beige y vidrio",
    "k": "round",
    "w": 75,
    "d": 75,
    "h": 45,
    "material": "IKEA · mesa redonda beige y vidrio",
    "note": "Tablero circular de vidrio y estructura metálica beige."
  },
  "sofa_azul": {
    "product": "sofa_azul",
    "n": "KIVIK 2 plazas · Gunnared azul",
    "k": "sofa",
    "w": 190,
    "d": 95,
    "h": 83,
    "material": "IKEA · Gunnared azul",
    "note": "Precio promocional público válido hasta el 31/12/2026."
  },
  "sofa_biblioteca": {
    "product": "sofa_biblioteca",
    "n": "EKTORP · Hakebo verde grisáceo",
    "k": "sofa",
    "w": 218,
    "d": 88,
    "h": 88,
    "material": "IKEA · Hakebo verde grisáceo",
    "note": ""
  },
  "butaca_lectura": {
    "product": "butaca_lectura",
    "n": "STRANDMON · Tibbleby amarillo",
    "k": "armchair",
    "w": 82,
    "d": 96,
    "h": 101,
    "material": "IKEA · Tibbleby amarillo",
    "note": ""
  },
  "shelf40": {
    "product": "shelf40",
    "n": "BILLY · librería estrecha, marrón efecto nogal",
    "k": "shelf",
    "w": 40,
    "d": 28,
    "h": 202,
    "material": "IKEA · librería estrecha, marrón efecto nogal",
    "note": "Módulo independiente. La medida incluye la estructura y el espacio de suelo se dibuja a escala."
  },
  "shelf80": {
    "product": "shelf80",
    "n": "BILLY · librería, marrón efecto nogal",
    "k": "shelf",
    "w": 80,
    "d": 28,
    "h": 202,
    "material": "IKEA · librería, marrón efecto nogal",
    "note": "Módulo independiente. La medida incluye la estructura y el espacio de suelo se dibuja a escala."
  }
}; for(const s of baseSchemes)for(const i of s.items){const {product,k,w,d,h,n,material,note}=i;templates[product]={product,k,w,d,h,n,material,note}}

for(const [key,w,d,h] of [["navlinge",7,22,34],["ragkorn",28,28,31],["bowl",34,34,11]]){const p=catalog[key];templates[key]={product:key,n:p.name,k:"accessory",w,d,h,material:"IKEA",note:p.note}}
for(const p of studioProducts){templates[p.key]={product:p.key,n:p.name,k:p.k,w:p.w,d:p.d,h:p.h,material:p.material,note:p.note};laborBySku[p.key]=p.laborHours}
Object.assign(catalog.skFoglerRincon,{legacyBundle:true});
const styleSeeds=[
  {
    "id": "foglerRincon",
    "n": "Rinconera en L · verde salvia",
    "desc": "Tres módulos Fogler enlazados. El frente de la L mira a la tele y el lateral da la espalda al comedor. Quedan 120 cm hasta la zona reservada para las sillas.",
    "items": [
      {
        "id": "S",
        "product": "skFoglerRincon",
        "x": 174,
        "y": 178,
        "r": 0,
        "z": 0
      },
      {
        "id": "TV",
        "product": "tvPale",
        "x": 79,
        "y": 1,
        "r": 0,
        "z": 0
      },
      {
        "id": "C",
        "product": "borgeby",
        "x": 156,
        "y": 163,
        "r": 0,
        "z": 0
      },
      {
        "id": "R",
        "product": "morumGreen",
        "x": 133,
        "y": 153,
        "r": 0,
        "z": 0
      },
      {
        "id": "L",
        "product": "skTreive",
        "x": 430,
        "y": 4,
        "r": 0,
        "z": 0
      },
      {
        "id": "EN",
        "product": "vineClimb",
        "x": 278,
        "y": 16,
        "r": 0,
        "z": 0
      }
    ]
  },
  {
    "id": "curvComedor",
    "n": "Curv · respaldo hacia el comedor",
    "desc": "Sofá atravesado, con los asientos hacia los ventanales y la tele en diagonal. La huella exterior deja 101 cm hasta la zona de las sillas y 103 cm entre el extremo del sofá y la pared de la puerta.",
    "items": [
      {
        "id": "S",
        "product": "sweeekCurv",
        "x": 285,
        "y": 50,
        "r": 270,
        "z": 0
      },
      {
        "id": "C",
        "product": "borgeby",
        "x": 177,
        "y": 117,
        "r": 0,
        "z": 0
      },
      {
        "id": "R",
        "product": "morumGreen",
        "x": 95,
        "y": 87,
        "r": 0,
        "z": 0
      },
      {
        "id": "TV",
        "product": "tvPale",
        "x": 79,
        "y": 1,
        "r": 0,
        "z": 0
      },
      {
        "id": "L",
        "product": "skTreive",
        "x": 430,
        "y": 4,
        "r": 0,
        "z": 0
      },
      {
        "id": "P",
        "product": "kentia",
        "x": 27,
        "y": 18,
        "r": 0,
        "z": 0
      }
    ]
  },
  {
    "id": "curvTv",
    "n": "Curv · de frente a la tele",
    "desc": "Para ver la tele más de frente. La trasera del sofá queda a 90 cm de la pared de la puerta y el extremo derecho a 140 cm de la zona de las sillas.",
    "items": [
      {
        "id": "S",
        "product": "sweeekCurv",
        "x": 121,
        "y": 188,
        "r": 0,
        "z": 0
      },
      {
        "id": "C",
        "product": "borgeby",
        "x": 150,
        "y": 73,
        "r": 0,
        "z": 0
      },
      {
        "id": "R",
        "product": "morumGreen",
        "x": 87,
        "y": 72,
        "r": 0,
        "z": 0
      },
      {
        "id": "TV",
        "product": "tvPale",
        "x": 79,
        "y": 1,
        "r": 0,
        "z": 0
      },
      {
        "id": "L",
        "product": "skTreive",
        "x": 430,
        "y": 4,
        "r": 0,
        "z": 0
      },
      {
        "id": "P",
        "product": "kentia",
        "x": 27,
        "y": 18,
        "r": 0,
        "z": 0
      }
    ]
  },
  {
    "id": "patioSalvia",
    "n": "Patio de salvia y bambú",
    "desc": "Sofá Coco de chenilla salvia, sillón Pia de ratán y librería Treive de bambú. La mesa baja de listones deja libre el paso junto al comedor.",
    "items": [
      {
        "id": "S",
        "product": "skCocoSalvia",
        "x": 55,
        "y": 275,
        "r": 0,
        "z": 0
      },
      {
        "id": "TV",
        "product": "tvPale",
        "x": 79,
        "y": 1,
        "r": 0,
        "z": 0
      },
      {
        "id": "C",
        "product": "skIoanis",
        "x": 115,
        "y": 166,
        "r": 0,
        "z": 0
      },
      {
        "id": "F",
        "product": "tikaPia",
        "x": 323,
        "y": 264,
        "r": 90,
        "z": 0
      },
      {
        "id": "L",
        "product": "skTreive",
        "x": 326,
        "y": 2,
        "r": 0,
        "z": 0
      },
      {
        "id": "A",
        "product": "skTasmani",
        "x": 418,
        "y": 2,
        "r": 0,
        "z": 0
      },
      {
        "id": "T",
        "product": "skTiyiOliva",
        "x": 325,
        "y": 218,
        "r": 0,
        "z": 0
      },
      {
        "id": "EN",
        "product": "vineClimb",
        "x": 278,
        "y": 16,
        "r": 0,
        "z": 0
      },
      {
        "id": "R",
        "product": "ridstigRed",
        "x": 54,
        "y": 139,
        "r": 0,
        "z": 0
      },
      {
        "id": "Q",
        "product": "azulejoDuo",
        "x": 117,
        "y": 376,
        "r": 180,
        "z": 128
      }
    ]
  },
  {
    "id": "bibliotecaMango",
    "n": "Biblioteca de mango y mármol",
    "desc": "La librería Wayampi y la Arko reúnen 2,27 m de frente de libros. El sillón Nono verde oliva forma un rincón de lectura junto a la auxiliar de terracota.",
    "items": [
      {
        "id": "S",
        "product": "sofa_biblioteca",
        "x": 51,
        "y": 289,
        "r": 0,
        "z": 0
      },
      {
        "id": "TV",
        "product": "tvWalnut",
        "x": 79,
        "y": 1,
        "r": 0,
        "z": 0
      },
      {
        "id": "B1",
        "product": "mdmWayampi",
        "x": 326,
        "y": 2,
        "r": 0,
        "z": 0
      },
      {
        "id": "B2",
        "product": "tikaArko",
        "x": 480,
        "y": 2,
        "r": 0,
        "z": 0
      },
      {
        "id": "C",
        "product": "tikaVirgile",
        "x": 115,
        "y": 171,
        "r": 0,
        "z": 0
      },
      {
        "id": "F",
        "product": "mdmNono",
        "x": 323,
        "y": 269,
        "r": 90,
        "z": 0
      },
      {
        "id": "T",
        "product": "tikaGeorges",
        "x": 334,
        "y": 211,
        "r": 0,
        "z": 0
      },
      {
        "id": "R",
        "product": "morumGreen",
        "x": 50,
        "y": 145,
        "r": 0,
        "z": 0
      },
      {
        "id": "EN",
        "product": "vineHang",
        "x": 278,
        "y": 16,
        "r": 0,
        "z": 140
      },
      {
        "id": "Q",
        "product": "applePair",
        "x": 125,
        "y": 377,
        "r": 180,
        "z": 137
      }
    ]
  },
  {
    "id": "azulCal",
    "n": "Azul petróleo y cal",
    "desc": "Sofá cama Julian en posición cerrada, sillón Olea de bouclé crema y mesa Travertino. La estantería Isaia queda suspendida sobre el aparador de acacia.",
    "items": [
      {
        "id": "S",
        "product": "mdmJulian",
        "x": 70,
        "y": 281,
        "r": 0,
        "z": 0
      },
      {
        "id": "TV",
        "product": "tvPale",
        "x": 79,
        "y": 1,
        "r": 0,
        "z": 0
      },
      {
        "id": "C",
        "product": "mdmTravertino",
        "x": 99,
        "y": 177,
        "r": 0,
        "z": 0
      },
      {
        "id": "F",
        "product": "skOlea",
        "x": 329,
        "y": 271,
        "r": 90,
        "z": 0
      },
      {
        "id": "A",
        "product": "skTasmani",
        "x": 350,
        "y": 2,
        "r": 0,
        "z": 0
      },
      {
        "id": "L",
        "product": "tikaIsaia",
        "x": 375,
        "y": 1,
        "r": 0,
        "z": 132
      },
      {
        "id": "T",
        "product": "skTiyiOliva",
        "x": 328,
        "y": 224,
        "r": 0,
        "z": 0
      },
      {
        "id": "P",
        "product": "kentia",
        "x": 512,
        "y": 10,
        "r": 0,
        "z": 0
      },
      {
        "id": "R",
        "product": "ridstigRed",
        "x": 46,
        "y": 144,
        "r": 0,
        "z": 0
      },
      {
        "id": "EN",
        "product": "vineClimb",
        "x": 278,
        "y": 16,
        "r": 0,
        "z": 0
      }
    ]
  }
];
for(const [key,thumb] of Object.entries({
  "sofa_patio": "assets/catalogo/sofa-patio-9acb37d8d952391e.png",
  "sofa_umbria": "assets/catalogo/sofa-umbria-309af7eb8f9f5547.png",
  "sofa_olivo": "assets/catalogo/sofa-olivo-c971bf880e3eba7d.png",
  "sofa_arcilla": "assets/catalogo/sofa-arcilla-2875d4f526a64916.png",
  "sofa_azul": "assets/catalogo/sofa-azul-69181266ca8d2d6e.png",
  "sofa_biblioteca": "assets/catalogo/sofa-biblioteca-fca14a30e689eab4.png",
  "butaca_ratan": "assets/catalogo/butaca-ratan-32bb002e8cb2ce19.png",
  "butaca_lectura": "assets/catalogo/butaca-lectura-bb67e2317f760887.png",
  "tvWalnut": "assets/catalogo/tvwalnut-0997ee178612b959.png",
  "tvPale": "assets/catalogo/tvpale-cdbd1d73f735aa79.png",
  "sideOak": "assets/catalogo/sideoak-ed0a1d6d90dc422e.png",
  "shelf40": "assets/catalogo/shelf40-4643e5d1a4ec969b.png",
  "shelf80": "assets/catalogo/shelf80-5a52fb1b2f2bd7bb.png",
  "sideWalnut": "assets/catalogo/sidewalnut-63ea4046235959fb.png",
  "hol": "assets/catalogo/hol-a65fb724e2bf4200.png",
  "ortrask": "assets/catalogo/ortrask-05f415af1e039d45.png",
  "borgeby": "assets/catalogo/borgeby-4b55969ba1290cfe.png",
  "vittsjo": "assets/catalogo/vittsjo-ed811a8d690525aa.png",
  "kentia": "assets/catalogo/kentia-11603527ce366ef6.png",
  "ragkorn": "assets/catalogo/ragkorn-99cc35d207e6925c.png",
  "bowl": "assets/catalogo/bowl-21bdcf9b37172010.png",
  "navlinge": "assets/catalogo/navlinge-f57b0662dedac753.png",
  "hemnesGreen": "assets/catalogo/hemnesgreen-894f42e8397b6306.png",
  "bestaWide": "assets/catalogo/bestawide-9bf4258863877e22.png",
  "holmerud": "assets/catalogo/holmerud-c4063bc7b9576b75.png",
  "morumGreen": "assets/catalogo/morumgreen-a786ed54e0291de4.png",
  "lauters": "assets/catalogo/lauters-9517f45bfac97b1a.png",
  "poangGreen": "assets/catalogo/poanggreen-576bcd2833993729.png",
  "oxbergOak": "assets/catalogo/oxbergoak-56760572cfb284c0.png",
  "vineClimb": "assets/catalogo/vineclimb-b820707d0ac5a7ba.png",
  "vineHang": "assets/catalogo/vinehang-32fa93777a0e42ec.png",
  "vineDrape": "assets/catalogo/vinedrape-9bffeb4bf0f86baa.png",
  "walnutMirror": "assets/catalogo/walnutmirror-6f7d48588fd29041.png",
  "ridstigRed": "assets/catalogo/ridstigred-74e6919a7799f4c0.png",
  "pillowGold": "assets/catalogo/pillowgold-764746e810a21441.png",
  "pillowBlue": "assets/catalogo/pillowblue-fb3834f671db7273.png",
  "pillowGreen": "assets/catalogo/pillowgreen-9cfbfb17bccf5f9d.png",
  "azulejoDuo": "assets/catalogo/azulejoduo-3ac8a01376177035.png",
  "wallLedge": "assets/catalogo/wallledge-15a70df29cdcfcca.png",
  "applePair": "assets/catalogo/applepair-55414837d5accfd1.png",
  "tikaNoe": "assets/catalogo/tikanoe-95c4263f51948aaa.png",
  "tikaEve": "assets/catalogo/tikaeve-bf4703dd0069da45.png",
  "kenOrsay": "assets/catalogo/kenorsay-b1f5d5403141ce16.png",
  "kenTay": "assets/catalogo/kentay-a2ea94226ab58029.png",
  "mdmLilo": "assets/catalogo/mdmlilo-f5419c49e0051ee0.png",
  "mdmKerala": "assets/catalogo/mdmkerala-95f96e7d1df56ce1.png",
  "skAitana": "assets/catalogo/skaitana-1eb0c4021c7558bd.png",
  "skKaela": "assets/catalogo/skkaela-e927d1aa1a854737.png",
  "skFoglerRecto": "assets/catalogo/skfoglerrecto-a833301d2eb993be.png",
  "skFoglerEsquina": "assets/catalogo/skfogleresquina-ebe62668a5e0f7f7.png",
  "skFoglerRincon": "assets/catalogo/skfoglerrincon-ab65b3d0b3c988c2.png",
  "sweeekCurv": "assets/catalogo/sweeekcurv-fde6266b98bca4eb.png",
  "ikeaTolkningBench": "assets/catalogo/ikeatolkningbench-a01f606fc3fca884.png",
  "ikeaSandaredPouf": "assets/catalogo/ikeasandaredpouf-7cdaea02e020a0bc.png",
  "sklumTeresia": "assets/catalogo/sklumteresia-b480347c9f85dc8f.png",
  "ikeaLandskrona": "assets/catalogo/ikealandskrona-097ac59271b3e827.png",
  "ikeaFjallbo198": "assets/catalogo/ikeafjallbo198-0667a0cfc74c43ae.png",
  "ikeaStockholm40": "assets/catalogo/ikeastockholm40-5f1be1fb81ac8c00.png",
  "tikaSina": "assets/catalogo/tikasina-bde56137e11a9c79.png",
  "skCocoSalvia": "assets/catalogo/skcocosalvia-573c47773a5501ec.png",
  "mdmJulian": "assets/catalogo/mdmjulian-bcabb9a864dfd7d4.png",
  "tikaArko": "assets/catalogo/tikaarko-51aeba2607f0e64a.png",
  "skTreive": "assets/catalogo/sktreive-95e8622b873a106b.png",
  "mdmNono": "assets/catalogo/mdmnono-fccc016caadba6b1.png",
  "tikaPia": "assets/catalogo/tikapia-bafb5251d50ed922.png",
  "skTasmani": "assets/catalogo/sktasmani-a0d96f71664e0003.png",
  "mdmWayampi": "assets/catalogo/mdmwayampi-2956813b24f416a6.png",
  "tikaVirgile": "assets/catalogo/tikavirgile-1cb72f2b9c2bf376.png",
  "skOlea": "assets/catalogo/skolea-8d54ddcfc0752d3c.png",
  "mdmPerseus": "assets/catalogo/mdmperseus-8fc4dbc4386b3731.png",
  "tikaGeorges": "assets/catalogo/tikageorges-7146af561addab4b.png",
  "skIoanis": "assets/catalogo/skioanis-1a9028f0305b0353.png",
  "mdmTravertino": "assets/catalogo/mdmtravertino-e642aadf49d62483.png",
  "tikaIsaia": "assets/catalogo/tikaisaia-3a7e847bfbc7090a.png",
  "skTiyiOliva": "assets/catalogo/sktiyioliva-80b04134e2bb45f8.png",
  "mdmAssia": "assets/catalogo/mdmassia-c4f6293863a017ac.png"
}))catalog[key].thumb=thumb;
const plantKeys=["vineClimb","vineHang","vineDrape"];
