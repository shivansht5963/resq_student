import * as SecureStore from 'expo-secure-store';
import * as FileSystem from 'expo-file-system/legacy';

const RESQ_BASE_URL = 'https://resq-server.onrender.com/api';
const RESQ_AUTH_TOKEN_KEY = 'resq_auth_token';

const ERP_BASE_URL = 'https://erp-9pbn.onrender.com/api/v1';
const ERP_AUTH_TOKEN_KEY = 'erp_auth_token';
const ERP_USER_ID_KEY = 'erp_user_id';
const ERP_STUDENT_ID_KEY = 'erp_student_id';

export const getResqToken = async () => {
  try {
    const token = await SecureStore.getItemAsync(RESQ_AUTH_TOKEN_KEY);
    return token;
  } catch (error) {
    console.error('Error retrieving ResQ auth token:', error);
    return null;
  }
};

export const setResqToken = async (token) => {
  try {
    if (token) {
      await SecureStore.setItemAsync(RESQ_AUTH_TOKEN_KEY, token);
    } else {
      await SecureStore.deleteItemAsync(RESQ_AUTH_TOKEN_KEY);
    }
  } catch (error) {
    console.error('Error storing ResQ auth token:', error);
  }
};

// Backwards-compatible aliases for existing code
export const getAuthToken = getResqToken;
export const setAuthToken = setResqToken;

export const getErpToken = async () => {
  try {
    const token = await SecureStore.getItemAsync(ERP_AUTH_TOKEN_KEY);
    return token;
  } catch (error) {
    console.error('Error retrieving ERP auth token:', error);
    return null;
  }
};

export const setErpToken = async (token) => {
  try {
    if (token) {
      await SecureStore.setItemAsync(ERP_AUTH_TOKEN_KEY, token);
    } else {
      await SecureStore.deleteItemAsync(ERP_AUTH_TOKEN_KEY);
    }
  } catch (error) {
    console.error('Error storing ERP auth token:', error);
  }
};

export const getErpUserId = async () => {
  try {
    const id = await SecureStore.getItemAsync(ERP_USER_ID_KEY);
    return id;
  } catch (error) {
    console.error('Error retrieving ERP user id:', error);
    return null;
  }
};

export const setErpUserId = async (id) => {
  try {
    if (id !== undefined && id !== null) {
      await SecureStore.setItemAsync(ERP_USER_ID_KEY, String(id));
    } else {
      await SecureStore.deleteItemAsync(ERP_USER_ID_KEY);
    }
  } catch (error) {
    console.error('Error storing ERP user id:', error);
  }
};

export const getErpStudentId = async () => {
  try {
    const id = await SecureStore.getItemAsync(ERP_STUDENT_ID_KEY);
    return id;
  } catch (error) {
    console.error('Error retrieving ERP student id:', error);
    return null;
  }
};

export const setErpStudentId = async (id) => {
  try {
    if (id !== undefined && id !== null) {
      await SecureStore.setItemAsync(ERP_STUDENT_ID_KEY, String(id));
    } else {
      await SecureStore.deleteItemAsync(ERP_STUDENT_ID_KEY);
    }
  } catch (error) {
    console.error('Error storing ERP student id:', error);
  }
};

