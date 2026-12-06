# Fresh Start Project

new blank project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/7e22ef73-643c-4a4d-a9cc-8a9f452ae819).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Deploy to Cloudflare Workers

The TanStack Start frontend deploys to the `fresh-start-project` Worker. Its API
continues to use the Heroku backend configured in `src/lib/api.ts`.

```sh
npm install
npm run build
npm run deploy
```

The Heroku backend must allow browser requests from the deployed frontend's
origin in its CORS configuration.
