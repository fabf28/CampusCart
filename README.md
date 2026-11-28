# School Marketplace

An online marketplace for a school.

| Part | Used for |
|---|---|
| React Native (Expo) | Mobile app |
| Django + Django REST Framework | API, listings, rules and admin |
| Supabase | Login, messaging and database |

## File structure

```
school-marketplace/
├── backend/                       # Django API
│   ├── config/
│   │   ├── settings.py
│   │   └── urls.py                # top-level routes
│   ├── apps/                      # one folder per feature
│   │   ├── accounts/
│   │   │   ├── models.py          # User
│   │   │   ├── authentication.py  # checks Supabase tokens
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   └── urls.py
│   │   └── listings/
│   │       ├── models.py          # Listing
│   │       ├── serializers.py
│   │       ├── permissions.py
│   │       ├── services.py
│   │       ├── views.py
│   │       └── urls.py
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
├── mobile/                        # React Native app
│   ├── src/
│   │   ├── app/                   # screens and navigation
│   │   │   ├── _layout.tsx
│   │   │   ├── (auth)/
│   │   │   │   ├── login.tsx
│   │   │   │   └── signup.tsx
│   │   │   └── (tabs)/
│   │   │       ├── _layout.tsx
│   │   │       ├── index.tsx      # browse listings
│   │   │       ├── messages.tsx
│   │   │       └── profile.tsx
│   │   ├── features/
│   │   │   ├── accounts/
│   │   │   │   └── components/LoginForm.tsx
│   │   │   ├── listings/
│   │   │   │   ├── components/ListingCard.tsx
│   │   │   │   ├── hooks/useListings.ts
│   │   │   │   ├── api.ts
│   │   │   │   └── types.ts
│   │   │   └── messaging/
│   │   │       ├── components/MessageBubble.tsx
│   │   │       └── hooks/useMessages.ts
│   │   ├── components/            # shared UI
│   │   │   ├── Button.tsx
│   │   │   └── TextField.tsx
│   │   └── lib/
│   │       ├── supabase.ts
│   │       └── api.ts             # calls Django
│   └── .env.example
├── supabase/
│   ├── migrations/                # messaging tables and access rules
│   └── config.toml
├── .gitignore
└── README.md
```

The files shown are examples of the planned layout. Some don't exist yet.

## Inside a Django app

| File | What it does |
|---|---|
| `models.py` | Defines database tables |
| `serializers.py` | Validates input and converts to and from JSON |
| `views.py` | Handles requests and returns responses |
| `urls.py` | Maps URLs to views |
| `permissions.py` | Controls who can do what |
| `services.py` | Business logic that changes data |
| `selectors.py` | More complex queries |
| `admin.py` | Sets what shows in Django admin |
| `migrations/` | Records database changes |

Not every app needs every file. Add them as needed.

## How it fits together

1. The app logs users in with Supabase.
2. The app sends the login token to Django with each API request.
3. Django checks the token, then reads or writes data.
4. Messages go directly between the app and Supabase.

## Running locally

First copy each `.env.example` to `.env` and fill in the values. Never commit `.env` files.

Backend:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate      # Windows Git Bash: source .venv/Scripts/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Mobile, in a second terminal:

```bash
cd mobile
npm install
npx expo start
```

To test on a real phone, run Django with `python manage.py runserver 0.0.0.0:8000`, add your computer's local IP to `ALLOWED_HOSTS`, and use that IP in `EXPO_PUBLIC_API_URL`.