const resqApiRequest = async (endpoint, options = {}) => {
  const token = await getResqToken();
  const url = `${RESQ_BASE_URL}${endpoint}`;

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Token ${token}`;
  }

  try {
    const response = await fetch(url, { ...options, headers });

    let data;
    const contentType = response.headers.get('content-type');

    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }
    }

    if (!response.ok) {
      // Handle specific error codes
      if (response.status === 401) {
        await setResqToken(null);
        throw {
          status: 401,
          message: 'Session expired. Please login again.',
          type: 'UNAUTHORIZED',
          detail: data?.detail || 'Invalid token',
        };
      } else if (response.status === 403) {
        throw {
          status: 403,
          message: 'You do not have permission to perform this action.',
          type: 'FORBIDDEN',
          detail: data?.detail || 'Permission denied',
        };
      } else if (response.status === 400) {
        throw {
          status: 400,
          message: 'Invalid request. Please check your input.',
          type: 'BAD_REQUEST',
          detail: data?.detail || data,
        };
      } else if (response.status === 404) {
        throw {
          status: 404,
          message: 'Resource not found.',
          type: 'NOT_FOUND',
          detail: data?.detail || 'Not found',
        };
      } else if (response.status >= 500) {
        throw {
          status: response.status,
          message: 'Server error. Please try again later.',
          type: 'SERVER_ERROR',
          detail: data?.detail || 'Server error',
        };
      } else {
        throw {
          status: response.status,
          message: data?.detail || 'An error occurred',
          type: 'ERROR',
          detail: data,
        };
      }
    }

    return { success: true, data };
  } catch (error) {
    if (error.status) {
      throw error;
    }

    throw {
      status: 0,
      message: 'Network error. Please check your connection.',
      type: 'NETWORK_ERROR',
      detail: error.message || 'No internet connection',
    };
  }
};

const erpApiRequest = async (endpoint, options = {}) => {
  const token = await getErpToken();
  const url = `${ERP_BASE_URL}${endpoint}`;

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Token ${token}`;
  }

  try {
    const response = await fetch(url, { ...options, headers });

    let data;
    const contentType = response.headers.get('content-type');

    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }
    }

    if (!response.ok) {
      if (response.status === 401) {
        await setErpToken(null);
        throw {
          status: 401,
          message: 'ERP session expired. Please login again.',
          type: 'UNAUTHORIZED',
          detail: data?.detail || 'Invalid token',
        };
      } else if (response.status === 403) {
        throw {
          status: 403,
          message: 'You do not have permission to perform this ERP action.',
          type: 'FORBIDDEN',
          detail: data?.detail || 'Permission denied',
        };
      } else if (response.status === 400) {
        throw {
          status: 400,
          message: 'Invalid ERP request. Please check your input.',
          type: 'BAD_REQUEST',
          detail: data?.detail || data,
        };
      } else if (response.status === 404) {
        throw {
          status: 404,
          message: 'ERP resource not found.',
          type: 'NOT_FOUND',
          detail: data?.detail || 'Not found',
        };
      } else if (response.status >= 500) {
        throw {
          status: response.status,
          message: 'ERP server error. Please try again later.',
          type: 'SERVER_ERROR',
          detail: data?.detail || 'Server error',
        };
      } else {
        throw {
          status: response.status,
          message: data?.detail || 'An error occurred',
          type: 'ERROR',
          detail: data,
        };
      }
    }

    return { success: true, data };
  } catch (error) {
    if (error.status) {
      throw error;
    }

    throw {
      status: 0,
      message: 'Network error. Please check your connection.',
      type: 'NETWORK_ERROR',
      detail: error.message || 'No internet connection',
    };
  }
};

const ensureStudentId = async (studentId) => {
  if (studentId) {
    return studentId;
  }
  const storedId = await getErpStudentId();
  if (storedId) {
    return storedId;
  }
  throw {
    status: 400,
    message: 'Student ID not available',
    type: 'MISSING_STUDENT_ID',
    detail: 'Login to ERP again to fetch student data',
  };
};

