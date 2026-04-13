export interface PortInfo {
  portPhoneNumber: string;
  accountPin: string;
  accountNumber: string;
  providerName: string;
  portZipCode: string;
}

export interface DeviceInfo {
  imei: string;
  sim: string;
  isPort: boolean;
  portInfo: PortInfo;
  isEsim: boolean;
}

export interface AddressInfo {
  addressLine: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface CustomerInfo {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  address: AddressInfo;
}

export interface CreateAccountRequest {
  planCode: string;
  deviceInfo: DeviceInfo;
  customerInfo: CustomerInfo;
}

export interface CreateAccountResult {
  orderId: number;
}
