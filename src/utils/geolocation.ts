/**
 * 地理位置工具函数
 * 提供浏览器地理位置API的封装和IP地址获取功能
 */

// 地理位置坐标接口
export interface GeolocationPosition {
  latitude: number;
  longitude: number;
  accuracy?: number;
  altitude?: number | null;
  altitudeAccuracy?: number | null;
  heading?: number | null;
  speed?: number | null;
}

// 地理位置错误接口
export interface GeolocationError {
  code: number;
  message: string;
}

// IP信息接口
export interface IPInfo {
  ip: string;
  city?: string;
  region?: string;
  country?: string;
  loc?: string;
  org?: string;
  timezone?: string;
}

/**
 * 获取用户当前位置
 * @param options 地理位置选项
 * @returns Promise<GeolocationPosition>
 */
export const getCurrentPosition = (
  options: PositionOptions = {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 60000
  }
): Promise<GeolocationPosition> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject({
        code: 0,
        message: '浏览器不支持地理位置功能'
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = position.coords;
        resolve({
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracy: coords.accuracy,
          altitude: coords.altitude,
          altitudeAccuracy: coords.altitudeAccuracy,
          heading: coords.heading,
          speed: coords.speed
        });
      },
      (error) => {
        let errorMessage = '获取位置失败';
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = '用户拒绝了位置权限请求';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = '位置信息不可用';
            break;
          case error.TIMEOUT:
            errorMessage = '获取位置超时';
            break;
          default:
            errorMessage = '未知错误';
            break;
        }
        
        reject({
          code: error.code,
          message: errorMessage
        });
      },
      options
    );
  });
};

/**
 * 监听位置变化
 * @param callback 位置变化回调
 * @param options 地理位置选项
 * @returns 清理函数
 */
export const watchPosition = (
  callback: (position: GeolocationPosition) => void,
  options: PositionOptions = {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 60000
  }
): (() => void) => {
  if (!navigator.geolocation) {
    throw new Error('浏览器不支持地理位置功能');
  }

  const watchId = navigator.geolocation.watchPosition(
    (position) => {
      const coords = position.coords;
      callback({
        latitude: coords.latitude,
        longitude: coords.longitude,
        accuracy: coords.accuracy,
        altitude: coords.altitude,
        altitudeAccuracy: coords.altitudeAccuracy,
        heading: coords.heading,
        speed: coords.speed
      });
    },
    (error) => {
      console.error('位置监听错误:', error);
    },
    options
  );

  return () => navigator.geolocation.clearWatch(watchId);
};

/**
 * 获取用户IP地址信息
 * 使用ipapi.co免费API（限制1000次/月）
 * @returns Promise<IPInfo>
 */
export const getIPInfo = async (): Promise<IPInfo> => {
  try {
    const response = await fetch('https://ipapi.co/json/');
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    return {
      ip: data.ip,
      city: data.city,
      region: data.region,
      country: data.country_name,
      loc: `${data.latitude},${data.longitude}`,
      org: data.org,
      timezone: data.timezone
    };
  } catch (error) {
    console.error('获取IP信息失败:', error);
    
    // 备用方案：使用ipify.org API
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      if (!response.ok) throw new Error('ipify API请求失败');
      const data = await response.json();
      return { ip: data.ip, city: '未知', country: '未知' };
    } catch (backupError) {
      console.error('备用IP获取方案失败:', backupError);
      return { ip: '未知', city: '未知', country: '未知' };
    }
  }
};

/**
 * 检查浏览器是否支持地理位置
 * @returns boolean
 */
export const isGeolocationSupported = (): boolean => {
  return 'geolocation' in navigator;
};

/**
 * 检查位置权限状态
 * @returns Promise<PermissionState>
 */
export const getGeolocationPermission = async (): Promise<PermissionState> => {
  if (!navigator.permissions) {
    return 'prompt';
  }

  try {
    const permissionStatus = await navigator.permissions.query({ name: 'geolocation' });
    return permissionStatus.state;
  } catch (error) {
    console.error('检查权限状态失败:', error);
    return 'prompt';
  }
};

/**
 * 计算两个坐标点之间的距离（米）
 * 使用Haversine公式
 */
export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371e3; // 地球半径（米）
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};