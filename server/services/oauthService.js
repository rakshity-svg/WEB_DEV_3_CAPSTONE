const axios = require('axios');
const config = require('../config/env');

const getGitHubAuthUrl = () => {
  const rootUrl = 'https://github.com/login/oauth/authorize';
  const options = new URLSearchParams({
    client_id: config.GITHUB_CLIENT_ID,
    redirect_uri: config.GITHUB_CALLBACK_URL,
    scope: 'user:email',
    allow_signup: 'true'
  });

  return `${rootUrl}?${options.toString()}`;
};

const exchangeCodeForToken = async (code) => {
  const tokenUrl = 'https://github.com/login/oauth/access_token';
  const response = await axios.post(
    tokenUrl,
    {
      client_id: config.GITHUB_CLIENT_ID,
      client_secret: config.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: config.GITHUB_CALLBACK_URL
    },
    {
      headers: {
        Accept: 'application/json'
      }
    }
  );

  if (response.data.error) {
    throw new Error(response.data.error_description || response.data.error);
  }

  return response.data.access_token;
};

const getGitHubUser = async (accessToken) => {
  const userResponse = await axios.get('https://api.github.com/user', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'User-Agent': 'BookMyShow-App'
    }
  });

  let primaryEmail = userResponse.data.email;

  if (!primaryEmail) {
    try {
      const emailResponse = await axios.get('https://api.github.com/user/emails', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'User-Agent': 'BookMyShow-App'
        }
      });

      const primaryObj = emailResponse.data.find(
        (entry) => entry.primary && entry.verified
      ) || emailResponse.data[0];

      if (primaryObj) {
        primaryEmail = primaryObj.email;
      }
    } catch (emailError) {}
  }

  return {
    githubId: String(userResponse.data.id),
    name: userResponse.data.name || userResponse.data.login || 'GitHub User',
    email: primaryEmail || `github_${userResponse.data.id}@users.noreply.github.com`,
    avatar: userResponse.data.avatar_url || ''
  };
};

module.exports = {
  getGitHubAuthUrl,
  exchangeCodeForToken,
  getGitHubUser
};
