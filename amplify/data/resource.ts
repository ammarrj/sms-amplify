import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

/**
 * Visitors (not signed in) can read the fleet and contact details.
 * Members of the "admins" group can create, update and delete.
 */
const schema = a.schema({
  Car: a
    .model({
      make: a.string().required(),
      model: a.string().required(),
      year: a.integer(),
      category: a.string(),
      price: a.float().required(),
      seats: a.integer(),
      bags: a.integer(),
      transmission: a.string(),
      fuel: a.string(),
      description: a.string(),
      features: a.string().array(),
      // Storage paths of the uploaded photos, in display order
      images: a.string().array(),
      available: a.boolean(),
    })
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.authenticated().to(['read']),
      allow.group('admins'),
    ]),

  SiteContact: a
    .model({
      phone: a.string(),
      email: a.string(),
      area: a.string(),
      hours: a.string(),
    })
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.authenticated().to(['read']),
      allow.group('admins'),
    ]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'userPool',
  },
});