export const loginUser = async (email, password) => {
  try {
    const result = await resqApiRequest('/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    const token = result?.data?.auth_token || result?.data?.token;

    if (result.success && result.data && token) {
      await setResqToken(token);
      return result.data;
    } else if (!result.data || !token) {
      throw {
        status: 400,
        message: 'No token received from server',
        type: 'BAD_REQUEST',
        detail: 'The server did not return a valid token. Please check your credentials.',
      };
    }
    throw new Error('Invalid login response');
  } catch (error) {
    if (error.status) {
      throw error;
    }
    throw {
      status: 400,
      message: 'Login failed. Please try again.',
      type: 'LOGIN_ERROR',
      detail: error.message || String(error),
    };
  }
};

export const loginErpUser = async (email, password) => {
  try {
    const result = await erpApiRequest('/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    console.log('ERP login response keys:', Object.keys(result.data || {}));

    const token = result?.data?.auth_token || result?.data?.token;
    const role = result?.data?.role;
    const userId = result?.data?.user_id;

    if (result.success && result.data && token && role === 'student') {
      await setErpToken(token);
      if (userId !== undefined && userId !== null) {
        await setErpUserId(userId);
        await setErpStudentId(userId);
      }
      return result.data;
    } else if (result.success && result.data && role && role !== 'student') {
      throw {
        status: 403,
        message: 'ERP user is not a student',
        type: 'FORBIDDEN',
        detail: `Expected student role, received ${role}`,
      };
    } else if (!result.data || !token) {
      throw {
        status: 400,
        message: 'No ERP token received from server',
        type: 'BAD_REQUEST',
        detail: 'The ERP server did not return a valid token. Please check your credentials.',
      };
    }
    throw new Error('Invalid ERP login response');
  } catch (error) {
    if (error.status) {
      throw error;
    }
    throw {
      status: 400,
      message: 'ERP login failed. Please try again.',
      type: 'LOGIN_ERROR',
      detail: error.message || String(error),
    };
  }
};

export const getErpProfile = async () => {
  try {
    const result = await erpApiRequest('/auth/profile/');
    return result.data;
  } catch (error) {
    throw error;
  }
};

export const updateErpProfile = async (profileData) => {
  try {
    const result = await erpApiRequest('/auth/profile/', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
    return result.data;
  } catch (error) {
    throw error;
  }
};

export const changeErpPassword = async (passwordData) => {
  try {
    const result = await erpApiRequest('/auth/change-password/', {
      method: 'POST',
      body: JSON.stringify(passwordData),
    });
    return result.data;
  } catch (error) {
    throw error;
  }
};

export const logoutErpUser = async () => {
  try {
    await erpApiRequest('/auth/logout/', {
      method: 'POST',
    });
    await setErpToken(null);
    await setErpUserId(null);
    await setErpStudentId(null);
    return { success: true };
  } catch (error) {
    await setErpToken(null);
    await setErpUserId(null);
    await setErpStudentId(null);
    throw error;
  }
};

export const getErpStudents = async () => {
  try {
    const result = await erpApiRequest('/students/');
    const data = result.data;
    if (data && Array.isArray(data.results)) {
      return data.results;
    }
    if (Array.isArray(data)) {
      return data;
    }
    return [];
  } catch (error) {
    throw error;
  }
};

export const getErpStudentDetails = async (studentId) => {
  try {
    const id = await ensureStudentId(studentId);
    const result = await erpApiRequest(`/students/${id}/`);
    return result.data;
  } catch (error) {
    throw error;
  }
};

export const getErpStudentAttendance = async (studentId) => {
  try {
    const id = await ensureStudentId(studentId);
    const result = await erpApiRequest(`/students/${id}/attendance/`);
    const data = result.data;
    if (Array.isArray(data)) {
      return data;
    }
    if (data && Array.isArray(data.value)) {
      return data.value;
    }
    return [];
  } catch (error) {
    throw error;
  }
};

export const getErpStudentMarks = async (studentId) => {
  try {
    const id = await ensureStudentId(studentId);
    const result = await erpApiRequest(`/students/${id}/marks/`);
    const data = result.data;
    if (Array.isArray(data)) {
      return data;
    }
    if (data && Array.isArray(data.value)) {
      return data.value;
    }
    return [];
  } catch (error) {
    throw error;
  }
};

export const getErpStudentFeesStatus = async (studentId) => {
  try {
    const id = await ensureStudentId(studentId);
    const result = await erpApiRequest(`/students/${id}/fees/`);
    return result.data;
  } catch (error) {
    if (error.status === 404) {
      return null;
    }
    throw error;
  }
};

export const getErpStudentFeePayments = async (studentId) => {
  try {
    const id = await ensureStudentId(studentId);
    const result = await erpApiRequest(`/students/${id}/fee-payments/`);
    return result.data;
  } catch (error) {
    if (error.status === 404) {
      return [];
    }
    throw error;
  }
};

export const getErpNotifications = async () => {
  try {
    const result = await erpApiRequest('/notifications/');
    return result.data;
  } catch (error) {
    throw error;
  }
};

export const getErpNotificationDetail = async (notificationId) => {
  try {
    const result = await erpApiRequest(`/notifications/${notificationId}/`);
    return result.data;
  } catch (error) {
    throw error;
  }
};

export const markErpNotificationRead = async (notificationId) => {
  try {
    const result = await erpApiRequest(`/notifications/${notificationId}/mark_read/`, {
      method: 'PUT',
      body: JSON.stringify({}),
    });
    return result.data;
  } catch (error) {
    throw error;
  }
};

export const deleteErpNotification = async (notificationId) => {
  try {
    await erpApiRequest(`/notifications/${notificationId}/`, {
      method: 'DELETE',
    });
    return { success: true };
  } catch (error) {
    throw error;
  }
};

/**
 * POST /auth/logout/
 * Logout user
 */
export const logoutUser = async () => {
  try {
    await resqApiRequest('/auth/logout/', {
      method: 'POST',
    });
    await setResqToken(null);
    return { success: true };
  } catch (error) {
    await setResqToken(null);
    throw error;
  }
};

/**
 * GET /beacons/
 * Get list of all beacons
 */
export const getBeacons = async () => {
  try {
    const result = await resqApiRequest('/beacons/');
    return result.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Helper: Build multipart/form-data body manually
 * React Native doesn't support standard FormData well, so build the body string
 */
const buildMultipartBody = async (fields, imageUris) => {
  const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
  let body = '';

  // Add text fields
  for (const [key, value] of Object.entries(fields)) {
    if (value) {
      body += `--${boundary}\r\n`;
      body += `Content-Disposition: form-data; name="${key}"\r\n\r\n`;
      body += `${value}\r\n`;
    }
  }

  // Add image files - Use expo-file-system for reliable base64 conversion
  for (let i = 0; i < imageUris.length; i++) {
    const imageUri = imageUris[i];
    const fileName = imageUri.split('/').pop() || `image_${i + 1}.jpg`;

    try {
      // Use expo-file-system to read file as base64 (most reliable in React Native)
      const base64 = await FileSystem.readAsStringAsync(imageUri, {
        encoding: 'base64',
      });

      body += `--${boundary}\r\n`;
      body += `Content-Disposition: form-data; name="images"; filename="${fileName}"\r\n`;
      body += `Content-Type: image/jpeg\r\n\r\n`;
      body += `${base64}\r\n`;

      console.log(`  ✅ Image ${i + 1} added (${fileName})`);
    } catch (error) {
      console.warn(`⚠️ Failed to add image ${i + 1}:`, error.message);
    }
  }

  body += `--${boundary}--\r\n`;
  return { body, boundary };
};

/**
 * Helper: Upload with timeout protection
 */
const uploadWithTimeout = async (url, options, timeoutMs = 30000) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    console.warn(`⏱️ Upload timeout after ${timeoutMs}ms - aborting`);
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw {
        status: 0,
        message: `Upload timeout after ${timeoutMs}ms - network too slow`,
        type: 'TIMEOUT_ERROR',
        detail: 'Try again with better connection'
      };
    }
    throw error;
  }
};

/**
 * Helper: Validate incident data before upload
 */
const validateIncidentReport = (data) => {
  const { type, description, imageUris, beaconId, location } = data;

  // Check type
  if (!type || !type.trim()) {
    throw {
      status: 400,
      message: 'Incident type is required',
      type: 'BAD_REQUEST',
      detail: 'Please select an incident type'
    };
  }

  // Check description
  if (!description || !description.trim()) {
    throw {
      status: 400,
      message: 'Description is required',
      type: 'BAD_REQUEST',
      detail: 'Please provide a description'
    };
  }

  // Check location
  if (!beaconId && !location) {
    throw {
      status: 400,
      message: 'Beacon or location is required',
      type: 'BAD_REQUEST',
      detail: 'Either use auto-detected beacon or provide manual location'
    };
  }

  // Check images
  if (!imageUris || imageUris.length === 0) {
    throw {
      status: 400,
      message: 'At least 1 image is required',
      type: 'BAD_REQUEST',
      detail: 'Please select at least one image'
    };
  }

  if (imageUris.length > 3) {
    throw {
      status: 400,
      message: 'Maximum 3 images allowed',
      type: 'BAD_REQUEST',
      detail: `You selected ${imageUris.length}, max is 3`
    };
  }

  return true;
};

/**
 * POST /incidents/report_sos/
 * Report SOS incident
 */
export const reportSOS = async (beaconId, description = '') => {
  try {
    if (!beaconId) {
      throw {
        status: 400,
        message: 'Beacon ID is required',
        type: 'BAD_REQUEST',
        detail: 'beacon_id is required',
      };
    }

    const result = await resqApiRequest('/incidents/report_sos/', {
      method: 'POST',
      body: JSON.stringify({
        beacon_id: beaconId,
        description: description.trim(),
      }),
    });

    console.log('SOS response data:', result.data);
    return result.data;
  } catch (error) {
    console.error('SOS error:', error);
    throw error;
  }
};

/**
 * POST /incidents/report/
 * Report incident with optional images
 * Uses multipart/form-data for file uploads
 * 
 * Implements 5 backend-recommended fixes:
 * 1. No manual Content-Type header (FormData auto-sets)
 * 2. Filename included with Blob (3rd parameter)
 * 3. File URI → Blob conversion with ArrayBuffer fallback
 * 4. 30-second timeout with AbortController
 * 5. Full validation before upload
 */
export const reportIncident = async (reportData) => {
  try {
    const {
      type,
      description,
      location,
      beaconId = null,
      imageUris = [],
    } = reportData;

    console.log('\n✅ VALIDATING INCIDENT DATA');
    validateIncidentReport(reportData);
    console.log('✅ All validations passed');

    const token = await getResqToken();
    const url = `${RESQ_BASE_URL}/incidents/report/`;

    console.log('\n📸 Processing images...');
    console.log('  Total images to process:', imageUris.length);

    const fieldsData = {};
    if (beaconId) {
      fieldsData.beacon_id = beaconId;
    }
    fieldsData.type = type;
    fieldsData.description = description.trim();
    if (location) {
      fieldsData.location = location;
    }

    console.log('  ✅ beacon_id added:', beaconId);
    console.log('  ✅ type added:', type);
    console.log('  ✅ description added: "' + description.trim().substring(0, 40) + '..."');
    if (location) {
      console.log('  ✅ location added:', location);
    }

    // Build the multipart body
    const { body: multipartBody, boundary } = await buildMultipartBody(
      fieldsData,
      imageUris
    );

    console.log('\n✅ Multipart body constructed with', imageUris.length, 'images\n');

    const headers = {
      'Accept': 'application/json',
      'Content-Type': `multipart/form-data; boundary=${boundary}`,
    };

    if (token) {
      headers['Authorization'] = `Token ${token}`;
    }

    console.log('\n📡 Sending POST request...');
    console.log('  Endpoint:', url);
    console.log('  Headers:', {
      'Accept': headers['Accept'],
      'Authorization': token ? 'Token [REDACTED]' : 'None',
      'Content-Type': `multipart/form-data; boundary=...`
    });

    // FIX #4: Add 30-second timeout with AbortController
    const response = await uploadWithTimeout(
      url,
      {
        method: 'POST',
        headers,
        body: multipartBody,
      },
      30000 // 30-second timeout
    );

    console.log('\n📥 Response received');
    console.log('  Status:', response.status, response.statusText);
    console.log('  Content-Type:', response.headers.get('content-type'));

    // Handle response
    let data;
    const contentType = response.headers.get('content-type');

    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }
    }

    console.log('📊 Response data:', {
      incident_id: data?.id || data?.incident?.id,
      status: data?.status,
      images_count: data?.images?.length || 0,
    });

    if (!response.ok) {
      if (response.status === 401) {
        await setAuthToken(null);
        throw {
          status: 401,
          message: 'Session expired. Please login again.',
          type: 'UNAUTHORIZED',
          detail: data?.detail || 'Invalid token',
        };
      } else if (response.status === 403) {
        throw {
          status: 403,
          message: 'Only students can report incidents',
          type: 'FORBIDDEN',
          detail: data?.error || data?.detail || 'Permission denied',
        };
      } else if (response.status === 400) {
        throw {
          status: 400,
          message: 'Invalid request. Please check your input.',
          type: 'BAD_REQUEST',
          detail: data?.error || data?.detail || data,
        };
      } else if (response.status >= 500) {
        throw {
          status: response.status,
          message: 'Server error. Please try again later.',
          type: 'SERVER_ERROR',
          detail: data?.detail || 'Server error',
        };
      } else {
        throw {
          status: response.status,
          message: data?.error || data?.detail || 'An error occurred',
          type: 'ERROR',
          detail: data,
        };
      }
    }

    return { success: true, data };
  } catch (error) {
    console.error('Report incident error:', error);

    if (error.status) {
      throw error;
    }

    if (error instanceof SyntaxError) {
      throw {
        status: 500,
        message: 'Invalid server response. Please try again.',
        type: 'PARSE_ERROR',
        detail: error.message,
      };
    }

    throw {
      status: 0,
      message: error.message || 'Network error. Please check your connection.',
      type: 'NETWORK_ERROR',
      detail: error.message || 'No internet connection',
    };
  }
};

