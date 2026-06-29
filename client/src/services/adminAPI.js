import api from "./api";

const adminAPI = {
  // Get admin dashboard statistics
  getDashboardStats: async () => {
    try {
      const response = await api.get("/admin/stats");
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get all users
  getAllUsers: async (page = 1, limit = 10) => {
    try {
      const response = await api.get("/admin/users", {
        params: { page, limit },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get MCQ results
  getMCQResults: async (page = 1, limit = 10, filters = {}) => {
    try {
      const response = await api.get("/admin/results", {
        params: { page, limit, ...filters },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get resume analyses
  getResumeAnalyses: async (page = 1, limit = 10, filters = {}) => {
    try {
      const response = await api.get("/admin/resumes", {
        params: { page, limit, ...filters },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get interview sessions
  getInterviewSessions: async (page = 1, limit = 10, filters = {}) => {
    try {
      const response = await api.get("/admin/interviews", {
        params: { page, limit, ...filters },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

export default adminAPI;
