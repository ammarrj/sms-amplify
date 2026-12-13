import { defineAuth } from '@aws-amplify/backend';

/**
 * Staff sign-in. Anyone can browse the site, but only people in the
 * "admins" group can add, edit or delete cars and photos.
 * Staff accounts are created by you in the Cognito console (see README).
 */
export const auth = defineAuth({
  loginWith: { email: true },
  groups: ['admins'],
});
