export const NAV_ITEMS = [
  { label: "Conceito", href: "#manifesto" },
  { label: "Residências", href: "#residencias" },
  { label: "Investimento", href: "#investimento" },
  { label: "Áreas Comuns", href: "#amenidades" },
  { label: "Localização", href: "#localizacao" },
] as const;

export const DISTANCES = [
  { label: "Parque Ibirapuera", value: "1,8 km" },
  { label: "Metrô Moema", value: "900 m" },
  { label: "Shopping Ibirapuera", value: "750 m" },
  { label: "Aeroporto Congonhas", value: "2,1 km" },
] as const;

export const AMENITIES = [
  {
    title: "Rooftop",
    description: "Churrasqueira, espaço social e vista para a cidade.",
    image: "/images/amenities/rooftop.webp",
  },
  {
    title: "Academia",
    description: "Equipamentos de alta performance no rooftop.",
    image: "/images/amenities/academia.webp",
  },
  {
    title: "Bem-estar",
    description: "Banheiras de gelo, sauna e lounge de relaxamento.",
    image: "/images/amenities/wellness.webp",
  },
  {
    title: "Coworking",
    description: "Espaço de trabalho e interação com conforto.",
    image: "/images/amenities/coworking.webp",
  },
  {
    title: "Lavanderia",
    description: "Lavanderia compartilhada de uso prático.",
    image: "/images/amenities/lavanderia.webp",
  },
  {
    title: "Bicicletário",
    description: "Armazenamento seguro para bicicletas.",
    image: "/images/amenities/bicicletario.webp",
  },
] as const;

/**
 * Selo de escassez do Hero. Kill switch: setar `null` remove o selo da LP.
 * Revalidar com o comercial a cada virada de mês — o claim precisa ser
 * verdadeiro enquanto estiver no ar.
 */
export const SCARCITY_LABEL: string | null = "Últimas unidades";

export const LEGAL_TEXT =`Memorial de incorporação averbado na matrícula nº 147.561 do 14º Oficial de Registro de Imóveis de São Paulo. Alvará nº 54088-25-SP-ALV. Imagens ilustrativas. Condições conforme memorial e instrumentos contratuais.`;

export const ADDRESS = "Alameda dos Anapurus, 1216 — Moema — São Paulo — SP";
