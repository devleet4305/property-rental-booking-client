import { auth } from "@/lib/auth"

async function handler(request) {
  return auth.handler(request)
}

export async function GET(request) {
  return handler(request)
}

export async function POST(request) {
  return handler(request)
}
