import { UserInfo, UserInfoExtended } from '~/types/user';

const MOCK_USERS: UserInfo[] = [
  {
    id: 1,
    userName: 'tenup',
    firstName: 'Ten',
    lastName: 'Up',
    isActive: true,
    rtAccessLevelIds: [0, -1],
    linkedStores: [
      {
        id: 1,
        storeNumber: 'STORE-001',
      },
    ],
  },
];

const MOCK_USERS_EXTENDED: UserInfoExtended[] = [
  {
    id: 1,
    uniqueName: 'tenup',
    email: 'tenup@example.com',
    storeId: 1,
    storeNumber: 'STORE-001',
  },
];

export { MOCK_USERS, MOCK_USERS_EXTENDED };
