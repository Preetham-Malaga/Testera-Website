# Testera website

The public marketing site for [testera.in](https://testera.in). It's plain HTML, CSS and JavaScript, with no build step and no backend. GitHub Pages hosts it.

```
index.html          the page
css/styles.css      all styles (colours and fonts are CSS variables at the top)
js/main.js          intro, course carousel, book modal, scroll effects, sign-up/log-in tabs
js/config.js        APP_URL (log in / sign up) and API_URL (course data)
data/courses.js     the course books
assets/             favicon, app icon, social share image
CNAME               custom domain for GitHub Pages (testera.in)
```

## Preview locally

Open `index.html` in a browser. To test the way GitHub Pages serves it, run a local server from this folder:

```
npx serve .
```

Then open the address it prints.

## Edit the courses

Edit `data/courses.js`. Each course is one book in the carousel:

| Field      | What it is                                                         |
|------------|--------------------------------------------------------------------|
| `id`       | Short unique key, such as `jee`                                    |
| `category` | Small label at the top of the cover, such as `Engineering`         |
| `name`     | Course name on the cover and in the book, such as `JEE Main`       |
| `color`    | Cover colour, any CSS colour such as `#8A3A14`                     |
| `icon`     | SVG path data, drawn in a 24 × 24 box with a 1px stroke            |
| `about`    | One or two sentences shown inside the book                         |
| `subjects` | List of subject names shown as pills inside the book               |

The carousel works with any number of courses. Six fills it best.

Icon paths use the same format as the [Lucide](https://lucide.dev) and Feather icon sets: copy the `d` values of the icon's `<path>` elements and join them with spaces.

### Live data from the Testera database

In `js/config.js`, set `SUPABASE_URL` (the production project URL) and `SUPABASE_PUBLISHABLE_KEY` (the **public** key; never the secret / service_role key). The site then asks the database's read-only website functions for:

- **courses**: the ones an admin switched on with "Show on website", in "Website order". They replace `data/courses.js`. A course with the same `id` (slug) or name in `data/courses.js` keeps its cover colour and icon from there. Its book shows real counts: Full-length mock tests = level tests, Sectional tests = subject tests, Chapter-wise practice = topic tests. "Previous year papers" is hidden for live courses. "Start free mock test" opens `APP_URL/register?next=/course/<slug>`, so after sign-up the learner lands on that course;
- **numbers**: "Aspirants practising" = learner accounts, "Mock tests taken" = finished tests. "Selections" has no live number and stays as written in `index.html`;
- **reviews**: approved reviews from Admin → Website reviews (up to three). With none approved, `index.html`'s reviews stay.

Answers are kept in the visitor's browser for `LIVE_CACHE_MINUTES` (15). If the database cannot be reached, or no course is switched on yet, the site shows `data/courses.js` and `index.html` as before. Details of each function: `docs/WEBSITE-API.md` in the app repository.

### Loading courses from another API (older option)

Used only while `SUPABASE_URL` is empty. In `js/config.js`, set `API_URL`, for example `'https://api.testera.in'`. The site then fetches `API_URL + '/public/exams'` and uses `data/courses.js` only if that request fails.

The endpoint must:

- answer `GET` with JSON: either an array of courses or an object with an `exams`, `courses`, `data` or `items` array. The fields are the same as above (`title`, `slug`, `description` and `tone` are also accepted);
- allow cross-origin requests from `https://testera.in` (CORS);
- be public: the site sends no cookies or tokens.

## Log in and sign up

The site never collects or stores passwords. The sign-up and log-in cards are visual previews. Every "Log in", "Sign up" and "Create account" button links to the app:

```js
APP_URL: '',                 // e.g. 'https://app.testera.in'
LOGIN_PATH: '/login',
SIGNUP_PATH: '/register',     // the app's sign-up page
FORGOT_PASSWORD_PATH: '/forgot-password',
```

While `APP_URL` is empty, the top-bar buttons open the matching tab in the sign-up section, "Create account" and "Log in" say accounts open soon, and "Forgot password?" is hidden. When the app is live, set `APP_URL` (and the paths, if different) in `js/config.js`. Put only public values in that file: anyone can read it.

## Before launch: replace placeholders

Search `index.html` for `[`. Replace these placeholders:

- the "What you get" counts in the open book (`[00]`): filled by live data for live courses;
- the stats (`[00,000+]` and similar) and the three student reviews: live data fills students, tests taken and reviews, but **"Selections" (`[000+]`) must be typed in or removed**;
- the contact email, phone and city in the footer.

## Deploy

GitHub Pages publishes the `main` branch from the repository root. To deploy, push to `main`; the site updates in a minute or two.

```
git add -A
git commit -m "Update site"
git push
```

The custom domain is set by the `CNAME` file and in the repository's **Settings → Pages**. Keep "Enforce HTTPS" turned on.

The design-tool reference file (`testera-design-reference.html`) is listed in `.gitignore`. Don't commit it.
