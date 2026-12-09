/*
 * Site settings. Public values only: never put keys, tokens or passwords here,
 * because everything in this file is visible to anyone who opens the site.
 */
window.TESTERA_CONFIG = {
  // The Testera app, for example 'https://app.testera.in'. "Log in" and "Sign up"
  // send people here. While it is empty, those buttons lead to the sign-up
  // section, which says sign-ups are opening soon.
  APP_URL: '',
  LOGIN_PATH: '/login',
  SIGNUP_PATH: '/signup',
  FORGOT_PASSWORD_PATH: '/forgot-password',

  // Leave empty to use data/courses.js.
  // When set (for example 'https://api.testera.in'), courses are loaded from
  // API_URL + '/public/exams', with data/courses.js as the fallback.
  API_URL: ''
};
