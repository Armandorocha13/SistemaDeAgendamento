export const APP_NAME = "Hora Certa";
export const PASSWORD_MIN_LENGTH = 8;
export const ANY_TEAM_MEMBER = "any";

export const APP_SLOGAN = "Sua agenda organizada, seu cliente no horário";

export const BUSINESS_FIELD_QUESTION = "Qual é o seu ramo ou especialidade?";
export const BUSINESS_FIELD_PLACEHOLDER =
  "Ex: Unhas, Barbearia, Cílios, Sobrancelha, Estética, Massagem, etc.";
export const BUSINESS_FIELD_HINT =
  "Escreva do jeito que seus clientes procuram. É assim que você aparece na busca.";

export const WEEKDAYS = [
  { value: 0, short: "Dom", label: "Domingo" },
  { value: 1, short: "Seg", label: "Segunda-feira" },
  { value: 2, short: "Ter", label: "Terça-feira" },
  { value: 3, short: "Qua", label: "Quarta-feira" },
  { value: 4, short: "Qui", label: "Quinta-feira" },
  { value: 5, short: "Sex", label: "Sexta-feira" },
  { value: 6, short: "Sáb", label: "Sábado" },
] as const;

export const PRESET_AVATARS = [
  {
    label: "Manicure & Nail Studio",
    url: "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400&h=400&fit=crop",
  },
  {
    label: "Barbearia Moderna",
    url: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=400&h=400&fit=crop",
  },
  {
    label: "Lash & Sobrancelha",
    url: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&h=400&fit=crop",
  },
  {
    label: "Estética & Bem-estar",
    url: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&h=400&fit=crop",
  },
  {
    label: "Salão & Cabeleireiro",
    url: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&h=400&fit=crop",
  },
  {
    label: "Epilação & Cuidados",
    url: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=400&h=400&fit=crop",
  },
] as const;

export const BOOKING_STATUS_LABELS: Record<string, string> = {
  pendente: "Pendente",
  confirmado: "Confirmado",
  concluido: "Concluído",
  cancelado: "Cancelado",
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  pix: "Pix",
  dinheiro: "Dinheiro",
  cartao: "Cartão",
};

export const SUBSCRIPTION_STATUS_LABELS: Record<string, string> = {
  teste: "Teste 7 dias",
  ativo: "Ativo",
  vencido: "Vencido",
};


// Cookie de sessão que marca que a abertura animada já foi vista.
export const BRAND_INTRO_COOKIE = "hora-certa-abertura";
export const BRAND_INTRO_DONE_EVENT = "hora-certa:abertura-concluida";
