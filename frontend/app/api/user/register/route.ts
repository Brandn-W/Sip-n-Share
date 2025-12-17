import { mockUserDb } from "@/lib/mock/user-db";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { username, password } = await request.json();

  const user = mockUserDb.find((user) => user.username === username && user.password === password);
  if (user) {
    return NextResponse.json({
      result: false,
      msg: "Username already exists",
    });
  }

  return NextResponse.json({
    result: true,
    msg: "OK",
    body: {
      id: crypto.randomUUID(),
      username,
      password,
      displayName: username,
      bio: "I am a new user",
      avatarURL: "https://example.com/avatar.png",
      createdAt: new Date().toISOString(),
    },
  });
}
