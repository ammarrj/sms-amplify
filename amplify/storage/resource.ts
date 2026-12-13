import { defineStorage } from '@aws-amplify/backend';

/** Car photos. Public read so visitors see them, admin-only write and delete. */
export const storage = defineStorage({
  name: 'smsCarPhotos',
  access: (allow) => ({
    'cars/*': [
      allow.guest.to(['read']),
      allow.authenticated.to(['read']),
      allow.groups(['admins']).to(['read', 'write', 'delete']),
    ],
  }),
});
