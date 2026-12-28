(function (root) {
  'use strict';
  const data = {
  "version": 2,
  "profiles": {
    "sacarose": {
      "label": "Sacarose (açúcar comum)",
      "pac": 100,
      "pod": 100,
      "base": "sugar"
    },
    "dextrose": {
      "label": "Dextrose",
      "pac": 190,
      "pod": 70,
      "base": "sugar"
    },
    "invertido": {
      "label": "Açúcar invertido",
      "pac": 190,
      "pod": 130,
      "base": "sugar"
    },
    "frutose": {
      "label": "Frutose",
      "pac": 190,
      "pod": 160,
      "base": "sugar"
    },
    "glicose": {
      "label": "Glicose em pó (DE 38–42)",
      "pac": 90,
      "pod": 45,
      "base": "sugar"
    },
    "lactose": {
      "label": "Lactose (leite)",
      "pac": 100,
      "pod": 16,
      "base": "carbs"
    },
    "fruta": {
      "label": "Açúcares de fruta (mistura tipo invertido)",
      "pac": 190,
      "pod": 130,
      "base": "sugar"
    },
    "maltodextrina": {
      "label": "Maltodextrina",
      "pac": 30,
      "pod": 15,
      "base": "carbs_total"
    },
    "nenhum": {
      "label": "Sem contribuição relevante a PAC/POD",
      "pac": 0,
      "pod": 0,
      "base": "none"
    },
    "misto": {
      "label": "Mistura de sacarose + lactose (produtos lácteos doces)",
      "pac": 100,
      "pod": 100,
      "base": "mixed"
    }
  },
  "targets": {
    "gelato": {
      "sugar": [
        16,
        22
      ],
      "fat": [
        6,
        12
      ],
      "solids": [
        32,
        42
      ],
      "water": [
        58,
        68
      ],
      "pac": [
        220,
        300
      ],
      "pod": [
        140,
        200
      ]
    },
    "sorbet": {
      "sugar": [
        20,
        22
      ],
      "solids": [
        28,
        34
      ],
      "pac": [
        280,
        340
      ],
      "pod": [
        200,
        270
      ]
    }
  },
  "categories": [
    "Açúcares",
    "Lácteos",
    "Frutas",
    "Oleaginosas e pastas",
    "Cacau e chocolate",
    "Estabilizantes e fibras",
    "Leves e alternativas",
    "Líquidos",
    "Gorduras",
    "Outros"
  ],
  "ingredients": [
    {
      "id": "abacate-avocado",
      "name": "Abacate (avocado)",
      "category": "Frutas",
      "sugar": 7,
      "carbs": 7.8,
      "fat": 14.7,
      "protein": 2,
      "other": 6.7,
      "pac": 13.3,
      "pod": 9.1,
      "profile": "fruta",
      "scope": "gelato",
      "source": "base"
    },
    {
      "id": "amendoim",
      "name": "Amendoim",
      "category": "Oleaginosas e pastas",
      "sugar": 1,
      "carbs": 18,
      "fat": 53,
      "protein": 25,
      "other": 2,
      "pac": 1,
      "pod": 1,
      "profile": "sacarose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "amora",
      "name": "Amora",
      "category": "Frutas",
      "sugar": 4.9,
      "carbs": 12,
      "fat": 0.4,
      "protein": 1.4,
      "other": 10,
      "pac": 9.31,
      "pod": 6.37,
      "profile": "fruta",
      "scope": "gelato",
      "source": "base"
    },
    {
      "id": "acucar-sacarose",
      "name": "Açúcar (sacarose)",
      "category": "Açúcares",
      "sugar": 100,
      "carbs": 0,
      "fat": 0,
      "protein": 0,
      "other": 0,
      "pac": 100,
      "pod": 100,
      "profile": "sacarose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "acucar-mascavo",
      "name": "Açúcar mascavo",
      "category": "Açúcares",
      "sugar": 97,
      "carbs": 1,
      "fat": 0,
      "protein": 0.12,
      "other": 0.54,
      "pac": 97,
      "pod": 97,
      "profile": "sacarose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "banana",
      "name": "Banana",
      "category": "Frutas",
      "sugar": 12,
      "carbs": 13,
      "fat": 0,
      "protein": 1,
      "other": 3.45,
      "pac": 22.8,
      "pod": 15.6,
      "profile": "fruta",
      "scope": "gelato",
      "source": "base"
    },
    {
      "id": "cacau-em-po-100-melken-a",
      "name": "Cacau em pó 100% (Melken)",
      "category": "Cacau e chocolate",
      "sugar": 0,
      "carbs": 3,
      "fat": 11,
      "protein": 23,
      "other": 58,
      "pac": 0,
      "pod": 0,
      "profile": "nenhum",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "cacau-em-po-100-barry-callebaut",
      "name": "Cacau em pó 100% Barry Callebaut",
      "category": "Cacau e chocolate",
      "sugar": 0,
      "carbs": 18.5,
      "fat": 11,
      "protein": 24,
      "other": 30,
      "pac": 0,
      "pod": 0,
      "profile": "nenhum",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "cacau-em-po-100-melken-b",
      "name": "Cacau em pó 100% Melken",
      "category": "Cacau e chocolate",
      "sugar": 0,
      "carbs": 26,
      "fat": 11,
      "protein": 23,
      "other": 32,
      "pac": 0,
      "pod": 0,
      "profile": "nenhum",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "cacau-em-po-preto-100-dabella",
      "name": "Cacau em pó preto 100% (daBella)",
      "category": "Cacau e chocolate",
      "sugar": 0,
      "carbs": 3,
      "fat": 10,
      "protein": 20,
      "other": 62,
      "pac": 0,
      "pod": 0,
      "profile": "nenhum",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "cafe",
      "name": "Café",
      "category": "Líquidos",
      "sugar": 0,
      "carbs": 0,
      "fat": 0,
      "protein": 0,
      "other": 2,
      "pac": 0,
      "pod": 0,
      "profile": "nenhum",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "chocolate-amargo-70",
      "name": "Chocolate amargo 70%",
      "category": "Cacau e chocolate",
      "sugar": 26.4,
      "carbs": 4.5,
      "fat": 38,
      "protein": 9,
      "other": 14.42,
      "pac": 26.4,
      "pod": 26.4,
      "profile": "sacarose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "coco-em-po-coconut-milk-powder",
      "name": "Coco em pó (coconut milk powder)",
      "category": "Leites vegetais e coco",
      "sugar": 42,
      "carbs": 35,
      "fat": 14,
      "protein": 3,
      "other": 0,
      "pac": 79.8,
      "pod": 54.6,
      "profile": "fruta",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "coco-in-natura",
      "name": "Coco in natura",
      "category": "Frutas",
      "sugar": 6.2,
      "carbs": 9,
      "fat": 33.5,
      "protein": 3.3,
      "other": 0,
      "pac": 11.78,
      "pod": 8.06,
      "profile": "fruta",
      "scope": "gelato",
      "source": "base"
    },
    {
      "id": "coco-ralado",
      "name": "Coco ralado",
      "category": "Frutas",
      "sugar": 6,
      "carbs": 9,
      "fat": 65,
      "protein": 7,
      "other": 10,
      "pac": 11.4,
      "pod": 7.8,
      "profile": "fruta",
      "scope": "gelato",
      "source": "base"
    },
    {
      "id": "creme-de-leite-15-italac",
      "name": "Creme de leite 15% (Italac)",
      "category": "Lácteos",
      "sugar": 0,
      "carbs": 0.48,
      "fat": 15,
      "protein": 3,
      "other": 0,
      "pac": 0.48,
      "pod": 0.0768,
      "profile": "lactose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "creme-de-leite-20-cemil",
      "name": "Creme de leite 20% (Cemil)",
      "category": "Lácteos",
      "sugar": 0,
      "carbs": 3.1,
      "fat": 20,
      "protein": 3.1,
      "other": 0.4,
      "pac": 3.1,
      "pod": 0.496,
      "profile": "lactose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "creme-de-leite-30-gourmet",
      "name": "Creme de leite 30% (Gourmet)",
      "category": "Lácteos",
      "sugar": 0,
      "carbs": 3.2,
      "fat": 30,
      "protein": 2.2,
      "other": 0,
      "pac": 3.2,
      "pod": 0.512,
      "profile": "lactose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "creme-de-leite-ccgl",
      "name": "Creme de leite CCGL",
      "category": "Lácteos",
      "sugar": 0,
      "carbs": 4.5,
      "fat": 17,
      "protein": 3.3,
      "other": 0,
      "pac": 4.5,
      "pod": 0.72,
      "profile": "lactose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "creme-de-leite-fresco-35",
      "name": "Creme de leite fresco 35%",
      "category": "Lácteos",
      "sugar": 0,
      "carbs": 4,
      "fat": 35,
      "protein": 2.1,
      "other": 0.5,
      "pac": 4,
      "pod": 0.64,
      "profile": "lactose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "cupuacu",
      "name": "Cupuaçu",
      "category": "Frutas",
      "sugar": 7,
      "carbs": 0,
      "fat": 0.6,
      "protein": 0.8,
      "other": 3,
      "pac": 13.3,
      "pod": 9.1,
      "profile": "fruta",
      "scope": "gelato",
      "source": "base"
    },
    {
      "id": "darf-soft-sugar-acucar-especial",
      "name": "Darf Soft Sugar (açúcar especial)",
      "category": "Açúcares",
      "sugar": 96,
      "carbs": 0,
      "fat": 0,
      "protein": 0,
      "other": 0,
      "pac": 96,
      "pod": 96,
      "profile": "sacarose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "dextrose",
      "name": "Dextrose",
      "category": "Açúcares",
      "sugar": 91.7,
      "carbs": 0,
      "fat": 0,
      "protein": 0,
      "other": 0,
      "pac": 174.23,
      "pod": 64.19,
      "profile": "dextrose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "doce-de-leite-aviacao",
      "name": "Doce de leite Aviação",
      "category": "Açúcares e doces",
      "sugar": 39.9,
      "carbs": 11.6,
      "fat": 8.3,
      "protein": 8,
      "other": 1.7,
      "pac": 51.5,
      "pod": 41.756,
      "profile": "misto",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "doce-de-leite-caseiro",
      "name": "Doce de leite - Leite Condensado",
      "category": "Açúcares e doces",
      "sugar": 45.0,
      "carbs": 10.0,
      "fat": 8.0,
      "protein": 7.5,
      "other": 1.7,
      "pac": 55.0,
      "pod": 46.6,
      "profile": "misto",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "elmlea-vegan",
      "name": "Elmlea vegan",
      "category": "Lácteos e alternativas",
      "sugar": 1.3,
      "carbs": 1,
      "fat": 31,
      "protein": 0.6,
      "other": 0.01,
      "pac": 1.3,
      "pod": 1.3,
      "profile": "sacarose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "farinha-de-amendoas",
      "name": "Farinha de amêndoas",
      "category": "Oleaginosas e pastas",
      "sugar": 4,
      "carbs": 17,
      "fat": 50,
      "protein": 21,
      "other": 0,
      "pac": 4,
      "pod": 4,
      "profile": "sacarose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "fruta-perfil-generico",
      "name": "Fruta (perfil genérico)",
      "category": "Frutas",
      "sugar": 8,
      "carbs": 4,
      "fat": 0,
      "protein": 3,
      "other": 10,
      "pac": 15.2,
      "pod": 10.4,
      "profile": "fruta",
      "scope": "gelato",
      "source": "base"
    },
    {
      "id": "gema-de-ovo",
      "name": "Gema de ovo",
      "category": "Lácteos e ovos",
      "sugar": 0,
      "carbs": 0,
      "fat": 29.1,
      "protein": 15.8,
      "other": 1.9,
      "pac": 0,
      "pod": 0,
      "profile": "lactose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "goma-de-alfarroba",
      "name": "Goma de alfarroba",
      "category": "Estabilizantes e fibras",
      "sugar": 0,
      "carbs": 0,
      "fat": 0,
      "protein": 0,
      "other": 100,
      "pac": 0,
      "pod": 0,
      "profile": "nenhum",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "graviola",
      "name": "Graviola",
      "category": "Frutas",
      "sugar": 9,
      "carbs": 0,
      "fat": 10,
      "protein": 0.6,
      "other": 1.5,
      "pac": 17.1,
      "pod": 11.7,
      "profile": "fruta",
      "scope": "gelato",
      "source": "base"
    },
    {
      "id": "inulina",
      "name": "Inulina",
      "category": "Estabilizantes e fibras",
      "sugar": 0.5,
      "carbs": 0,
      "fat": 0,
      "protein": 0,
      "other": 99.5,
      "pac": 0,
      "pod": 10,
      "profile": "nenhum",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "leite-condensado",
      "name": "Leite condensado",
      "category": "Lácteos",
      "sugar": 43.4,
      "carbs": 11.6,
      "fat": 8.3,
      "protein": 7.5,
      "other": 1,
      "pac": 55,
      "pod": 45.256,
      "profile": "misto",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "leite-condensado-itambe",
      "name": "Leite condensado Itambé",
      "category": "Lácteos",
      "sugar": 56,
      "carbs": 0,
      "fat": 8.3,
      "protein": 7.5,
      "other": 0,
      "pac": 56,
      "pod": 56,
      "profile": "misto",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "leite-de-arroz",
      "name": "Leite de arroz",
      "category": "Leites vegetais e coco",
      "sugar": 9.1,
      "carbs": 2.9,
      "fat": 0.8,
      "protein": 0.3,
      "other": 0.2,
      "pac": 9.1,
      "pod": 9.1,
      "profile": "sacarose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "leite-de-coco",
      "name": "Leite de coco",
      "category": "Leites vegetais e coco",
      "sugar": 2,
      "carbs": 0.2,
      "fat": 20,
      "protein": 1.2,
      "other": 1.1,
      "pac": 3.8,
      "pod": 2.6,
      "profile": "fruta",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "leite-de-coco-nordeste",
      "name": "Leite de coco Nordeste",
      "category": "Leites vegetais e coco",
      "sugar": 2,
      "carbs": 0.8,
      "fat": 9,
      "protein": 0.8,
      "other": 0,
      "pac": 3.8,
      "pod": 2.6,
      "profile": "fruta",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "leite-de-coco-caseiro",
      "name": "Leite de coco caseiro",
      "category": "Leites vegetais e coco",
      "sugar": 1.5,
      "carbs": 0,
      "fat": 9.7,
      "protein": 0.5,
      "other": 11.8,
      "pac": 2.85,
      "pod": 1.95,
      "profile": "fruta",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "leite-de-coco-em-lata",
      "name": "Leite de coco em lata",
      "category": "Leites vegetais e coco",
      "sugar": 1.3,
      "carbs": 0.09,
      "fat": 11,
      "protein": 5,
      "other": 0,
      "pac": 2.47,
      "pod": 1.69,
      "profile": "fruta",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "leite-de-soja",
      "name": "Leite de soja",
      "category": "Leites vegetais e coco",
      "sugar": 0.8,
      "carbs": 0.1,
      "fat": 2.3,
      "protein": 1.9,
      "other": 0.63,
      "pac": 0.8,
      "pod": 0.8,
      "profile": "sacarose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "leite-desnatado",
      "name": "Leite desnatado",
      "category": "Lácteos",
      "sugar": 0,
      "carbs": 4.6,
      "fat": 0.4,
      "protein": 3.1,
      "other": 0,
      "pac": 4.6,
      "pod": 0.736,
      "profile": "lactose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "leite-em-po-integral",
      "name": "Leite em pó integral",
      "category": "Lácteos",
      "sugar": 0,
      "carbs": 38,
      "fat": 26.6,
      "protein": 25,
      "other": 9.5,
      "pac": 38,
      "pod": 6.08,
      "profile": "lactose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "leite-integral-3-gordura",
      "name": "Leite integral (3% gordura)",
      "category": "Lácteos",
      "sugar": 0,
      "carbs": 4.5,
      "fat": 3,
      "protein": 3.1,
      "other": 0.07,
      "pac": 4.5,
      "pod": 0.72,
      "profile": "lactose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "leite-integral-organico-3-38-gordura",
      "name": "Leite integral orgânico (3,38% gordura)",
      "category": "Lácteos",
      "sugar": 0,
      "carbs": 5.06,
      "fat": 3.38,
      "protein": 3.38,
      "other": 0.27,
      "pac": 5.06,
      "pod": 0.8096,
      "profile": "lactose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "lindt-70-intense-dark",
      "name": "Lindt 70% intense dark",
      "category": "Cacau e chocolate",
      "sugar": 29,
      "carbs": 5,
      "fat": 41,
      "protein": 9.5,
      "other": 0.01,
      "pac": 29,
      "pod": 29,
      "profile": "sacarose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "maltodextrina",
      "name": "Maltodextrina",
      "category": "Estabilizantes e fibras",
      "sugar": 0,
      "carbs": 95,
      "fat": 0,
      "protein": 0,
      "other": 0,
      "pac": 28.5,
      "pod": 14.25,
      "profile": "maltodextrina",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "manteiga-de-cacau",
      "name": "Manteiga de cacau",
      "category": "Gorduras",
      "sugar": 0,
      "carbs": 0,
      "fat": 100,
      "protein": 0,
      "other": 0,
      "pac": 0,
      "pod": 0,
      "profile": "nenhum",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "melao-amarelo",
      "name": "Melão amarelo",
      "category": "Frutas",
      "sugar": 8,
      "carbs": 0.5,
      "fat": 0.1,
      "protein": 0.7,
      "other": 0.5,
      "pac": 15.2,
      "pod": 10.4,
      "profile": "fruta",
      "scope": "gelato",
      "source": "base"
    },
    {
      "id": "milho-doce",
      "name": "Milho doce",
      "category": "Frutas",
      "sugar": 3.22,
      "carbs": 15.8,
      "fat": 1.2,
      "protein": 3.22,
      "other": 6,
      "pac": 6.118,
      "pod": 4.186,
      "profile": "fruta",
      "scope": "gelato",
      "source": "base"
    },
    {
      "id": "morango",
      "name": "Morango",
      "category": "Frutas",
      "sugar": 4.4,
      "carbs": 0,
      "fat": 0,
      "protein": 0.6,
      "other": 2.4,
      "pac": 8.36,
      "pod": 5.72,
      "profile": "fruta",
      "scope": "gelato",
      "source": "base"
    },
    {
      "id": "nata-regina",
      "name": "Nata Regina",
      "category": "Lácteos",
      "sugar": 0,
      "carbs": 2.7,
      "fat": 45,
      "protein": 0.8,
      "other": 0.2,
      "pac": 2.7,
      "pod": 0.432,
      "profile": "lactose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "neutro-liga-neutra",
      "name": "Neutro / liga neutra",
      "category": "Estabilizantes e fibras",
      "sugar": 0,
      "carbs": 0,
      "fat": 0,
      "protein": 0,
      "other": 100,
      "pac": 0,
      "pod": 0,
      "profile": "nenhum",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "nozes",
      "name": "Nozes",
      "category": "Oleaginosas e pastas",
      "sugar": 3,
      "carbs": 14,
      "fat": 65,
      "protein": 15,
      "other": 0,
      "pac": 3,
      "pod": 3,
      "profile": "sacarose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "pasta-de-laranja",
      "name": "Pasta de laranja",
      "category": "Frutas",
      "sugar": 47.5,
      "carbs": 10,
      "fat": 0.08,
      "protein": 0.75,
      "other": 1.5,
      "pac": 90.25,
      "pod": 61.75,
      "profile": "fruta",
      "scope": "gelato",
      "source": "base"
    },
    {
      "id": "pasta-de-macadamia",
      "name": "Pasta de macadâmia",
      "category": "Oleaginosas e pastas",
      "sugar": 4.1,
      "carbs": 1,
      "fat": 76,
      "protein": 8,
      "other": 7.9,
      "pac": 4.1,
      "pod": 4.1,
      "profile": "sacarose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "pasta-de-pistache-acucarada",
      "name": "Pasta de pistache (açucarada)",
      "category": "Oleaginosas e pastas",
      "sugar": 45.9,
      "carbs": 3.2,
      "fat": 40.8,
      "protein": 8.2,
      "other": 0.03,
      "pac": 45.9,
      "pod": 45.9,
      "profile": "sacarose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "pasta-de-pistache-natural",
      "name": "Pasta de pistache (natural)",
      "category": "Oleaginosas e pastas",
      "sugar": 0,
      "carbs": 6.67,
      "fat": 33.33,
      "protein": 0,
      "other": 0,
      "pac": 0,
      "pod": 0,
      "profile": "nenhum",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "perfect-ice-cream-mistura-para-sorvete",
      "name": "Perfect Ice Cream (mistura para sorvete)",
      "category": "Estabilizantes e fibras",
      "sugar": 9,
      "carbs": 0,
      "fat": 1,
      "protein": 0,
      "other": 74,
      "pac": 9,
      "pod": 9,
      "profile": "misto",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "polidextrose",
      "name": "Polidextrose",
      "category": "Estabilizantes e fibras",
      "sugar": 0,
      "carbs": 10,
      "fat": 0,
      "protein": 0,
      "other": 90,
      "pac": 58,
      "pod": 10,
      "profile": "nenhum",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "proteina-vegana-protein-works",
      "name": "Proteína vegana Protein Works",
      "category": "Proteínas e outros",
      "sugar": 0.1,
      "carbs": 6.5,
      "fat": 1.3,
      "protein": 85,
      "other": 4,
      "pac": 0.1,
      "pod": 0.1,
      "profile": "sacarose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "queijo-mascarpone",
      "name": "Queijo mascarpone",
      "category": "Lácteos",
      "sugar": 0,
      "carbs": 0,
      "fat": 42.7,
      "protein": 4.8,
      "other": 4.4,
      "pac": 0,
      "pod": 0,
      "profile": "lactose",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "sal",
      "name": "Sal",
      "category": "Outros",
      "sugar": 0,
      "carbs": 0,
      "fat": 0,
      "protein": 0,
      "other": 100,
      "pac": 0,
      "pod": 0,
      "profile": "nenhum",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "uva-polpa-perfil-gelato",
      "name": "Uva (polpa) — perfil gelato",
      "category": "Frutas",
      "sugar": 16,
      "carbs": 0,
      "fat": 0,
      "protein": 0.6,
      "other": 80,
      "pac": 30.4,
      "pod": 20.8,
      "profile": "fruta",
      "scope": "gelato",
      "source": "base"
    },
    {
      "id": "agua",
      "name": "Água",
      "category": "Líquidos",
      "sugar": 0,
      "carbs": 0,
      "fat": 0,
      "protein": 0,
      "other": 0,
      "pac": 0,
      "pod": 0,
      "profile": "nenhum",
      "scope": "both",
      "source": "base"
    },
    {
      "id": "sorbet-abacaxi",
      "name": "Abacaxi",
      "category": "Frutas para sorbet",
      "sugar": 11,
      "carbs": 0,
      "fat": 0,
      "protein": 0,
      "other": 1,
      "pac": 20.9,
      "pod": 14.3,
      "profile": "fruta",
      "scope": "sorbet",
      "source": "base"
    },
    {
      "id": "sorbet-acerola",
      "name": "Acerola",
      "category": "Frutas para sorbet",
      "sugar": 3.8,
      "carbs": 0,
      "fat": 0,
      "protein": 0,
      "other": 1.4,
      "pac": 7.22,
      "pod": 4.94,
      "profile": "fruta",
      "scope": "sorbet",
      "source": "base"
    },
    {
      "id": "sorbet-limao",
      "name": "Limão",
      "category": "Frutas para sorbet",
      "sugar": 1.7647,
      "carbs": 0,
      "fat": 0,
      "protein": 0,
      "other": 10,
      "pac": 3.3529,
      "pod": 2.2941,
      "profile": "fruta",
      "scope": "sorbet",
      "source": "base"
    },
    {
      "id": "sorbet-manga",
      "name": "Manga",
      "category": "Frutas para sorbet",
      "sugar": 14,
      "carbs": 0,
      "fat": 0,
      "protein": 0,
      "other": 3,
      "pac": 26.6,
      "pod": 18.2,
      "profile": "fruta",
      "scope": "sorbet",
      "source": "base"
    },
    {
      "id": "sorbet-morango",
      "name": "Morango",
      "category": "Frutas para sorbet",
      "sugar": 5,
      "carbs": 0,
      "fat": 0,
      "protein": 0,
      "other": 4,
      "pac": 9.5,
      "pod": 6.5,
      "profile": "fruta",
      "scope": "sorbet",
      "source": "base"
    },
    {
      "id": "sorbet-uva",
      "name": "Uva",
      "category": "Frutas para sorbet",
      "sugar": 18,
      "carbs": 0,
      "fat": 0,
      "protein": 0,
      "other": 6,
      "pac": 34.2,
      "pod": 23.4,
      "profile": "fruta",
      "scope": "sorbet",
      "source": "base"
    },
    {
      "id": "acucar-invertido",
      "name": "Açúcar invertido (calda 75%)",
      "category": "Açúcares",
      "sugar": 75,
      "carbs": 0,
      "fat": 0,
      "protein": 0,
      "other": 0,
      "water": 25,
      "pac": 142.5,
      "pod": 97.5,
      "profile": "invertido",
      "scope": "both",
      "source": "referencia-tecnica"
    }
  ],
  "modelos": [
    {
      "id": "modelo-morango2026",
      "name": "Morango",
      "type": "gelato",
      "notes": "",
      "rows": [
        {
          "ingredientId": "leite-integral-3-gordura",
          "grams": 170
        },
        {
          "ingredientId": "creme-de-leite-15-italac",
          "grams": 400
        },
        {
          "ingredientId": "polidextrose",
          "grams": 30
        },
        {
          "ingredientId": "leite-condensado-itambe",
          "grams": 400
        },
        {
          "ingredientId": "morango",
          "grams": 500
        },
        {
          "ingredientId": "dextrose",
          "grams": 50
        },
        {
          "ingredientId": "maltodextrina",
          "grams": 20
        },
        {
          "ingredientId": "leite-em-po-integral",
          "grams": 30
        }
      ],
      "source": "modelo"
    },
    {
      "id": "modelo-gelatococo2026",
      "name": "Gelato de coco",
      "type": "gelato",
      "notes": "",
      "rows": [
        {
          "ingredientId": "leite-integral-3-gordura",
          "grams": 600
        },
        {
          "ingredientId": "coco-in-natura",
          "grams": 200
        },
        {
          "ingredientId": "creme-de-leite-20-cemil",
          "grams": 200
        },
        {
          "ingredientId": "acucar-sacarose",
          "grams": 150
        },
        {
          "ingredientId": "leite-em-po-integral",
          "grams": 20
        },
        {
          "ingredientId": "dextrose",
          "grams": 50
        },
        {
          "ingredientId": "maltodextrina",
          "grams": 20
        }
      ],
      "source": "modelo"
    },
    {
      "id": "modelo-gelato-pacoca",
      "name": "Gelato de paçoca",
      "type": "gelato",
      "notes": "",
      "rows": [
        {
          "ingredientId": "leite-integral-3-gordura",
          "grams": 675
        },
        {
          "ingredientId": "amendoim",
          "grams": 120
        },
        {
          "ingredientId": "polidextrose",
          "grams": 10
        },
        {
          "ingredientId": "leite-em-po-integral",
          "grams": 45
        },
        {
          "ingredientId": "acucar-sacarose",
          "grams": 109
        },
        {
          "ingredientId": "dextrose",
          "grams": 60
        },
        {
          "ingredientId": "neutro-liga-neutra",
          "grams": 3
        },
        {
          "ingredientId": "sal",
          "grams": 3
        }
      ],
      "source": "modelo"
    },
    {
      "id": "modelo-gelatopistache",
      "name": "Gelato de pistache",
      "type": "gelato",
      "notes": "Ajuste de equilíbrio: 15 g da sacarose foram substituídos por dextrose para elevar o PAC sem tirar os açúcares da faixa.",
      "rows": [
        {
          "ingredientId": "leite-integral-3-gordura",
          "grams": 480
        },
        {
          "ingredientId": "creme-de-leite-20-cemil",
          "grams": 80
        },
        {
          "ingredientId": "pasta-de-pistache-natural",
          "grams": 60
        },
        {
          "ingredientId": "leite-em-po-integral",
          "grams": 45
        },
        {
          "ingredientId": "acucar-sacarose",
          "grams": 115
        },
        {
          "ingredientId": "dextrose",
          "grams": 15
        },
        {
          "ingredientId": "goma-de-alfarroba",
          "grams": 3
        },
        {
          "ingredientId": "sal",
          "grams": 2
        }
      ],
      "source": "modelo"
    },
    {
      "id": "modelo-gelatoamora",
      "name": "Gelato de amora",
      "type": "gelato",
      "notes": "",
      "rows": [
        {
          "ingredientId": "leite-integral-3-gordura",
          "grams": 400
        },
        {
          "ingredientId": "creme-de-leite-20-cemil",
          "grams": 320
        },
        {
          "ingredientId": "amora",
          "grams": 300
        },
        {
          "ingredientId": "leite-em-po-integral",
          "grams": 30
        },
        {
          "ingredientId": "acucar-sacarose",
          "grams": 150
        },
        {
          "ingredientId": "goma-de-alfarroba",
          "grams": 4
        },
        {
          "ingredientId": "dextrose",
          "grams": 46
        }
      ],
      "source": "modelo"
    },
    {
      "id": "modelo-gelatodoceleite",
      "name": "Gelato de doce de leite",
      "type": "gelato",
      "notes": "",
      "rows": [
        {
          "ingredientId": "leite-integral-3-gordura",
          "grams": 300
        },
        {
          "ingredientId": "doce-de-leite-aviacao",
          "grams": 400
        },
        {
          "ingredientId": "creme-de-leite-20-cemil",
          "grams": 200
        },
        {
          "ingredientId": "sal",
          "grams": 4
        }
      ],
      "source": "modelo"
    },
    {
      "id": "modelo-gelatochocolate",
      "name": "Gelato de chocolate",
      "type": "gelato",
      "notes": "",
      "rows": [
        {
          "ingredientId": "leite-integral-3-gordura",
          "grams": 790
        },
        {
          "ingredientId": "creme-de-leite-20-cemil",
          "grams": 300
        },
        {
          "ingredientId": "cacau-em-po-100-melken-a",
          "grams": 60
        },
        {
          "ingredientId": "cacau-em-po-preto-100-dabella",
          "grams": 10
        },
        {
          "ingredientId": "leite-em-po-integral",
          "grams": 60
        },
        {
          "ingredientId": "acucar-sacarose",
          "grams": 216
        },
        {
          "ingredientId": "acucar-mascavo",
          "grams": 40
        },
        {
          "ingredientId": "goma-de-alfarroba",
          "grams": 4
        },
        {
          "ingredientId": "pasta-de-laranja",
          "grams": 20
        }
      ],
      "source": "modelo"
    },
    {
      "id": "modelo-gelatochocolatelulo",
      "name": "Gelato chocolate com café",
      "type": "gelato",
      "notes": "",
      "rows": [
        {
          "ingredientId": "leite-integral-3-gordura",
          "grams": 600
        },
        {
          "ingredientId": "leite-em-po-integral",
          "grams": 20
        },
        {
          "ingredientId": "acucar-sacarose",
          "grams": 147
        },
        {
          "ingredientId": "cacau-em-po-100-barry-callebaut",
          "grams": 55
        },
        {
          "ingredientId": "manteiga-de-cacau",
          "grams": 54
        },
        {
          "ingredientId": "sal",
          "grams": 2
        },
        {
          "ingredientId": "neutro-liga-neutra",
          "grams": 2
        },
        {
          "ingredientId": "dextrose",
          "grams": 30
        },
        {
          "ingredientId": "cafe",
          "grams": 90
        }
      ],
      "source": "modelo"
    },
    {
      "id": "modelo-gelatocafe",
      "name": "Gelato de café",
      "type": "gelato",
      "notes": "",
      "rows": [
        {
          "ingredientId": "leite-condensado",
          "grams": 580
        },
        {
          "ingredientId": "creme-de-leite-20-cemil",
          "grams": 270
        },
        {
          "ingredientId": "dextrose",
          "grams": 36
        },
        {
          "ingredientId": "cafe",
          "grams": 580
        },
        {
          "ingredientId": "goma-de-alfarroba",
          "grams": 4
        },
        {
          "ingredientId": "leite-em-po-integral",
          "grams": 30
        }
      ],
      "source": "modelo"
    },
    {
      "id": "modelo-gelatotiramissu",
      "name": "Gelato tiramissú",
      "type": "gelato",
      "notes": "",
      "rows": [
        {
          "ingredientId": "leite-integral-3-gordura",
          "grams": 570
        },
        {
          "ingredientId": "queijo-mascarpone",
          "grams": 160
        },
        {
          "ingredientId": "dextrose",
          "grams": 45
        },
        {
          "ingredientId": "gema-de-ovo",
          "grams": 65
        },
        {
          "ingredientId": "acucar-sacarose",
          "grams": 120
        },
        {
          "ingredientId": "neutro-liga-neutra",
          "grams": 4
        }
      ],
      "source": "modelo"
    },
    {
      "id": "modelo-fiordilatte",
      "name": "Fior di Latte",
      "type": "gelato",
      "notes": "",
      "rows": [
        {
          "ingredientId": "leite-integral-3-gordura",
          "grams": 742.46
        },
        {
          "ingredientId": "creme-de-leite-fresco-35",
          "grams": 159.1
        },
        {
          "ingredientId": "acucar-sacarose",
          "grams": 212.13
        },
        {
          "ingredientId": "leite-em-po-integral",
          "grams": 106.07
        },
        {
          "ingredientId": "goma-de-alfarroba",
          "grams": 4.24
        }
      ],
      "source": "modelo"
    },
    {
      "id": "modelo-sorbet-ajustado-sorbet-de-morango-equilibrado",
      "name": "Sorbet de morango",
      "type": "sorbet",
      "notes": "Ajuste de equilíbrio: 24 g da dextrose foram substituídos por sacarose para elevar o POD e manter o PAC na faixa.",
      "rows": [
        {
          "ingredientId": "sorbet-morango",
          "grams": 600
        },
        {
          "ingredientId": "acucar-sacarose",
          "grams": 114
        },
        {
          "ingredientId": "dextrose",
          "grams": 66
        },
        {
          "ingredientId": "inulina",
          "grams": 50
        },
        {
          "ingredientId": "maltodextrina",
          "grams": 40
        },
        {
          "ingredientId": "neutro-liga-neutra",
          "grams": 5
        },
        {
          "ingredientId": "agua",
          "grams": 125
        }
      ],
      "source": "modelo"
    },
    {
      "id": "modelo-sorbet-ajustado-sorbet-de-acerola-equilibrado",
      "name": "Sorbet de acerola com abacaxi",
      "type": "sorbet",
      "notes": "Ajuste de equilíbrio: 25 g da dextrose foram substituídos por sacarose para elevar o POD e manter o PAC na faixa.",
      "rows": [
        {
          "ingredientId": "sorbet-acerola",
          "grams": 500
        },
        {
          "ingredientId": "sorbet-abacaxi",
          "grams": 100
        },
        {
          "ingredientId": "acucar-sacarose",
          "grams": 115
        },
        {
          "ingredientId": "dextrose",
          "grams": 65
        },
        {
          "ingredientId": "inulina",
          "grams": 50
        },
        {
          "ingredientId": "maltodextrina",
          "grams": 40
        },
        {
          "ingredientId": "neutro-liga-neutra",
          "grams": 5
        },
        {
          "ingredientId": "agua",
          "grams": 125
        }
      ],
      "source": "modelo"
    },
    {
      "id": "modelo-sorbet-ajustado-sorbet-de-manga-equilibrado",
      "name": "Sorbet de manga",
      "type": "sorbet",
      "notes": "Ajuste de equilíbrio: 10 g da dextrose foram substituídos por sacarose para ajustar o PAC e o POD.",
      "rows": [
        {
          "ingredientId": "sorbet-manga",
          "grams": 400
        },
        {
          "ingredientId": "acucar-sacarose",
          "grams": 87
        },
        {
          "ingredientId": "dextrose",
          "grams": 67
        },
        {
          "ingredientId": "inulina",
          "grams": 50
        },
        {
          "ingredientId": "maltodextrina",
          "grams": 30
        },
        {
          "ingredientId": "agua",
          "grams": 316
        }
      ],
      "source": "modelo"
    },
    {
      "id": "modelo-sorbet-ajustado-sorbet-de-limao-equilibrado",
      "name": "Sorbet de limão",
      "type": "sorbet",
      "notes": "Ajuste de equilíbrio: 29 g da dextrose foram substituídos por sacarose para ajustar o PAC e o POD.",
      "rows": [
        {
          "ingredientId": "sorbet-limao",
          "grams": 170
        },
        {
          "ingredientId": "acucar-sacarose",
          "grams": 139
        },
        {
          "ingredientId": "dextrose",
          "grams": 81
        },
        {
          "ingredientId": "inulina",
          "grams": 50
        },
        {
          "ingredientId": "maltodextrina",
          "grams": 50
        },
        {
          "ingredientId": "neutro-liga-neutra",
          "grams": 5
        },
        {
          "ingredientId": "agua",
          "grams": 505
        }
      ],
      "source": "modelo"
    },
    {
      "id": "modelo-sorbet-ajustado-sorbet-de-uva-equilibrado",
      "name": "Sorbet de uva",
      "type": "sorbet",
      "notes": "Ajuste de equilíbrio: redução de 30 g de sacarose e 23 g de dextrose, com acréscimo de 5 g de inulina e 53 g de água para baixar açúcares, PAC e POD preservando os sólidos.",
      "rows": [
        {
          "ingredientId": "sorbet-uva",
          "grams": 500
        },
        {
          "ingredientId": "acucar-sacarose",
          "grams": 100
        },
        {
          "ingredientId": "dextrose",
          "grams": 17
        },
        {
          "ingredientId": "inulina",
          "grams": 15
        },
        {
          "ingredientId": "maltodextrina",
          "grams": 30
        },
        {
          "ingredientId": "neutro-liga-neutra",
          "grams": 5
        },
        {
          "ingredientId": "agua",
          "grams": 333
        }
      ],
      "source": "modelo"
    }
  ]
};
  root.GELATO_DATA = data;
  if (typeof module !== 'undefined' && module.exports) module.exports = data;
})(typeof globalThis !== 'undefined' ? globalThis : this);
