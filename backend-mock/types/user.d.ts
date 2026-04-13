export interface UserStoreInfo {
  id: number;
  storeNumber: string;
}

export interface UserInfo {
  id: number;
  userName: string;
  firstName?: string;
  lastName?: string;
  isActive: boolean;
  rtAccessLevelIds?: number[];
  linkedStores?: UserStoreInfo[];
}

export interface UserInfoExtended extends Partial<UserInfo> {
  id: number;
  uniqueName?: string;
  email?: string;
  storeId?: number;
  storeNumber?: string;
}
