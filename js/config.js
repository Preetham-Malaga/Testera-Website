/*
 * Site settings. Public values only: never put secret keys, tokens or passwords here,
 * because everything in this file is visible to anyone who opens the site.
 */
window.TESTERA_CONFIG = {
  // The Testera app, for example 'https://app.testera.in'. "Log in" and "Sign up"
  // send people here. While it is empty, those buttons lead to the sign-up
  // section, which says sign-ups are opening soon.
  APP_URL: 'https://app.testera.in',
  LOGIN_PATH: '/login',
  SIGNUP_PATH: '/register',
  FORGOT_PASSWORD_PATH: '/forgot-password',

  // Live data from the Testera database: courses, numbers and reviews.
  // SUPABASE_URL: the production project URL, e.g. 'https://<project>.supabase.co'.
  // SUPABASE_PUBLISHABLE_KEY: the PUBLIC key only (Supabase "publishable" / "anon").
  //   NEVER the service_role / secret key.
  // Leave either empty to use data/courses.js and the numbers written in index.html.
  SUPABASE_URL: 'https://zvhruyjmhhexfkrvnxbw.supabase.co',
  SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_YWd6tnLJdj0FQbV-2mqAag_iEkC-PC8',

  // Minutes the live data is kept in the visitor's browser before asking again.
  LIVE_CACHE_MINUTES: 15,

  // Older option, used only when SUPABASE_URL is empty: courses from API_URL + '/public/exams'.
  API_URL: ''
};
