import { NextResponse } from "next/server";

// Login desativado a pedido: o proxy não bloqueia mais rotas por autenticação.
export default function proxy() {
  return NextResponse.next();
}