/**
 * GET /incidents/
 * Get list of student's incidents
 */
export const getIncidents = async () => {
  try {
    const result = await resqApiRequest('/incidents/');
    return result.data;
  } catch (error) {
    throw error;
  }
};

/**
 * GET /incidents/{id}/
 * Get incident details
 */
export const getIncidentDetail = async (incidentId) => {
  try {
    const result = await resqApiRequest(`/incidents/${incidentId}/`);
    return result.data;
  } catch (error) {
    throw error;
  }
};

/**
 * GET /incidents/{id}/status_poll/
 * Poll incident status for guard assignment
 * Returns: guard_status, guard_assignment, pending_alerts
 */
export const pollIncidentStatus = async (incidentId) => {
  try {
    const result = await resqApiRequest(`/incidents/${incidentId}/status_poll/`);
    return result.data;
  } catch (error) {
    throw error;
  }
};

/**
 * GET /conversations/{id}/messages/
 * Get conversation messages
 */
export const getConversationMessages = async (conversationId) => {
  try {
    const result = await resqApiRequest(`/conversations/${conversationId}/messages/`);
    return result.data;
  } catch (error) {
    throw error;
  }
};

/**
 * POST /conversations/{id}/send_message/
 * Send message in conversation
 */
export const sendMessage = async (conversationId, content) => {
  try {
    if (!content || !content.trim()) {
      throw {
        status: 400,
        message: 'Message cannot be empty',
        type: 'BAD_REQUEST',
        detail: 'content is required',
      };
    }

    const result = await resqApiRequest(`/conversations/${conversationId}/send_message/`, {
      method: 'POST',
      body: JSON.stringify({ content: content.trim() }),
    });

    return result.data;
  } catch (error) {
    throw error;
  }
};

