export interface ImeiCompatibilityResult {
  isValidImei: boolean;
  isNetworkCompatible: boolean;
  message: string;
}

export interface IccidResult {
  iccid: string;
}
