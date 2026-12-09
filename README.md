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

### Loading courses from the app's API

In `js/config.js`, set `API_URL`, for example `'https://api.testera.in'`. The site then fetches `API_URL + '/public/exams'` and uses `data/courses.js` only if that request fails.

The endpoint must:

- answer `GET` with JSON: either an array of courses or an object with an `exams`, `courses`, `data` or `items` array. The fields are the same as above (`title`, `slug`, `description` and `tone` are also accepted);
- allow cross-origin requests from `https://testera.in` (CORS);
- be public: the site sends no cookies or tokens.

## Log in and sign up

The site never collects or stores passwords. The sign-up and log-in cards are visual previews. Every "Log in", "Sign up" and "Create account" button links to the app:

```js
APP_URL: '',                 // e.g. 'https://app.testera.in'
LOGIN_PATH: '/login',
SIGNUP_PATH: '/signup',
FORGOT_PASSWORD_PATH: '/forgot-password',
```

While `APP_URL` is empty, the top-bar buttons open the matching tab in the sign-up section, "Create account" and "Log in" say accounts open soon, and "Forgot password?" is hidden. When the app is live, set `APP_URL` (and the paths, if different) in `js/config.js`. Put only public values in that file: anyone can read it.

## Before launch: replace placeholders

Search `index.html` for `[`. Replace these placeholders:

- the "What you get" counts in the open book (`[00]`);
- the stats (`[00,000+]` and similar) and the three student reviews;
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