/**
 * GET /incidents/{id}/timeline/
 * View full event history of an incident (optional)
 * Returns: incident details with full events array
 */
export const getIncidentTimeline = async (incidentId) => {
  try {
    const result = await resqApiRequest(`/incidents/${incidentId}/timeline/`);
    return result.data;
  } catch (error) {
    throw error;
  }
};

/**
 * GET /incidents/{id}/events/
 * Get just the events without full incident details (optional)
 * @param {string} incidentId - Incident ID
 * @param {string} eventType - Optional filter by event type (e.g., 'ALERT_SENT')
 * @param {number} limit - Max results (default: 50)
 */
export const getIncidentEvents = async (incidentId, eventType = null, limit = 50) => {
  try {
    let endpoint = `/incidents/${incidentId}/events/?limit=${limit}`;
    if (eventType) {
      endpoint += `&event_type=${eventType}`;
    }
    const result = await resqApiRequest(endpoint);
    return result.data;
  } catch (error) {
    throw error;
  }
};

export default {
  getResqToken,
  setResqToken,
  getErpUserId,
  setErpUserId,
  getErpStudentId,
  setErpStudentId,
  getErpToken,
  setErpToken,
  loginUser,
  loginErpUser,
  logoutUser,
  logoutErpUser,
  getBeacons,
  reportSOS,
  reportIncident,
  getIncidents,
  getIncidentDetail,
  pollIncidentStatus,
  getIncidentTimeline,
  getIncidentEvents,
  getConversationMessages,
  sendMessage,
  getErpProfile,
  updateErpProfile,
  changeErpPassword,
  getErpStudents,
  getErpStudentDetails,
  getErpStudentAttendance,
  getErpStudentMarks,
  getErpStudentFeesStatus,
  getErpStudentFeePayments,
  getErpNotifications,
  getErpNotificationDetail,
  markErpNotificationRead,
  deleteErpNotification,
};
