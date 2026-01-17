================================================================================
                              GROUK DEMO
           X/Twitter Clone with Community Group Features
          Supports Demo Mode and Live X API Integration
================================================================================

QUICK START (DEMO MODE)
-----------------------
The demo works immediately without any API keys!

1. Open a terminal/command prompt

2. Navigate to the project folder:
   cd C:\Users\Guillem\Documents\grouk_demo

3. Run the application:
   python app.py

4. Open your browser:
   http://localhost:5000

That's it! The demo runs with mock data by default.


================================================================================
ENABLING REAL X API (OPTIONAL)
================================================================================

To connect to the real X/Twitter API for live trends, posts, and messaging,
you need API credentials from X Developer Portal.

STEP 1: CREATE A DEVELOPER ACCOUNT
----------------------------------
1. Go to: https://developer.twitter.com/en/portal/dashboard
2. Sign in with your X/Twitter account
3. Apply for developer access (if you haven't already)
4. Create a new Project and App

STEP 2: GET YOUR API KEYS
-------------------------
In the X Developer Portal, for your app:

1. Go to "Keys and Tokens" section
2. Generate/copy these credentials:
   - API Key (also called Consumer Key)
   - API Key Secret (also called Consumer Secret)
   - Bearer Token
   - Access Token
   - Access Token Secret

STEP 3: CONFIGURE THE APP
-------------------------
1. Open the .env file in the grouk_demo folder

2. Add your credentials:
   X_API_KEY=your_api_key_here
   X_API_SECRET=your_api_secret_here
   X_ACCESS_TOKEN=your_access_token_here
   X_ACCESS_TOKEN_SECRET=your_access_token_secret_here
   X_BEARER_TOKEN=your_bearer_token_here

3. Enable live mode:
   DEMO_MODE=false

4. Save the file and restart the server

STEP 4: VERIFY CONNECTION
-------------------------
1. Run: python app.py
2. Check the console - it should say "Mode: LIVE"
3. Visit: http://localhost:5000/api/status
4. You should see: "api_configured": true


================================================================================
API ACCESS LEVELS
================================================================================

X API has different access tiers with different capabilities:

FREE TIER (Default)
- Read tweets
- Search tweets (last 7 days)
- Post tweets (limited)
- Get trends
- Basic user lookup

BASIC TIER ($100/month)
- Higher rate limits
- More tweet history
- Additional endpoints

PRO TIER ($5000/month)
- Full archive search
- Higher volumes
- Enterprise features

For this demo, the FREE tier is sufficient for:
- Getting trending topics
- Searching recent tweets
- Posting tweets
- Basic user info

DM (Direct Messages) require additional permissions:
- Apply for "Elevated" access in Developer Portal
- Enable "Read and Write Direct Messages" in app settings


================================================================================
PROJECT STRUCTURE
================================================================================

grouk_demo/
├── app.py              # Flask backend with X API integration
├── .env                # Your API keys (create from .env.example)
├── .env.example        # Template for API keys
├── README.txt          # This file
├── templates/
│   ├── index.html      # Main X clone interface
│   └── grouk.html      # Grouk chat page
└── static/
    ├── style.css       # X dark mode styling
    ├── script.js       # Frontend with API calls
    └── data.js         # Fallback mock data


================================================================================
API ENDPOINTS
================================================================================

The app exposes these API endpoints:

GET  /api/status           - Check API configuration status
GET  /api/trends           - Get trending topics (live or mock)
GET  /api/timeline         - Get home timeline
GET  /api/search?q=...     - Search posts by query
POST /api/post             - Post a new tweet
GET  /api/user/<username>  - Get user profile
GET  /api/pseudogroups     - Get suggested Grouks
GET  /api/grouks           - Get user's Grouks
POST /api/grouks           - Create a new Grouk
GET  /api/grouk/<id>       - Get specific Grouk
POST /api/grouk/<id>/message - Post message to Grouk

DM Endpoints (require elevated access):
POST /api/dm/send          - Send direct message
GET  /api/dm/conversations - Get DM conversations


================================================================================
FEATURES
================================================================================

DEMO MODE (DEMO_MODE=true)
- Uses hardcoded mock data
- All features work locally
- No API limits or rate limiting
- Perfect for presentations

LIVE MODE (DEMO_MODE=false)
- Real trending topics from X
- Real tweet search
- Post real tweets (with your account)
- Real user profiles
- Falls back to demo data if API fails


================================================================================
TROUBLESHOOTING
================================================================================

"API not configured"
  → Add your API keys to the .env file
  → Make sure DEMO_MODE=false

"Rate limited"
  → X API has rate limits (15-900 requests per 15 minutes)
  → The app automatically falls back to demo data
  → Wait 15 minutes and try again

"Authentication failed"
  → Double-check your API keys in .env
  → Regenerate tokens in X Developer Portal
  → Make sure tokens have correct permissions

"Could not post tweet"
  → Check that Access Token has write permissions
  → In Developer Portal, enable "Read and Write"

"DMs not working"
  → Apply for Elevated access in Developer Portal
  → Enable DM permissions in app settings
  → DMs require user authentication (OAuth 1.0a)

"Port 5000 in use"
  → Change port in app.py: app.run(port=5001)


================================================================================
SECURITY NOTES
================================================================================

- NEVER commit your .env file with real API keys
- The .env file is listed in .gitignore (create one if needed)
- API keys give access to your X account - keep them secret
- For production, use environment variables instead of .env


================================================================================
DEMO WALKTHROUGH
================================================================================

1. Open http://localhost:5000

2. The main page shows:
   - Feed with posts (live tweets in live mode)
   - Trending topics (real trends in live mode)
   - Suggested Grouks (based on trends in live mode)

3. Click a trend to search for related posts

4. Click "Create Grouk" to create a community

5. In the Grouk page, chat with the group

6. Check /api/status to see if you're in demo or live mode


================================================================================
                   Grouk Demo - X Clone with Communities
                      Supports Demo + Live X API Mode
================================================================================
