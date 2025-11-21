import axios from 'axios';
import appConfig from '../config/appConfig';

const Client = async (useFileClient, token) => {
  const client = axios.create({
    baseURL: appConfig.API_URL,
    headers: {
      'Content-Type':
        useFileClient === true ? 'multipart/form-data' : 'application/json',
    },
    timeout: 30000,
    validateStatus: function (status) {
      return status >= 200 && status < 550;
    },
  });

  if (token) {
    client.interceptors.request.use(config => {
      config.headers['x-access-token'] = token;
      return config;
    });
  }

  return client;
};

export {Client};
