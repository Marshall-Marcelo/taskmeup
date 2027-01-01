import type { Request, Response, NextFunction } from 'express';
import {
  accessTokenCookieOptions,
  cookieOptions,
  refreshTokenCookieOptions,
} from '../configs/cookie.js';
import {
  registerUser,
  loginUser,
  refreshAccessToken,
  refreshCurrentUser,
} from '../service/auth.service.js';
import { UnauthorizedError, type NewUser } from '@taskmeup/shared';

export async function registerUserController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { firstName, lastName, email, password } = req.body;

    const newUser: NewUser = {
      firstName,
      lastName,
      email,
      password,
    };

    await registerUser(newUser);

    res.status(201).json({ message: 'Account creation successful' });
  } catch (error) {
    next(error);
  }
}

export async function loginUserController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { email, password } = req.body;
    const { refreshToken, accessToken, parsedUser } = await loginUser(
      email,
      password,
    );

    res.cookie('refreshToken', refreshToken, refreshTokenCookieOptions);
    res.cookie('accessToken', accessToken, accessTokenCookieOptions);

    res.status(200).json({ user: parsedUser, message: 'Login Success' });
  } catch (error) {
    next(error);
  }
}

export async function logoutUserController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    res.clearCookie('refreshToken', cookieOptions);
    res.clearCookie('accessToken', cookieOptions);

    res.status(200).json({ message: 'Logout Success' });
  } catch (error) {
    next(error);
  }
}

export async function refreshCurrentUserController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const accessToken = req.cookies.accessToken;

    if (!accessToken) {
      throw new UnauthorizedError('Access Token Missing');
    }

    const user = await refreshCurrentUser(accessToken);

    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
}

export async function refreshAccessTokenController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      throw new UnauthorizedError('Refresh Token Missing');
    }

    const accessToken = await refreshAccessToken(refreshToken);

    res.cookie('accessToken', accessToken, accessTokenCookieOptions);

    res.status(200).end();
  } catch (error) {
    next(error);
  }
}
