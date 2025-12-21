import { NextResponse } from "next/server";

export async function POST() {
  // Mock sign out endpoint - clears auth context on client side
  return NextResponse.json({
    result: true,
    msg: "Signed out successfully",
  });
}
