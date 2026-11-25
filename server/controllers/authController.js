const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const { sendSuccess, sendError } = require('../utils/responseHandler');
const oauthService = require('../services/oauthService');
const config = require('../config/env');

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return sendError(res, 409, 'An account with this email already exists.');
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: 'user',
      authProvider: 'local'
    });

    const token = generateToken({
      id: user._id,
      role: user.role,
      email: user.email
    });

    return sendSuccess(res, 201, 'User registered successfully.', {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        authProvider: user.authProvider,
        avatar: user.avatar
      }
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return sendError(res, 401, 'Invalid email or password.');
    }

    if (user.authProvider === 'github' && !user.password) {
      return sendError(
        res,
        400,
        'This account was created via GitHub. Please sign in with GitHub.'
      );
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return sendError(res, 401, 'Invalid email or password.');
    }

    const token = generateToken({
      id: user._id,
      role: user.role,
      email: user.email
    });

    return sendSuccess(res, 200, 'User logged in successfully.', {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        authProvider: user.authProvider,
        avatar: user.avatar
      }
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'User profile retrieved.', {
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        authProvider: req.user.authProvider,
        avatar: req.user.avatar,
        createdAt: req.user.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

const githubAuthRedirect = (req, res) => {
  if (!config.GITHUB_CLIENT_ID) {
    return sendError(res, 500, 'GitHub OAuth is not configured on the server.');
  }
  const redirectUrl = oauthService.getGitHubAuthUrl();
  return res.redirect(redirectUrl);
};

const githubCallback = async (req, res, next) => {
  try {
    const { code } = req.query;

    if (!code) {
      const targetUrl = `${config.CLIENT_URL}/oauth/callback?error=${encodeURIComponent(
        'Missing authorization code from GitHub'
      )}`;
      return res.redirect(targetUrl);
    }

    const accessToken = await oauthService.exchangeCodeForToken(code);
    const profile = await oauthService.getGitHubUser(accessToken);

    let user = await User.findOne({
      $or: [{ githubId: profile.githubId }, { email: profile.email.toLowerCase() }]
    });

    if (user) {
      if (!user.githubId) {
        user.githubId = profile.githubId;
        user.authProvider = 'github';
        if (!user.avatar && profile.avatar) {
          user.avatar = profile.avatar;
        }
        await user.save();
      }
    } else {
      user = await User.create({
        name: profile.name,
        email: profile.email.toLowerCase(),
        githubId: profile.githubId,
        avatar: profile.avatar,
        authProvider: 'github',
        role: 'user'
      });
    }

    const token = generateToken({
      id: user._id,
      role: user.role,
      email: user.email
    });

    const targetUrl = `${config.CLIENT_URL}/oauth/callback?token=${encodeURIComponent(
      token
    )}`;
    return res.redirect(targetUrl);
  } catch (error) {
    const targetUrl = `${config.CLIENT_URL}/oauth/callback?error=${encodeURIComponent(
      error.message || 'GitHub OAuth failed'
    )}`;
    return res.redirect(targetUrl);
  }
};

module.exports = {
  register,
  login,
  getMe,
  githubAuthRedirect,
  githubCallback
};
