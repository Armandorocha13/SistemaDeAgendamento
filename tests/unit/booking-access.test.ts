import { describe, expect, it } from "vitest";
import {
  buildBookingAccessPath,
  createBookingAccessToken,
  readBookingAccessToken,
} from "@/lib/booking-access";

const BOOKING_ID = "3f2b8c1e-6d4a-4f0e-9b7a-1c2d3e4f5a6b";
const OTHER_ID = "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d";

describe("link secreto do cliente", () => {
  it("aceita o link gerado pelo servidor", () => {
    const token = createBookingAccessToken(BOOKING_ID);
    expect(readBookingAccessToken(token)).toBe(BOOKING_ID);
  });

  it("monta o caminho da página do cliente", () => {
    expect(buildBookingAccessPath(BOOKING_ID)).toBe(
      `/meus-horarios/${createBookingAccessToken(BOOKING_ID)}`,
    );
  });

  it("recusa o id de outro agendamento com a assinatura de um agendamento", () => {
    const signature = createBookingAccessToken(BOOKING_ID).split(".")[1];
    expect(readBookingAccessToken(`${OTHER_ID}.${signature}`)).toBeNull();
  });

  it("recusa assinatura alterada", () => {
    const [id, signature] = createBookingAccessToken(BOOKING_ID).split(".");
    const tampered = `${signature.slice(0, -1)}${signature.endsWith("A") ? "B" : "A"}`;
    expect(readBookingAccessToken(`${id}.${tampered}`)).toBeNull();
  });

  it("recusa link sem assinatura, vazio ou fora do formato", () => {
    expect(readBookingAccessToken(BOOKING_ID)).toBeNull();
    expect(readBookingAccessToken(`${BOOKING_ID}.`)).toBeNull();
    expect(readBookingAccessToken("")).toBeNull();
    expect(readBookingAccessToken("abc.def")).toBeNull();
    expect(readBookingAccessToken(`${BOOKING_ID}.a.b`)).toBeNull();
  });

  it("não aceita o número de WhatsApp no lugar do link", () => {
    expect(readBookingAccessToken("11999990000")).toBeNull();
  });
});
