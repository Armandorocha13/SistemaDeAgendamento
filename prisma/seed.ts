import "dotenv/config";
import { randomUUID } from "crypto";
import { hashPassword } from "better-auth/crypto";
import { prisma, withRlsContext } from "../lib/prisma";
import {
  addDaysToDateStr,
  buildSaoPauloDateTime,
  getTodaySaoPauloDateStr,
} from "../lib/schedule-utils";

async function ensureUserAccount(params: {
  email: string;
  name: string;
  password: string;
}) {
  const existing = await prisma.user.findUnique({
    where: { email: params.email },
  });
  if (existing) {
    return existing;
  }

  const userId = randomUUID();
  const hashedPassword = await hashPassword(params.password);

  const user = await prisma.user.create({
    data: {
      id: userId,
      name: params.name,
      email: params.email,
      emailVerified: true,
      accounts: {
        create: {
          id: randomUUID(),
          accountId: userId,
          providerId: "credential",
          password: hashedPassword,
        },
      },
    },
  });

  return user;
}

async function main() {
  const todayStr = getTodaySaoPauloDateStr();
  const tomorrowStr = addDaysToDateStr(todayStr, 1);

  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminPassword || adminPassword.length < 10) {
    throw new Error(
      "Defina SEED_ADMIN_PASSWORD no .env com pelo menos 10 caracteres antes de rodar o seed.",
    );
  }
  const adminPasswordHash = await hashPassword(adminPassword);
  const existingAdmin = await prisma.user.findUnique({
    where: { email: "admin@horacerta.app" },
  });
  if (!existingAdmin) {
    const adminId = randomUUID();
    await prisma.user.create({
      data: {
        id: adminId,
        name: "Camila Ferreira (Admin)",
        email: "admin@horacerta.app",
        emailVerified: true,
        accounts: {
          create: {
            id: randomUUID(),
            accountId: adminId,
            providerId: "credential",
            password: adminPasswordHash,
          },
        },
      },
    });
  }

  const adminUser = await prisma.user.findUniqueOrThrow({
    where: { email: "admin@horacerta.app" },
  });

  await withRlsContext({ userId: adminUser.id, role: "admin" }, async (tx) => {
    await tx.platformSettings.upsert({
      where: { id: "default" },
      update: {},
      create: {
        id: "default",
        adminName: "Camila Ferreira — Hora Certa",
        adminWhatsapp: "11999990000",
        adminPixKey: "pix@horacerta.app",
        monthlyPriceInCents: 4990,
      },
    });

    await tx.profile.upsert({
      where: { userId: adminUser.id },
      update: {
        role: "admin",
        statusAssinatura: "ativo",
      },
      create: {
        userId: adminUser.id,
        role: "admin",
        statusAssinatura: "ativo",
        expiraEm: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        fullName: "Camila Ferreira",
        studioName: "Administração Hora Certa",
        category: "Estética",
        bio: "Conta master da plataforma Hora Certa.",
        whatsapp: "11999990000",
        email: "admin@horacerta.app",
        address: "Av. Paulista, 1000",
        neighborhood: "Bela Vista",
        city: "São Paulo",
        vitrineAtiva: false,
      },
    });
  });

  if (process.env.SEED_DEMO !== "true") {
    console.log("Seed concluído (sem contas de demonstração).");
    return;
  }

  const professionalsSeed = [
    {
      email: "manicure@horacerta.app",
      fullName: "Ana Paula Ribeiro",
      studioName: "Studio Bella Unhas",
      category: "Manicure",
      bio: "Unhas em gel, esmaltação em gel, spa dos pés e blindagem com atenção total à biossegurança.",
      avatarUrl:
        "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400&h=400&fit=crop",
      whatsapp: "11981112233",
      address: "Rua Teodoro Sampaio, 1420 - Sala 4",
      neighborhood: "Pinheiros",
      city: "São Paulo",
      pixKey: "bellaunhas@pix.com",
      statusAssinatura: "ativo" as const,
      daysOffset: 45,
      autoBlockEnabled: true,
      workingDays: [1, 2, 3, 4, 5, 6],
      openTime: "09:00",
      closeTime: "19:00",
      lunchStart: "12:00",
      lunchEnd: "13:00",
      services: [
        {
          name: "Manicure Tradicional",
          description: "Cutilagem detalhada, hidratação e esmaltação clássica.",
          priceInCents: 4500,
          durationMinutes: 45,
          cleanupMinutes: 15,
        },
        {
          name: "Pedicure Spa",
          description: "Esfoliação, cutilagem, hidratação profunda e esmaltação.",
          priceInCents: 5500,
          durationMinutes: 45,
          cleanupMinutes: 15,
        },
        {
          name: "Esmaltação em Gel",
          description: "Durabilidade de até 20 dias com brilho intenso.",
          priceInCents: 8500,
          durationMinutes: 60,
          cleanupMinutes: 15,
        },
        {
          name: "Alongamento Fibra de Vidro",
          description: "Acabamento natural e resistente com manutenção inclusa.",
          priceInCents: 16500,
          durationMinutes: 120,
          cleanupMinutes: 15,
        },
      ],
    },
    {
      email: "barbeiro@horacerta.app",
      fullName: "Rafael Mendonça",
      studioName: "Barbearia Dom Pedro",
      category: "Barbeiro",
      bio: "Cortes clássicos e degradê na régua, barboterapia com toalha quente e ambiente descontraído.",
      avatarUrl:
        "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=400&h=400&fit=crop",
      whatsapp: "11982223344",
      address: "Al. dos Maracatins, 810",
      neighborhood: "Moema",
      city: "São Paulo",
      pixKey: "11982223344",
      statusAssinatura: "ativo" as const,
      daysOffset: 30,
      autoBlockEnabled: false,
      workingDays: [2, 3, 4, 5, 6],
      openTime: "09:00",
      closeTime: "20:00",
      lunchStart: "13:00",
      lunchEnd: "14:00",
      services: [
        {
          name: "Corte Masculino",
          description: "Corte na tesoura e máquina com finalização.",
          priceInCents: 6000,
          durationMinutes: 30,
          cleanupMinutes: 0,
        },
        {
          name: "Barba Toalha Quente",
          description: "Modelagem completa com óleo essencial e navalha.",
          priceInCents: 4500,
          durationMinutes: 30,
          cleanupMinutes: 0,
        },
        {
          name: "Combo Corte + Barba",
          description: "Pacote completo com lavagem e acabamento premium.",
          priceInCents: 9500,
          durationMinutes: 60,
          cleanupMinutes: 0,
        },
      ],
    },
    {
      email: "lash@horacerta.app",
      fullName: "Juliana Costa",
      studioName: "Ateliê Cílios de Seda",
      category: "Lash Designer",
      bio: "Extensão de cílios fio a fio, volume brasileiro e lash lifting com mapeamento personalizado.",
      avatarUrl:
        "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&h=400&fit=crop",
      whatsapp: "11983334455",
      address: "Rua Domingos de Morais, 2180",
      neighborhood: "Vila Mariana",
      city: "São Paulo",
      pixKey: "julianalash@pix.com",
      statusAssinatura: "teste" as const,
      daysOffset: 5,
      autoBlockEnabled: true,
      workingDays: [1, 2, 3, 4, 5, 6],
      openTime: "09:00",
      closeTime: "18:30",
      lunchStart: "12:30",
      lunchEnd: "13:30",
      services: [
        {
          name: "Volume Brasileiro",
          description: "Fios em Y com leveza e ótima retenção.",
          priceInCents: 16000,
          durationMinutes: 90,
          cleanupMinutes: 15,
        },
        {
          name: "Fio a Fio Clássico",
          description: "Efeito rímel natural respeitando a saúde dos fios.",
          priceInCents: 14000,
          durationMinutes: 90,
          cleanupMinutes: 15,
        },
        {
          name: "Lash Lifting",
          description: "Curvatura e tintura dos cílios naturais.",
          priceInCents: 11000,
          durationMinutes: 60,
          cleanupMinutes: 10,
        },
      ],
    },
    {
      email: "sobrancelha@horacerta.app",
      fullName: "Beatriz Almeida",
      studioName: "Design & Fio Sobrancelhas",
      category: "Sobrancelha",
      bio: "Design estratégico com visagismo, henna natural e brow lamination.",
      avatarUrl:
        "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=400&h=400&fit=crop",
      whatsapp: "31994445566",
      address: "Rua Fernandes Tourinho, 450",
      neighborhood: "Savassi",
      city: "Belo Horizonte",
      pixKey: "beatriz@designfio.com.br",
      statusAssinatura: "ativo" as const,
      daysOffset: 25,
      autoBlockEnabled: true,
      workingDays: [1, 2, 3, 4, 5, 6],
      openTime: "09:00",
      closeTime: "18:00",
      lunchStart: "12:00",
      lunchEnd: "13:00",
      services: [
        {
          name: "Design de Sobrancelhas",
          description: "Mapeamento facial e alinhamento na pinça/cera.",
          priceInCents: 5000,
          durationMinutes: 30,
          cleanupMinutes: 10,
        },
        {
          name: "Design + Henna",
          description: "Correção de falhas com efeito sombreado natural.",
          priceInCents: 7000,
          durationMinutes: 45,
          cleanupMinutes: 10,
        },
        {
          name: "Brow Lamination",
          description: "Alinhamento dos fios para volume e definição.",
          priceInCents: 12000,
          durationMinutes: 60,
          cleanupMinutes: 10,
        },
      ],
    },
    {
      email: "epilacao@horacerta.app",
      fullName: "Mariana Souza",
      studioName: "Espaço Pele Lisa",
      category: "Epilação",
      bio: "Epilação com cera morna hipoalergênica e cuidados calmantes pós-procedimento.",
      avatarUrl:
        "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=400&h=400&fit=crop",
      whatsapp: "21995556677",
      address: "Av. Nossa Sra. de Copacabana, 912",
      neighborhood: "Copacabana",
      city: "Rio de Janeiro",
      pixKey: "21995556677",
      statusAssinatura: "teste" as const,
      daysOffset: 6,
      autoBlockEnabled: true,
      workingDays: [1, 2, 3, 4, 5, 6],
      openTime: "08:30",
      closeTime: "18:00",
      lunchStart: "12:30",
      lunchEnd: "13:30",
      services: [
        {
          name: "Axilas",
          description: "Cera elástica suave com loção calmante.",
          priceInCents: 3500,
          durationMinutes: 20,
          cleanupMinutes: 10,
        },
        {
          name: "Meia Perna",
          description: "Epilação confortável com óleo pós-cera.",
          priceInCents: 5000,
          durationMinutes: 30,
          cleanupMinutes: 10,
        },
        {
          name: "Virilha Completa",
          description: "Técnica delicada com descarte individual.",
          priceInCents: 7500,
          durationMinutes: 40,
          cleanupMinutes: 10,
        },
      ],
    },
    {
      email: "cabeleireiro@horacerta.app",
      fullName: "Lucas Andrade",
      studioName: "Maison Hair Studio",
      category: "Cabeleireiro",
      bio: "Cortes femininos, escova modelada, hidratação e mechas iluminadas.",
      avatarUrl:
        "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&h=400&fit=crop",
      whatsapp: "41996667788",
      address: "Rua Bispo Dom José, 2340",
      neighborhood: "Batel",
      city: "Curitiba",
      pixKey: "maisonhair@pix.com",
      statusAssinatura: "ativo" as const,
      daysOffset: 20,
      autoBlockEnabled: false,
      workingDays: [2, 3, 4, 5, 6],
      openTime: "09:30",
      closeTime: "19:30",
      lunchStart: "13:00",
      lunchEnd: "14:00",
      services: [
        {
          name: "Corte Feminino + Escova",
          description: "Consultoria de corte com lavagem e finalização.",
          priceInCents: 13000,
          durationMinutes: 60,
          cleanupMinutes: 10,
        },
        {
          name: "Hidratação Profunda",
          description: "Reposição hídrica e brilho imediato.",
          priceInCents: 9000,
          durationMinutes: 45,
          cleanupMinutes: 10,
        },
      ],
    },
    {
      email: "estetica@horacerta.app",
      fullName: "Dra. Fernanda Lima",
      studioName: "Clínica Harmonia Facial",
      category: "Estética",
      bio: "Limpeza de pele profunda, drenagem facial e protocolos revitalizantes.",
      avatarUrl:
        "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&h=400&fit=crop",
      whatsapp: "11987778899",
      address: "Rua Oscar Freire, 1520",
      neighborhood: "Jardins",
      city: "São Paulo",
      pixKey: "harmonia@clinica.com.br",
      statusAssinatura: "ativo" as const,
      daysOffset: 40,
      autoBlockEnabled: true,
      workingDays: [1, 2, 3, 4, 5],
      openTime: "09:00",
      closeTime: "18:00",
      lunchStart: "12:00",
      lunchEnd: "13:00",
      services: [
        {
          name: "Limpeza de Pele Profunda",
          description: "Extração, alta frequência e máscara calmante.",
          priceInCents: 18000,
          durationMinutes: 75,
          cleanupMinutes: 15,
        },
        {
          name: "Drenagem Linfática Facial",
          description: "Redução de inchaço e revitalização da pele.",
          priceInCents: 12000,
          durationMinutes: 45,
          cleanupMinutes: 15,
        },
      ],
    },
    {
      email: "vencido@horacerta.app",
      fullName: "Carla Nogueira",
      studioName: "Espaço Lua Nova",
      category: "Estética",
      bio: "Tratamentos corporais e faciais personalizados.",
      avatarUrl:
        "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=400&fit=crop",
      whatsapp: "11970001122",
      address: "Rua Voluntários da Pátria, 1900",
      neighborhood: "Santana",
      city: "São Paulo",
      pixKey: "11970001122",
      statusAssinatura: "vencido" as const,
      daysOffset: -3,
      autoBlockEnabled: true,
      workingDays: [1, 2, 3, 4, 5],
      openTime: "09:00",
      closeTime: "18:00",
      lunchStart: "12:00",
      lunchEnd: "13:00",
      services: [
        {
          name: "Massagem Relaxante",
          description: "Alívio de tensões musculares com óleos mornos.",
          priceInCents: 14000,
          durationMinutes: 60,
          cleanupMinutes: 15,
        },
      ],
    },
  ];

  const createdProfiles: Record<string, string> = {};

  for (const item of professionalsSeed) {
    const user = await ensureUserAccount({
      email: item.email,
      name: item.fullName,
      password: "123456",
    });

    await withRlsContext({ userId: adminUser.id, role: "admin" }, async (tx) => {
      const expiraEm = new Date(
        Date.now() + item.daysOffset * 24 * 60 * 60 * 1000,
      );

      const profile = await tx.profile.upsert({
        where: { userId: user.id },
        update: {
          statusAssinatura: item.statusAssinatura,
          expiraEm,
        },
        create: {
          userId: user.id,
          role: "profissional",
          statusAssinatura: item.statusAssinatura,
          expiraEm,
          fullName: item.fullName,
          studioName: item.studioName,
          category: item.category,
          bio: item.bio,
          avatarUrl: item.avatarUrl,
          whatsapp: item.whatsapp,
          email: item.email,
          address: item.address,
          neighborhood: item.neighborhood,
          city: item.city,
          pixKey: item.pixKey,
          vitrineAtiva: true,
          autoBlockEnabled: item.autoBlockEnabled,
          workingDays: item.workingDays,
          openTime: item.openTime,
          closeTime: item.closeTime,
          lunchStart: item.lunchStart,
          lunchEnd: item.lunchEnd,
          slotIntervalMinutes: 30,
        },
      });

      createdProfiles[item.email] = profile.id;

      const existingServices = await tx.service.count({
        where: { profileId: profile.id },
      });

      if (existingServices === 0) {
        await tx.service.createMany({
          data: item.services.map((srv) => ({
            profileId: profile.id,
            name: srv.name,
            description: srv.description,
            priceInCents: srv.priceInCents,
            durationMinutes: srv.durationMinutes,
            cleanupMinutes: srv.cleanupMinutes,
            isActive: true,
            showInShowcase: true,
          })),
        });
      }
    });
  }

  // Seed sample bookings, blocked slots, and technical notes for Studio Bella Unhas and Barbearia Dom Pedro
  await withRlsContext({ userId: adminUser.id, role: "admin" }, async (tx) => {
    const manicureId = createdProfiles["manicure@horacerta.app"];
    const barbeiroId = createdProfiles["barbeiro@horacerta.app"];

    if (manicureId) {
      const existingBookings = await tx.booking.count({
        where: { profileId: manicureId },
      });
      if (existingBookings === 0) {
        await tx.booking.createMany({
          data: [
            {
              profileId: manicureId,
              customerName: "Juliana Martins",
              customerWhatsapp: "11988887777",
              dateStr: todayStr,
              startTimeStr: "09:30",
              endTimeStr: "11:00",
              startTime: buildSaoPauloDateTime(todayStr, "09:30"),
              endTime: buildSaoPauloDateTime(todayStr, "11:00"),
              totalDurationMinutes: 90,
              cleanupMinutes: 15,
              totalPriceInCents: 10000,
              servicesSummary: "Manicure Tradicional + Pedicure Spa",
              origin: "plataforma",
              status: "concluido",
              paymentStatus: "pago",
              paymentMethod: "pix",
            },
            {
              profileId: manicureId,
              customerName: "Patrícia Gomes",
              customerWhatsapp: "11977776666",
              dateStr: todayStr,
              startTimeStr: "14:00",
              endTimeStr: "15:00",
              startTime: buildSaoPauloDateTime(todayStr, "14:00"),
              endTime: buildSaoPauloDateTime(todayStr, "15:00"),
              totalDurationMinutes: 60,
              cleanupMinutes: 15,
              totalPriceInCents: 8500,
              servicesSummary: "Esmaltação em Gel",
              origin: "plataforma",
              status: "confirmado",
              paymentStatus: "pendente",
            },
            {
              profileId: manicureId,
              customerName: "Amanda Silva",
              customerWhatsapp: "11966665555",
              dateStr: tomorrowStr,
              startTimeStr: "10:00",
              endTimeStr: "10:45",
              startTime: buildSaoPauloDateTime(tomorrowStr, "10:00"),
              endTime: buildSaoPauloDateTime(tomorrowStr, "10:45"),
              totalDurationMinutes: 45,
              cleanupMinutes: 15,
              totalPriceInCents: 4500,
              servicesSummary: "Manicure Tradicional",
              origin: "manual",
              status: "pendente",
              paymentStatus: "pendente",
            },
          ],
        });

        await tx.blockedSlot.create({
          data: {
            profileId: manicureId,
            dateStr: todayStr,
            isFullDay: false,
            startTimeStr: "17:00",
            endTimeStr: "18:00",
            reason: "Compromisso pessoal",
          },
        });

        await tx.customerNote.create({
          data: {
            profileId: manicureId,
            customerWhatsapp: "11988887777",
            customerName: "Juliana Martins",
            technicalNotes:
              "Prefere esmalte nude cremoso; cutícula sensível no dedo indicador.",
          },
        });
      }
    }

    if (barbeiroId) {
      const existingBookings = await tx.booking.count({
        where: { profileId: barbeiroId },
      });
      if (existingBookings === 0) {
        await tx.booking.createMany({
          data: [
            {
              profileId: barbeiroId,
              customerName: "Thiago Rocha",
              customerWhatsapp: "11988887777",
              dateStr: tomorrowStr,
              startTimeStr: "15:00",
              endTimeStr: "16:00",
              startTime: buildSaoPauloDateTime(tomorrowStr, "15:00"),
              endTime: buildSaoPauloDateTime(tomorrowStr, "16:00"),
              totalDurationMinutes: 60,
              cleanupMinutes: 0,
              totalPriceInCents: 9500,
              servicesSummary: "Combo Corte + Barba",
              origin: "plataforma",
              status: "confirmado",
              paymentStatus: "pendente",
              isOverbook: false,
            },
            {
              profileId: barbeiroId,
              customerName: "Bruno Cardoso",
              customerWhatsapp: "11955554444",
              dateStr: tomorrowStr,
              startTimeStr: "15:00",
              endTimeStr: "15:30",
              startTime: buildSaoPauloDateTime(tomorrowStr, "15:00"),
              endTime: buildSaoPauloDateTime(tomorrowStr, "15:30"),
              totalDurationMinutes: 30,
              cleanupMinutes: 0,
              totalPriceInCents: 6000,
              servicesSummary: "Corte Masculino",
              origin: "manual",
              status: "pendente",
              paymentStatus: "pendente",
              isOverbook: true,
              notes: "Encaixe confirmado por telefone",
            },
          ],
        });
      }
    }
  });

  console.log("Seed Hora Certa concluído com sucesso!");
}

main()
  .catch((err) => {
    console.error("Erro no seed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
