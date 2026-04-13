import * as crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { UserInfoExtended } from '~/types/user';

export interface ExtendedJwtPayload extends jwt.JwtPayload {
  unique_name?: string;
  email?: string;
  'rt-user-id'?: string;
  'rt-username'?: string;
  'rt-store-id'?: string;
  'rt-store-terminal-id'?: null | string;
  'rt-access-level-id'?: string[];
}

const ACCESS_TOKEN_SECRET = 'access_token_secret';
const REFRESH_TOKEN_SECRET = 'refresh_token_secret';

const userAccessTokens = new Map<string, Set<string>>();
const revokedRefreshTokens = new Set<string>();

function generateAccessToken(
  user: { storeTerminalId?: null | string } & UserInfoExtended,
): string {
  const now = Math.floor(Date.now() / 1000);
  const jti = crypto.randomUUID();

  const payload: ExtendedJwtPayload = {
    unique_name: user.uniqueName,
    email: user.email,
    'rt-user-id': user.id.toString(),
    'rt-username': user.userName ?? '',
    'rt-store-id': user.storeId?.toString(),
    'rt-store-terminal-id': user.storeTerminalId ?? null,
    'rt-access-level-id': user.rtAccessLevelIds?.map((id) => id.toString()) ?? [],
    iss: 'mock-identity',
    aud: 'mock-api',
    exp: now + 7200,
    nbf: now,
    iat: now,
    jti,
  };

  const token = jwt.sign(payload, ACCESS_TOKEN_SECRET, { algorithm: 'HS512' });

  const tokens = userAccessTokens.get(user.uniqueName!) ?? new Set();
  tokens.add(token);
  userAccessTokens.set(user.uniqueName!, tokens);

  return token;
}

function generateRefreshToken(): string {
  const token = crypto.randomBytes(32).toString('base64');
  return jwt.sign({ token }, REFRESH_TOKEN_SECRET, { expiresIn: '1h' });
}

function verifyAccessToken(token: string): ExtendedJwtPayload | null {
  try {
    return jwt.verify(token, ACCESS_TOKEN_SECRET) as ExtendedJwtPayload;
  } catch {
    return null;
  }
}

function verifyRefreshToken(refreshToken: string): null | string {
  try {
    if (revokedRefreshTokens.has(refreshToken)) return null;
    const decoded = jwt.verify(refreshToken, REFRESH_TOKEN_SECRET) as { token: string };
    return decoded?.token ?? null;
  } catch {
    return null;
  }
}

function revokeAccessToken(accessToken: string): boolean {
  try {
    const decoded = jwt.verify(accessToken, ACCESS_TOKEN_SECRET) as ExtendedJwtPayload;
    const uniqueName = decoded.unique_name;
    if (!uniqueName) return false;
    const tokens = userAccessTokens.get(uniqueName);
    if (!tokens?.delete(accessToken)) return false;
    if (tokens.size === 0) userAccessTokens.delete(uniqueName);
    return true;
  } catch {
    return false;
  }
}

function revokeRefreshToken(refreshToken: string): boolean {
  if (revokedRefreshTokens.has(refreshToken)) return false;
  revokedRefreshTokens.add(refreshToken);
  return true;
}

export {
  generateAccessToken,
  generateRefreshToken,
  revokeAccessToken,
  revokeRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};
