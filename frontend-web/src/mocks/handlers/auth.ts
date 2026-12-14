import { http, HttpResponse } from 'msw';

// Base de données mémoire pour simuler les conflits et tests
const existingUsers = new Set<string>(['trader@newtrading.com', 'alice@newtrading.com']);

// Regex mot de passe alignée avec RegisterRequest.java
const PASSWORD_REGEX = /^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=!._-]).{8,64}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_OAUTH_PROVIDERS = new Set(['GOOGLE', 'APPLE']);

function extractEmailFromMockToken(token: string, provider: string): string {
  const fallback =
    provider === 'APPLE' ? 'oauth.apple@newtrading.com' : 'oauth.google@newtrading.com';

  const parts = token.split('.');
  if (parts.length !== 3) {
    return fallback;
  }

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = JSON.parse(atob(base64)) as { email?: string };
    if (json.email && EMAIL_REGEX.test(json.email)) {
      return json.email.trim().toLowerCase();
    }
  } catch {
    // Ignore et utilise l'adresse mock par défaut
  }

  return fallback;
}

export const authHandlers = [
  // GET /auth/me (restaure la session après un rechargement)
  http.get('*/auth/me', ({ request }) => {
    const authorization = request.headers.get('Authorization');

    if (!authorization?.startsWith('Bearer mocked-jwt-token-')) {
      return HttpResponse.json(
        {
          timestamp: new Date().toISOString(),
          status: 401,
          error: 'Unauthorized',
          message: 'Token invalide',
        },
        { status: 401 }
      );
    }

    const token = authorization.slice('Bearer mocked-jwt-token-'.length);
    const email = token.split('-newtrading-signature')[0];

    return HttpResponse.json({
      id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
      email: atob(email),
      authProvider: 'LOCAL',
    });
  }),

  // POST /auth/login (compatible /api/v1/auth/login et /api/auth/login)
  http.post('*/auth/login', async ({ request }) => {
    const body = (await request.json()) as { email?: string; password?: string };

    if (!body?.email || !body?.password) {
      return HttpResponse.json(
        {
          timestamp: new Date().toISOString(),
          status: 400,
          error: 'Bad Request',
          message: "L'email et le mot de passe sont obligatoires",
        },
        { status: 400 }
      );
    }

    if (body.password === 'WrongPassword!') {
      return HttpResponse.json(
        {
          timestamp: new Date().toISOString(),
          status: 401,
          error: 'Unauthorized',
          message: 'Identifiants invalides',
        },
        { status: 401 }
      );
    }

    // Réponse alignée avec AuthResponse.java
    return HttpResponse.json({
      accessToken: 'mocked-jwt-token-' + btoa(body.email) + '-newtrading-signature',
      tokenType: 'Bearer',
      userId: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
      email: body.email,
    });
  }),

  // POST /auth/oauth2 (authentification fédérée Google / Apple)
  http.post('*/auth/oauth2', async ({ request }) => {
    const body = (await request.json()) as { provider?: string; token?: string };
    const provider = body?.provider?.trim().toUpperCase();
    const token = body?.token?.trim();

    if (!provider || !ALLOWED_OAUTH_PROVIDERS.has(provider) || !token) {
      return HttpResponse.json(
        {
          timestamp: new Date().toISOString(),
          status: 400,
          error: 'Bad Request',
          message: 'Le fournisseur (GOOGLE ou APPLE) et le jeton sont obligatoires',
        },
        { status: 400 }
      );
    }

    if (token === 'invalid-token') {
      return HttpResponse.json(
        {
          timestamp: new Date().toISOString(),
          status: 401,
          error: 'Unauthorized',
          message: `Jeton ${provider} invalide ou expiré`,
        },
        { status: 401 }
      );
    }

    const email = extractEmailFromMockToken(token, provider);
    existingUsers.add(email);

    return HttpResponse.json({
      accessToken: 'mocked-jwt-token-' + btoa(email) + '-newtrading-signature',
      tokenType: 'Bearer',
      userId: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
      email,
    });
  }),

  // POST /auth/register (simule 201, 400 et 409)
  http.post('*/auth/register', async ({ request }) => {
    const body = (await request.json()) as { email?: string; password?: string };

    // Validation 400 : format et contraintes RegisterRequest.java
    if (!body?.email || !EMAIL_REGEX.test(body.email)) {
      return HttpResponse.json(
        {
          timestamp: new Date().toISOString(),
          status: 400,
          error: 'Bad Request',
          message: "Format d'email invalide",
        },
        { status: 400 }
      );
    }

    if (!body?.password || !PASSWORD_REGEX.test(body.password)) {
      return HttpResponse.json(
        {
          timestamp: new Date().toISOString(),
          status: 400,
          error: 'Bad Request',
          message:
            'Le mot de passe doit comporter entre 8 et 64 caractères et contenir au moins un chiffre, une minuscule, une majuscule et un caractère spécial',
        },
        { status: 400 }
      );
    }

    // Validation 409 : conflit utilisateur existant
    if (existingUsers.has(body.email)) {
      return HttpResponse.json(
        {
          timestamp: new Date().toISOString(),
          status: 409,
          error: 'Conflict',
          message: 'Un compte existe déjà avec cette adresse email',
        },
        { status: 409 }
      );
    }

    existingUsers.add(body.email);

    return HttpResponse.json(
      {
        accessToken: 'mocked-jwt-token-' + btoa(body.email) + '-newtrading-signature',
        tokenType: 'Bearer',
        userId: crypto.randomUUID(),
        email: body.email,
      },
      { status: 201 }
    );
  }),
];
