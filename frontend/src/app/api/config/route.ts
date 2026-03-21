import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    apiUrl: process.env.PUBLIC_API_URL || "http://localhost:8080",
  });
}
