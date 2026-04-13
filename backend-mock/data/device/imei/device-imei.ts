export interface DeviceImeiInfo {
  isValidImei: boolean;
  isNetworkCompatible: boolean;
  message: string;
}

export const MOCK_DEVICE_IMEI_COMPATIBLE: DeviceImeiInfo = {
  isValidImei: true,
  isNetworkCompatible: true,
  message: 'DeviceInfo is compatible',
};

export const MOCK_DEVICE_IMEI_INCOMPATIBLE: DeviceImeiInfo = {
  isValidImei: true,
  isNetworkCompatible: false,
  message: 'DeviceInfo is not compatible',
};
