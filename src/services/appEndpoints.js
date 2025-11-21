import { Client } from './apiService';

const handleApiRequest = async (
  endpoint,
  data = {},
  method = 'POST',
  useFileClient = false,
  token,
) => {
  const client = await Client(useFileClient, token);

  try {
    const response = await client({
      url: endpoint,
      method: method,
      data: method === 'POST' ? data : {},
      params: method === 'GET' ? data : {},
    });

    return response;
  } catch (error) {
    console.log('error1', error);

    return {
      error: true,
      message: error,
    };
  }
};

const ENDPOINTS = {
  async appConnect(data) {
    return handleApiRequest('/api/user/connect', data, 'POST');
  },
  async uploadFile(data) {
    return handleApiRequest('/api/analysis/upload', data, 'POST', true);
  },
  async summaryDetail(data) {
    return handleApiRequest('/api/analysis/results', data, 'POST');
  },
  async deleteSummary(data) {
    return handleApiRequest('/api/analysis/delete', data, 'POST');
  },
  async clearSummary(data) {
    return handleApiRequest('/api/analysis/clear_data', data, 'POST');
  },
  async editParticipant(data) {
    return handleApiRequest('/api/analysis/edit_participants', data, 'POST');
  },
  async adventedAnalysis(summaryId) {
    return handleApiRequest('/api/analysis/advanced', summaryId, 'POST');
  },
  async rate(data) {
    return handleApiRequest('/api/user/rate', data, 'POST');
  },
  async checkPremium(data) {
    return handleApiRequest('/api/premium/status', data, 'POST');
  },
  async analyzeMusic(data) {
    return handleApiRequest('/api/analysis/generate-music', data, 'POST');
  },
  async musicGenerate(data) {
    return handleApiRequest('/api/music/burn', data, 'POST');
  },

  async musicStatus(data) {
    return handleApiRequest('/api/music/status', data, 'POST');
  },

  async musicHistory(data, queryParams = {}) {
    const queryString = new URLSearchParams(queryParams).toString();
    const endpoint = `/api/music/history${queryString ? `?${queryString}` : ''}`;
    return handleApiRequest(endpoint, data, 'POST');
  },

  async musicDetail(musicId, data) {
    return handleApiRequest(`/api/music/${musicId}`, data, 'POST');
  },

  async toggleFavorite(musicId, data) {
    return handleApiRequest(`/api/music/${musicId}/favorite`, data, 'POST');
  },

  async musicFavorites(data, queryParams = {}) {
    const queryString = new URLSearchParams(queryParams).toString();
    const endpoint = `/api/music/favorites${queryString ? `?${queryString}` : ''}`;
    return handleApiRequest(endpoint, data, 'POST');
  },

  async deleteMusic(musicId, data) {
    return handleApiRequest(`/api/music/${musicId}/delete`, data, 'POST');
  },

  async createDirectMusic(data) {
    return handleApiRequest('/api/music/create-direct', data, 'POST');
  },

  // Collection Endpoints
  async getCollections(data) {
    return handleApiRequest('/api/collections', data, 'POST');
  },
  async createCollection(data) {
    return handleApiRequest('/api/collections/create', data, 'POST');
  },
  async getCollectionDetail(collectionId, data) {
    return handleApiRequest(`/api/collections/${collectionId}`, data, 'POST');
  },
  async addMusicToCollection(collectionId, data) {
    return handleApiRequest(`/api/collections/${collectionId}/musics`, data, 'POST');
  },
  async removeMusicFromCollection(collectionId, musicId, data) {
    return handleApiRequest(`/api/collections/${collectionId}/musics/${musicId}`, data, 'POST');
  },
  async deleteCollection(collectionId, data) {
    return handleApiRequest(`/api/collections/${collectionId}/delete`, data, 'POST');
  },
};

export default ENDPOINTS;
