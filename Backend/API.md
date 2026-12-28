# North Cyprus Travel AI: Backend API

This covers everything the backend can do today: accounts, Google login, AI chat, voice-to-text and tourism places. Trips, itineraries and bookings have **no routes yet**.

Base URL in development: `http://localhost:5000`

## All routes

| Method | Path | Login needed | What it does |
|---|---|---|---|
| POST | [`/api/auth/register`](#post-apiauthregister) | No | Create an account and log in |
| POST | [`/api/auth/login`](#post-apiauthlogin) | No | Log in |
| POST | [`/api/auth/logout`](#post-apiauthlogout) | No | Log out |
| GET | [`/api/auth/google`](#google-login) | No | Start Google login (open as a page) |
| GET | [`/api/auth/google/callback`](#google-login) | No | Used by Google only |
| GET | [`/api/users/me`](#get-apiusersme) | Yes | Get the logged-in user |
| PATCH | [`/api/users/me`](#patch-apiusersme) | Yes | Update the profile |
| PATCH | [`/api/users/me/password`](#patch-apiusersmepassword) | Yes | Set or change the password |
| DELETE | [`/api/users/me`](#delete-apiusersme) | Yes | Delete the account |
| POST | [`/api/conversations`](#post-apiconversations) | Yes | Create an empty chat |
| GET | [`/api/conversations`](#get-apiconversations) | Yes | List the user's chats |
| GET | [`/api/conversations/:id`](#get-apiconversationsid) | Yes | Get one chat with its messages |
| PATCH | [`/api/conversations/:id`](#patch-apiconversationsid) | Yes | Rename a chat |
| DELETE | [`/api/conversations/:id`](#delete-apiconversationsid) | Yes | Delete a chat |
| POST | [`/api/conversations/:id/messages`](#post-apiconversationsidmessages) | Yes | Send a message and get the AI's reply |
| POST | [`/api/transcriptions`](#post-apitranscriptions) | Yes | Turn a voice recording into text |
| GET | [`/api/places`](#get-apiplaces) | No | List and search places |
| GET | [`/api/places/:id`](#get-apiplacesid) | No | Get one place |
| POST | [`/api/places`](#post-apiplaces) | Admin | Add a place |
| PATCH | [`/api/places/:id`](#patch-apiplacesid) | Admin | Edit a place |
| DELETE | [`/api/places/:id`](#delete-apiplacesid) | Admin | Delete a place |

## Before you start

### Login uses a cookie

Register, login and Google login set a cookie named `token`, which lasts 7 days. It is `httpOnly`, so JavaScript can't read it. There is no token to store or put in a header.

**Every `fetch` must include `credentials: "include"`.** Without it, the browser neither saves nor sends the cookie, and you get `401` even after a successful login.

```js
const response = await fetch("http://localhost:5000/api/users/me", {
    credentials: "include"
});
```

To find out whether someone is logged in, call `GET /api/users/me` when the app loads: `200` means yes, `401` means no.

### The frontend address must match

The backend accepts browser requests from one address only, set by `CLIENT_URL` in `Backend/.env` (default `http://localhost:5173`). If the frontend runs anywhere else, even on `http://127.0.0.1:5173`, the browser reports a CORS error.

### Request and response format

- Send JSON with the header `Content-Type: application/json`. The only exception is `/api/transcriptions`, which takes the audio itself.
- Responses are JSON, except `204` responses, which have no body. Don't call `response.json()` on those.
- Dates are ISO 8601 text in UTC, such as `"2026-12-28T10:15:30.000Z"`.
- IDs are text, not numbers.
- Unknown fields in a request are ignored.

### Errors

Errors from the routes below have this shape, and `error` is a sentence you can show to the user:

```json
{ "error": "Wrong email or password." }
```

| Code | Meaning | What the frontend should do |
|---|---|---|
| 400 | The data sent is invalid | Show the message |
| 401 | Not logged in, session ended, or wrong login details | Show the login page, or the message if already there |
| 403 | The current password is wrong, or the route is for admins only | Show the message; the user is still logged in |
| 404 | The chat or place doesn't exist, or the user can't see it | Go back to the list |
| 409 | Conflict, such as an email that is already registered | Show the message |
| 413 | The request is too large | Ask for a shorter recording or text |
| 415 | Unsupported audio format | Show the message |
| 429 | Too many requests, or the AI is busy | Show the message and let the user retry later |
| 500 | Server problem | Show a general error message |

Only the first problem is reported when several fields are invalid. A path that doesn't exist returns `404` with an HTML page, not JSON.

`401` and `500` can come from any route that needs login, so they aren't repeated below.

### Rate limits

| Routes | Limit |
|---|---|
| Login, change password, delete account | 5 **failed** attempts in 15 minutes per IP address, counted together |
| Register | 30 requests an hour per IP address |
| Send a message | 20 a minute per user |
| Voice to text | 10 a minute per user, and Groq's own limit of 10 a minute for **all users together** |

Going over a limit returns `429` with `"Too many attempts. Please try again later."` The AI service also has its own limit shared by all users. When that is reached, you get `429` with `"The assistant is busy. Please wait a minute and try again."`

## Data objects

### User

```json
{
    "id": "cmb1x2y3z0000abcd1234efgh",
    "name": "Sara",
    "email": "sara@example.com",
    "role": "USER",
    "preferredLanguage": null,
    "enabledNotifications": [],
    "hasPassword": true,
    "hasGoogle": false,
    "createdAt": "2026-12-28T10:15:30.000Z"
}
```

| Field | Type | Notes |
|---|---|---|
| `role` | `"USER"` or `"ADMIN"` | |
| `preferredLanguage` | text or `null` | `null` until the user chooses one |
| `enabledNotifications` | list | Any of `WEATHER`, `REMINDER`, `ITINERARY_CHANGE`, `NEARBY_PLACE`, `TRAVEL_INFORMATION` |
| `hasPassword` | true/false | `false` for people who only use Google. Use it to decide whether to ask for the current password |
| `hasGoogle` | true/false | Whether a Google account is linked |

`preferredLanguage` and `enabledNotifications` are only saved for now. They don't change the AI's replies, and no notifications are sent yet.

### Conversation

```json
{
    "id": "cmb1x9k2p0001abcd5678ijkl",
    "title": "Best beaches near Kyrenia",
    "createdAt": "2026-12-28T10:20:00.000Z"
}
```

`title` is `null` until the first message is answered.

### Message

```json
{
    "id": "cmb1xa7qr0002abcd9012mnop",
    "role": "assistant",
    "content": "Here are three beaches close to **Kyrenia**...",
    "createdAt": "2026-12-28T10:20:04.000Z"
}
```

`role` is `"user"` or `"assistant"` (lowercase). The assistant's `content` is **Markdown** and can include tables, so display it with a Markdown component.

### Place

```json
{
    "id": "cmb1xc3de0003abcd3456qrst",
    "name": "Kyrenia Castle / Girne Kalesi",
    "category": "heritage",
    "description": "Location: Girne Old Harbour.",
    "town": "Girne",
    "latitude": null,
    "longitude": null,
    "minPrice": 50,
    "maxPrice": 150,
    "currency": "TRY",
    "priceInfo": "Adult 150 TL; student 50 TL",
    "openingHours": "Winter 08:00–17:00 (last admission 16:00); summer 08:00–19:00",
    "visitDuration": 120,
    "bestTime": "Year-round; seasonal hours",
    "indoorOutdoor": "BOTH",
    "accessibility": null,
    "transportInfo": null,
    "planningNotes": "Castle and shipwreck exhibits; allow 1–2 h.",
    "isLocalBusiness": null,
    "isLessVisited": null,
    "eventStart": null,
    "eventEnd": null,
    "sources": ["https://example.com/source"],
    "lastVerifiedAt": "2026-12-28T10:15:30.000Z",
    "isVerified": true,
    "status": "OPEN",
    "createdAt": "2026-12-28T10:15:30.000Z"
}
```

Every field except `id`, `name`, `category`, `sources`, `isVerified`, `status` and `createdAt` can be `null`, which means "not known".

| Field | Notes |
|---|---|
| `category` | `hotel`, `restaurant`, `heritage`, `city_sight`, `beach`, `village`, `farm`, `winery`, `outdoor`, `marine`, `amusement`, `market`, `festival`, `transport`, `service` |
| `town` | The district: `Girne`, `Lefkoşa`, `Gazimağusa`, `İskele`, `Güzelyurt`, `Lefke` |
| `minPrice`, `maxPrice` | Numbers for sorting or budgets. **Show `priceInfo` to users**, because it explains what the price is for. `0` means free; `null` doesn't |
| `currency` | `TRY`, `EUR`, `GBP` or `USD` |
| `visitDuration` | Minutes |
| `indoorOutdoor` | `INDOOR`, `OUTDOOR` or `BOTH` |
| `status` | `OPEN`, `CLOSED`, or `UNCONFIRMED` when nobody is sure it is operating. It doesn't mean "open right now" |
| `eventStart`, `eventEnd` | Only for festivals. The dates can be in the past |
| `isVerified` | Whether an admin has checked the information. Only checked places are public |

## Auth

### POST /api/auth/register

Creates the account and logs the user in, so there is no need to call login afterwards.

```json
{ "name": "Sara", "email": "sara@example.com", "password": "at-least-8-chars" }
```

| Field | Rules |
|---|---|
| `name` | Required, 1 to 100 characters |
| `email` | Required, valid email. Saved in lowercase |
| `password` | Required, at least 8 characters and at most 72 bytes (72 English letters; fewer in Arabic or Turkish) |

**Success:** `201` with `{ "user": User }`

**Errors:** `400` invalid field, `409` email already registered, `429`

### POST /api/auth/login

```json
{ "email": "sara@example.com", "password": "at-least-8-chars" }
```

**Success:** `200` with `{ "user": User }`

**Errors:** `400` invalid field, `401` `"Wrong email or password."`, `429`

The `401` message is the same whether the email or the password is wrong. This is deliberate. People who only use Google also get it here, because they have no password.

### POST /api/auth/logout

No body. **Success:** `204`, even if nobody was logged in.

### Google login

Open the address as a page. **Don't use `fetch`**, because the user has to see Google's page.

```jsx
<a href="http://localhost:5000/api/auth/google">Continue with Google</a>
```

1. The backend sends the user to Google.
2. Google sends the user to `/api/auth/google/callback`. The frontend never calls this route.
3. The backend sends the user back to the frontend's home page, already logged in. Call `GET /api/users/me` to get the user.

If it fails, the user comes back to `/?authError=<reason>`:

| Reason | Meaning |
|---|---|
| `google_cancelled` | The user cancelled, or Google refused |
| `google_failed` | Something went wrong; try again |
| `google_unavailable` | Google login isn't set up on this backend |

The first Google login creates the account. If the email is already registered with a password, Google is linked to that account and **the old password is removed**. The user can set a new one with `PATCH /api/users/me/password`.

## User

### GET /api/users/me

**Success:** `200` with `{ "user": User }`

### PATCH /api/users/me

Send only the fields that change, and at least one.

```json
{ "name": "Sara K.", "preferredLanguage": "Turkish", "enabledNotifications": ["WEATHER", "REMINDER"] }
```

| Field | Rules |
|---|---|
| `name` | 1 to 100 characters |
| `preferredLanguage` | 1 to 50 characters, or `null` to clear it. Any text is accepted, so agree on one format, such as `"en"` or `"English"` |
| `enabledNotifications` | The **full** new list, which replaces the old one. `[]` turns everything off |

The email can't be changed.

**Success:** `200` with `{ "user": User }`

**Errors:** `400` invalid field or nothing to update

### PATCH /api/users/me/password

```json
{ "currentPassword": "old-password", "newPassword": "new-password" }
```

- `currentPassword` is required when `hasPassword` is `true`. Leave it out when it is `false`.
- `newPassword` follows the same rules as in register.

This browser stays logged in. Every other device is logged out.

**Success:** `200` with `{ "user": User }`

**Errors:** `400` invalid or missing field, `403` `"The current password is wrong."`, `429`

### DELETE /api/users/me

Deletes the account and its chats for good, so ask the user to confirm first.

```json
{ "password": "current-password" }
```

`password` is required when `hasPassword` is `true`. Otherwise no body is needed.

**Success:** `204`

**Errors:** `400` password missing, `403` wrong password, `409` the account has bookings or tourism records, `429`

## Conversations

Users can only reach their own chats. Someone else's chat returns the same `404` (`"Conversation not found."`) as one that doesn't exist.

**Starting a new chat takes two calls:** create the conversation, then send the first message to its `id`. Create it when the user sends the first message, not when they press "New chat", to avoid leaving empty chats in the database.

### POST /api/conversations

No body.

**Success:** `201` with `{ "conversation": Conversation }` (`title` is `null`)

### GET /api/conversations

**Success:** `200` with `{ "conversations": [Conversation, ...] }`, most recently created first

Chats without messages are not included. Messages are not included either; get them with the next route.

### GET /api/conversations/:id

**Success:** `200`, with messages from oldest to newest:

```json
{
    "conversation": {
        "id": "cmb1x9k2p0001abcd5678ijkl",
        "title": "Best beaches near Kyrenia",
        "createdAt": "2026-12-28T10:20:00.000Z",
        "messages": [
            { "id": "...", "role": "user", "content": "Best beaches near Kyrenia", "createdAt": "..." },
            { "id": "...", "role": "assistant", "content": "Here are three...", "createdAt": "..." }
        ]
    }
}
```

**Errors:** `404`

### PATCH /api/conversations/:id

```json
{ "title": "Summer trip" }
```

`title` is required, 1 to 100 characters.

**Success:** `200` with `{ "conversation": Conversation }`

**Errors:** `400`, `404`

### DELETE /api/conversations/:id

Deletes the chat and its messages for good.

**Success:** `204`

**Errors:** `404`

### POST /api/conversations/:id/messages

Sends the user's message and waits for the AI's full reply. It isn't streamed, so show a loading state.

```json
{ "content": "Best beaches near Kyrenia" }
```

The AI answers from the checked [places](#places) that fit the question, and adds links to their sources.

`content` is required, with at most **500 words** and 6,000 characters. Send only the new message; the backend adds the recent history itself.

**Success:** `201`, with the user's message first and the reply second:

```json
{
    "messages": [
        { "id": "...", "role": "user", "content": "Best beaches near Kyrenia", "createdAt": "..." },
        { "id": "...", "role": "assistant", "content": "Here are three...", "createdAt": "..." }
    ],
    "conversation": { "id": "...", "title": "Best beaches near Kyrenia", "createdAt": "..." }
}
```

The first message becomes the chat's title, shortened to 60 characters. Use the returned `conversation` to update the chat list.

**Errors:** `400` empty or too long, `404`, `429`, `500` the AI couldn't answer

- **If it fails, nothing is saved**, not even the user's message. Keep the text on screen so the user can try again.
- **For a Stop button,** cancel the `fetch` with an `AbortController`. Nothing is saved in that case either, unless the reply had already been finished.

## Voice

### POST /api/transcriptions

Turns a recording into text. It doesn't send a message: put the text in the message box so the user can check it, then send it as a normal message. The recording isn't saved by the backend.

The body is the **audio Blob itself**, not JSON and not `FormData`. `Content-Type` must be the recording's format:

| Accepted formats |
|---|
| `audio/webm`, `audio/ogg`, `audio/mp4`, `audio/mpeg`, `audio/wav` |

Extra details such as `audio/webm;codecs=opus` are fine. The maximum size is 10 MB. 

Add the spoken language to the address for better results, for example `/api/transcriptions?language=tr`. Accepted values: `en`, `tr`, `ar`, `ru`, `de`. Without it, the language is detected automatically. With `en`, `tr` and `ar`, the backend also helps the AI recognise local place names.

```js
// chunks: the data collected from MediaRecorder's "dataavailable" events
const audio = new Blob(chunks, { type: chunks[0]?.type });

const response = await fetch("http://localhost:5000/api/transcriptions?language=en", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": audio.type },
    body: audio
});
const { text } = await response.json();
```

Take the format from the first chunk, as above. Firefox clears `recorder.mimeType` when recording stops, which leads to a `415`.

**Success:** `200` with `{ "text": "What are the best beaches near Kyrenia?" }`

**Errors:** `400` empty or unreadable recording or unsupported language, `413` too large, `415` unsupported format, `429`, `500`

`text` can be empty, and silence or noise can produce made-up text. Don't send it automatically.

## Places

Everyone can read places, even without logging in. Only admins can change them: others get `401` when not logged in, or `403`. Check `user.role === "ADMIN"` to decide whether to show admin buttons.

### GET /api/places

All filters are optional and can be combined, for example `/api/places?category=beach&town=Girne&page=2`.

| Filter | Notes |
|---|---|
| `category`, `town`, `status` | One of the values in [Place](#place) |
| `search` | Finds places containing all the words. `guzelyurt` finds `Güzelyurt`, and English town names such as `Kyrenia` also work |
| `page` | Default 1 |
| `limit` | Places per page, default 20, at most 100 |
| `verified` | `false` lists the places still waiting to be checked. Admins only |

Build the address with `URLSearchParams`, so Turkish letters are sent correctly.

**Success:** `200` with `{ "places": [Place, ...], "total": 78, "page": 1, "limit": 20 }`, sorted by name. `total` counts all pages.

**Errors:** `400` invalid filter, `403`

### GET /api/places/:id

**Success:** `200` with `{ "place": Place }`

**Errors:** `404`, also for a place that isn't checked yet, unless the user is an admin

### POST /api/places

Send the fields of [Place](#place). Only `name` and `category` are required. `id`, `createdAt` and `lastVerifiedAt` are set by the backend.

- A new place is unchecked and `UNCONFIRMED` unless you send `isVerified` and `status`.
- A price above 0 needs a `currency`.
- Send event dates as `"2027-05-31"`.

**Success:** `201` with `{ "place": Place }`

**Errors:** `400`, `403`

### PATCH /api/places/:id

Send only the fields that change. `null` clears an optional field. Sending `"isVerified": true` also sets `lastVerifiedAt` to now.

**Success:** `200` with `{ "place": Place }`

**Errors:** `400`, `403`, `404`

### DELETE /api/places/:id

**Success:** `204`

**Errors:** `403`, `404`

## Existing frontend code

[`Frontend/src/api.js`](../Frontend/src/api.js) already has functions for most of these routes, including the cookie and error handling. These have no function there yet:

- `PATCH /api/users/me`
- `PATCH /api/users/me/password`
- `DELETE /api/users/me`
- All `/api/places` routes

[`Frontend/src/useVoiceInput.js`](../Frontend/src/useVoiceInput.js) handles recording from the microphone. [`Frontend/src/liveSpeech.js`](../Frontend/src/liveSpeech.js) shows rough text while the user speaks, using the browser's own speech recognition (Chrome only in our tests, and without the backend). The text from this API then replaces it.

## Running the backend

You need Node.js and a `Backend/.env` file. Copy `.env.example` to `.env` and fill in the values; the comments in the file explain each one. Then:

```bash
cd Backend
npm install
npx prisma generate
npm start
```

Open `http://localhost:5000`. A welcome message means it is running.

The first start downloads the AI search model (about 280 MB). The backend needs about 700 MB of memory.

Two extra commands, for whoever manages the database:

```bash
npm run make-admin -- someone@example.com   # Makes a registered user an admin
npm run import-places                       # Adds the places in data/places.json
npm run embed-places                        # Prepares places for the AI search, if any are missing
```
