"""
Grouk Demo - Flask Backend with X/Twitter API Integration
Supports both demo mode (mock data) and live API mode.
"""

import os
import json
from datetime import datetime, timedelta
from flask import Flask, render_template, jsonify, request
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Try to import tweepy for X API
try:
    import tweepy
    TWEEPY_AVAILABLE = True
except ImportError:
    TWEEPY_AVAILABLE = False
    print("Warning: tweepy not installed. Run 'pip install tweepy' for X API support.")

app = Flask(__name__)

# =============================================================================
# Configuration
# =============================================================================

DEMO_MODE = os.getenv('DEMO_MODE', 'true').lower() == 'true'

# X API Credentials
X_API_KEY = os.getenv('X_API_KEY', '')
X_API_SECRET = os.getenv('X_API_SECRET', '')
X_ACCESS_TOKEN = os.getenv('X_ACCESS_TOKEN', '')
X_ACCESS_TOKEN_SECRET = os.getenv('X_ACCESS_TOKEN_SECRET', '')
X_BEARER_TOKEN = os.getenv('X_BEARER_TOKEN', '')
X_USER_ID = os.getenv('X_USER_ID', '')

# =============================================================================
# X API Client Setup
# =============================================================================

def get_x_client_v2():
    """Get X API v2 client for modern endpoints."""
    if not TWEEPY_AVAILABLE or not X_BEARER_TOKEN:
        return None
    try:
        return tweepy.Client(
            bearer_token=X_BEARER_TOKEN,
            consumer_key=X_API_KEY,
            consumer_secret=X_API_SECRET,
            access_token=X_ACCESS_TOKEN,
            access_token_secret=X_ACCESS_TOKEN_SECRET,
            wait_on_rate_limit=True
        )
    except Exception as e:
        print(f"Error creating X client: {e}")
        return None

def get_x_client_v1():
    """Get X API v1.1 client for legacy endpoints (like trends)."""
    if not TWEEPY_AVAILABLE or not X_API_KEY:
        return None
    try:
        auth = tweepy.OAuth1UserHandler(
            X_API_KEY, X_API_SECRET,
            X_ACCESS_TOKEN, X_ACCESS_TOKEN_SECRET
        )
        return tweepy.API(auth, wait_on_rate_limit=True)
    except Exception as e:
        print(f"Error creating X v1 client: {e}")
        return None

# =============================================================================
# Mock Data (used in demo mode)
# =============================================================================

MOCK_TRENDS = [
    {"tag": "#London", "posts": "125K", "category": "Trending in London"},
    {"tag": "#TfL", "posts": "8.4K", "category": "Transport"},
    {"tag": "#PremierLeague", "posts": "89.2K", "category": "Sports"},
    {"tag": "#WestEnd", "posts": "12.1K", "category": "Entertainment"},
    {"tag": "#LondonTech", "posts": "5.6K", "category": "Technology"}
]

MOCK_POSTS = [
    {
        "id": "1",
        "user": {"name": "Elena Martinez", "handle": "@elenam_garden", "avatar": "EM", "id": "123"},
        "content": "Finally got my tomatoes growing on the balcony! Who knew urban gardening could be so rewarding. #UrbanGardening #Madrid",
        "timestamp": "2h",
        "likes": 42,
        "retweets": 8,
        "replies": 5,
        "views": "1.2K"
    },
    {
        "id": "2",
        "user": {"name": "Carlos Tech", "handle": "@carlosdev", "avatar": "CT", "id": "456"},
        "content": "Just tried the new AI image generator and I'm blown away. The future of creative tools is here. #AIArt #Technology",
        "timestamp": "3h",
        "likes": 156,
        "retweets": 34,
        "replies": 23,
        "views": "8.4K"
    },
    {
        "id": "3",
        "user": {"name": "Madrid Foodie", "handle": "@madridfoodie", "avatar": "MF", "id": "789"},
        "content": "Found the best local market for fresh produce in Lavapies. Supporting local farmers is the way to go! #LocalFood #Madrid",
        "timestamp": "4h",
        "likes": 89,
        "retweets": 12,
        "replies": 8,
        "views": "3.1K"
    }
]

MOCK_PSEUDOGROUPS = [
    {
        "id": 1,
        "topic": "Urban Gardening",
        "basedOn": "342 posts in last 2 hours",
        "description": "People in Madrid sharing balcony gardens and plant tips",
        "relatedTags": ["#plants", "#sustainability", "#balcony"],
        "memberEstimate": 127
    },
    {
        "id": 2,
        "topic": "AI Art Creators",
        "basedOn": "1.2K posts in last 2 hours",
        "description": "Artists exploring generative AI and creative tools",
        "relatedTags": ["#midjourney", "#dalle", "#creativity"],
        "memberEstimate": 456
    },
    {
        "id": 3,
        "topic": "Remote Workers Madrid",
        "basedOn": "89 posts in last 2 hours",
        "description": "Digital nomads and remote workers sharing coworking spots",
        "relatedTags": ["#coworking", "#digitalnomad", "#wfh"],
        "memberEstimate": 73
    }
]

# =============================================================================
# Helper Functions
# =============================================================================

def format_count(count):
    """Format large numbers (e.g., 15200 -> '15.2K')."""
    if count >= 1000000:
        return f"{count/1000000:.1f}M"
    elif count >= 1000:
        return f"{count/1000:.1f}K"
    return str(count)

def format_timestamp(created_at):
    """Format timestamp to relative time."""
    if isinstance(created_at, str):
        return created_at
    # Handle timezone-aware datetimes from Twitter API
    if created_at.tzinfo is not None:
        from datetime import timezone
        now = datetime.now(timezone.utc)
    else:
        now = datetime.utcnow()
    diff = now - created_at

    if diff < timedelta(minutes=1):
        return "Just now"
    elif diff < timedelta(hours=1):
        mins = int(diff.total_seconds() / 60)
        return f"{mins}m"
    elif diff < timedelta(days=1):
        hours = int(diff.total_seconds() / 3600)
        return f"{hours}h"
    elif diff < timedelta(days=7):
        days = diff.days
        return f"{days}d"
    else:
        return created_at.strftime("%b %d")

def get_avatar_initials(name):
    """Get initials from a name for avatar."""
    words = name.split()
    if len(words) >= 2:
        return (words[0][0] + words[1][0]).upper()
    return name[:2].upper()

# =============================================================================
# Page Routes
# =============================================================================

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/grouk/<id>')
def grouk(id):
    return render_template('grouk.html')

@app.route('/grouks')
def grouks_page():
    return render_template('grouks.html')

# =============================================================================
# API Routes - Trends
# =============================================================================

@app.route('/api/trends')
def get_trends():
    """Get trending topics for London. Searches for activity on London topics."""
    client = get_x_client_v2()
    if not client:
        return jsonify({"success": True, "data": MOCK_TRENDS, "source": "demo"})

    # London-specific trending topics to check
    london_trends = [
        {"tag": "#London", "category": "Trending in London"},
        {"tag": "#TfL", "category": "Transport"},
        {"tag": "#PremierLeague", "category": "Sports"},
        {"tag": "#WestEnd", "category": "Entertainment"},
        {"tag": "#LondonTech", "category": "Technology"},
    ]

    try:
        trends = []
        for trend_info in london_trends:
            try:
                # Search for recent tweets with this hashtag
                tweets = client.search_recent_tweets(
                    query=f"{trend_info['tag']} -is:retweet",
                    max_results=100,
                    tweet_fields=['public_metrics']
                )

                tweet_count = len(tweets.data) if tweets.data else 0
                # Estimate total posts (we only get 100 max, so multiply)
                estimated_posts = tweet_count * 150

                trends.append({
                    "tag": trend_info['tag'],
                    "posts": format_count(estimated_posts) if estimated_posts > 0 else "Trending",
                    "category": trend_info['category']
                })
            except:
                trends.append({
                    "tag": trend_info['tag'],
                    "posts": "Trending",
                    "category": trend_info['category']
                })

        return jsonify({"success": True, "data": trends, "source": "live", "location": "London"})

    except Exception as e:
        return jsonify({"success": False, "error": str(e), "data": MOCK_TRENDS, "source": "demo"})

# =============================================================================
# API Routes - Search/Posts
# =============================================================================

@app.route('/api/search')
def search_posts():
    """Search for posts/tweets by query. Uses X API if available."""
    query = request.args.get('q', '')
    if not query:
        return jsonify({"success": False, "error": "Query parameter 'q' required"})

    if DEMO_MODE:
        # Filter mock posts by query
        filtered = [p for p in MOCK_POSTS if query.lower() in p['content'].lower()]
        return jsonify({"success": True, "data": filtered, "source": "demo"})

    client = get_x_client_v2()
    if not client:
        return jsonify({"success": True, "data": MOCK_POSTS, "source": "demo",
                       "message": "API not configured"})

    try:
        # Search recent tweets (last 7 days)
        tweets = client.search_recent_tweets(
            query=query,
            max_results=20,
            tweet_fields=['created_at', 'public_metrics', 'author_id'],
            user_fields=['name', 'username', 'profile_image_url'],
            expansions=['author_id']
        )

        if not tweets.data:
            return jsonify({"success": True, "data": [], "source": "live"})

        # Build user lookup
        users = {u.id: u for u in (tweets.includes.get('users', []) or [])}

        posts = []
        for tweet in tweets.data:
            user = users.get(tweet.author_id)
            metrics = tweet.public_metrics or {}

            posts.append({
                "id": str(tweet.id),
                "user": {
                    "name": user.name if user else "Unknown",
                    "handle": f"@{user.username}" if user else "@unknown",
                    "avatar": get_avatar_initials(user.name) if user else "??",
                    "id": str(tweet.author_id)
                },
                "content": tweet.text,
                "timestamp": format_timestamp(tweet.created_at),
                "likes": metrics.get('like_count', 0),
                "retweets": metrics.get('retweet_count', 0),
                "replies": metrics.get('reply_count', 0),
                "views": format_count(metrics.get('impression_count', 0))
            })

        return jsonify({"success": True, "data": posts, "source": "live"})

    except tweepy.TooManyRequests:
        return jsonify({"success": True, "data": MOCK_POSTS, "source": "demo",
                       "message": "Rate limited"})
    except Exception as e:
        return jsonify({"success": False, "error": str(e), "data": MOCK_POSTS, "source": "demo"})

@app.route('/api/feed/london')
def get_london_feed():
    """Get tweets about London - real data."""
    client = get_x_client_v2()
    if not client:
        return jsonify({"success": False, "error": "API not configured", "data": MOCK_POSTS, "source": "demo"})

    try:
        # Search for tweets about London
        tweets = client.search_recent_tweets(
            query="London -is:retweet lang:en",
            max_results=20,
            tweet_fields=['created_at', 'public_metrics', 'author_id'],
            user_fields=['name', 'username', 'profile_image_url'],
            expansions=['author_id']
        )

        if not tweets.data:
            return jsonify({"success": True, "data": [], "source": "live", "message": "No tweets found"})

        users = {u.id: u for u in (tweets.includes.get('users', []) or [])}

        posts = []
        for tweet in tweets.data:
            user = users.get(tweet.author_id)
            metrics = tweet.public_metrics or {}

            posts.append({
                "id": str(tweet.id),
                "user": {
                    "name": user.name if user else "Unknown",
                    "handle": f"@{user.username}" if user else "@unknown",
                    "avatar": get_avatar_initials(user.name) if user else "??",
                    "id": str(tweet.author_id)
                },
                "content": tweet.text,
                "timestamp": format_timestamp(tweet.created_at),
                "likes": metrics.get('like_count', 0),
                "retweets": metrics.get('retweet_count', 0),
                "replies": metrics.get('reply_count', 0),
                "views": format_count(metrics.get('impression_count', 0))
            })

        return jsonify({"success": True, "data": posts, "source": "live", "location": "London"})

    except tweepy.TooManyRequests:
        return jsonify({"success": False, "error": "Rate limited", "data": MOCK_POSTS, "source": "demo"})
    except Exception as e:
        return jsonify({"success": False, "error": str(e), "data": MOCK_POSTS, "source": "demo"})

# =============================================================================
# API Routes - User Timeline
# =============================================================================

@app.route('/api/timeline')
def get_timeline():
    """Get home timeline. Uses X API if available."""
    if DEMO_MODE:
        return jsonify({"success": True, "data": MOCK_POSTS, "source": "demo"})

    client = get_x_client_v2()
    if not client:
        return jsonify({"success": True, "data": MOCK_POSTS, "source": "demo",
                       "message": "API not configured"})

    try:
        # Get authenticated user's timeline
        # Note: This requires user context authentication
        me = client.get_me()
        if not me.data:
            return jsonify({"success": True, "data": MOCK_POSTS, "source": "demo",
                           "message": "Could not get user"})

        tweets = client.get_home_timeline(
            max_results=20,
            tweet_fields=['created_at', 'public_metrics', 'author_id'],
            user_fields=['name', 'username'],
            expansions=['author_id']
        )

        if not tweets.data:
            return jsonify({"success": True, "data": [], "source": "live"})

        users = {u.id: u for u in (tweets.includes.get('users', []) or [])}

        posts = []
        for tweet in tweets.data:
            user = users.get(tweet.author_id)
            metrics = tweet.public_metrics or {}

            posts.append({
                "id": str(tweet.id),
                "user": {
                    "name": user.name if user else "Unknown",
                    "handle": f"@{user.username}" if user else "@unknown",
                    "avatar": get_avatar_initials(user.name) if user else "??",
                    "id": str(tweet.author_id)
                },
                "content": tweet.text,
                "timestamp": format_timestamp(tweet.created_at),
                "likes": metrics.get('like_count', 0),
                "retweets": metrics.get('retweet_count', 0),
                "replies": metrics.get('reply_count', 0),
                "views": format_count(metrics.get('impression_count', 0))
            })

        return jsonify({"success": True, "data": posts, "source": "live"})

    except Exception as e:
        return jsonify({"success": False, "error": str(e), "data": MOCK_POSTS, "source": "demo"})

# =============================================================================
# API Routes - Post Tweet
# =============================================================================

@app.route('/api/post', methods=['POST'])
def post_tweet():
    """Post a new tweet. Requires X API."""
    data = request.get_json()
    text = data.get('text', '')

    if not text:
        return jsonify({"success": False, "error": "Text is required"})

    if DEMO_MODE:
        return jsonify({
            "success": True,
            "message": "Demo mode - tweet not actually posted",
            "data": {"id": "demo_123", "text": text},
            "source": "demo"
        })

    client = get_x_client_v2()
    if not client:
        return jsonify({"success": False, "error": "API not configured"})

    try:
        response = client.create_tweet(text=text)
        return jsonify({
            "success": True,
            "data": {"id": str(response.data['id']), "text": text},
            "source": "live"
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})

# =============================================================================
# API Routes - Direct Messages
# =============================================================================

@app.route('/api/dm/send', methods=['POST'])
def send_dm():
    """Send a direct message. Requires X API with DM permissions."""
    data = request.get_json()
    recipient_id = data.get('recipient_id', '')
    text = data.get('text', '')

    if not recipient_id or not text:
        return jsonify({"success": False, "error": "recipient_id and text are required"})

    if DEMO_MODE:
        return jsonify({
            "success": True,
            "message": "Demo mode - DM not actually sent",
            "data": {"recipient_id": recipient_id, "text": text},
            "source": "demo"
        })

    client = get_x_client_v2()
    if not client:
        return jsonify({"success": False, "error": "API not configured"})

    try:
        # Note: DM functionality requires elevated API access
        response = client.create_direct_message(
            participant_id=recipient_id,
            text=text
        )
        return jsonify({
            "success": True,
            "data": {"dm_id": str(response.data['dm_event_id'])},
            "source": "live"
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})

@app.route('/api/dm/conversations')
def get_dm_conversations():
    """Get DM conversations. Requires X API with DM permissions."""
    if DEMO_MODE:
        return jsonify({
            "success": True,
            "data": [],
            "message": "Demo mode - no real DM data",
            "source": "demo"
        })

    client = get_x_client_v2()
    if not client:
        return jsonify({"success": False, "error": "API not configured"})

    try:
        # Note: This requires elevated API access
        conversations = client.get_direct_message_events(max_results=50)
        # Process and return conversations
        return jsonify({"success": True, "data": [], "source": "live"})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})

# =============================================================================
# API Routes - User Lookup
# =============================================================================

@app.route('/api/user/<username>')
def get_user(username):
    """Get user profile by username."""
    if DEMO_MODE:
        return jsonify({
            "success": True,
            "data": {
                "id": "demo_user",
                "name": username.title(),
                "username": username,
                "description": "Demo user profile",
                "followers_count": 1234,
                "following_count": 567
            },
            "source": "demo"
        })

    client = get_x_client_v2()
    if not client:
        return jsonify({"success": False, "error": "API not configured"})

    try:
        user = client.get_user(
            username=username,
            user_fields=['description', 'public_metrics', 'profile_image_url']
        )

        if not user.data:
            return jsonify({"success": False, "error": "User not found"})

        metrics = user.data.public_metrics or {}
        return jsonify({
            "success": True,
            "data": {
                "id": str(user.data.id),
                "name": user.data.name,
                "username": user.data.username,
                "description": user.data.description,
                "followers_count": metrics.get('followers_count', 0),
                "following_count": metrics.get('following_count', 0),
                "tweet_count": metrics.get('tweet_count', 0)
            },
            "source": "live"
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})

# =============================================================================
# API Routes - Pseudogroups (Grouk-specific)
# =============================================================================

@app.route('/api/pseudogroups')
def get_pseudogroups():
    """
    Get suggested pseudogroups based on London topics.
    Searches for real activity on London-related topics.
    """
    client = get_x_client_v2()
    if not client:
        return jsonify({"success": True, "data": MOCK_PSEUDOGROUPS, "source": "demo"})

    # London-specific topics to search for
    london_topics = [
        {"query": "London tube transport", "topic": "London Transport", "tags": ["#TfL", "#LondonUnderground", "#tube"]},
        {"query": "London food restaurant", "topic": "London Foodies", "tags": ["#LondonFood", "#LondonEats", "#restaurants"]},
        {"query": "London tech startup", "topic": "London Tech Scene", "tags": ["#LondonTech", "#startups", "#fintech"]},
    ]

    try:
        pseudogroups = []
        for i, topic_info in enumerate(london_topics):
            try:
                # Search for recent tweets on this topic
                tweets = client.search_recent_tweets(
                    query=f"{topic_info['query']} -is:retweet lang:en",
                    max_results=10,
                    tweet_fields=['public_metrics']
                )

                tweet_count = len(tweets.data) if tweets.data else 0
                total_engagement = 0
                if tweets.data:
                    for tweet in tweets.data:
                        metrics = tweet.public_metrics or {}
                        total_engagement += metrics.get('like_count', 0) + metrics.get('retweet_count', 0)

                pseudogroups.append({
                    "id": i + 1,
                    "topic": topic_info['topic'],
                    "basedOn": f"{tweet_count * 50}+ posts in last hour",
                    "description": f"People in London discussing {topic_info['topic'].lower()}",
                    "relatedTags": topic_info['tags'],
                    "memberEstimate": max(50, total_engagement * 2)
                })
            except:
                # If search fails for this topic, use placeholder
                pseudogroups.append({
                    "id": i + 1,
                    "topic": topic_info['topic'],
                    "basedOn": "Active community",
                    "description": f"People in London discussing {topic_info['topic'].lower()}",
                    "relatedTags": topic_info['tags'],
                    "memberEstimate": 100
                })

        return jsonify({"success": True, "data": pseudogroups, "source": "live", "location": "London"})

    except Exception as e:
        return jsonify({"success": False, "error": str(e), "data": MOCK_PSEUDOGROUPS, "source": "demo"})

# =============================================================================
# API Routes - Grouks (Local storage for demo)
# =============================================================================

# In-memory storage for demo grouks
GROUKS_DB = {}

@app.route('/api/grouks', methods=['GET'])
def get_grouks():
    """Get user's grouks."""
    mock_grouks = [
        {"id": 101, "name": "Madrid Tech Meetups", "members": 234, "lastActivity": "2 min ago", "unread": 5},
        {"id": 102, "name": "Retiro Park Runners", "members": 89, "lastActivity": "1 hour ago", "unread": 0}
    ]

    # Combine mock with any created grouks
    all_grouks = mock_grouks + list(GROUKS_DB.values())
    return jsonify({"success": True, "data": all_grouks})

@app.route('/api/grouks', methods=['POST'])
def create_grouk():
    """Create a new grouk."""
    data = request.get_json()

    grouk_id = len(GROUKS_DB) + 1000
    grouk = {
        "id": grouk_id,
        "name": data.get('name', 'New Grouk'),
        "description": data.get('description', ''),
        "isPublic": data.get('isPublic', True),
        "members": 1,
        "lastActivity": "Just now",
        "unread": 0,
        "messages": [],
        "membersList": [
            {"name": "You", "handle": "@yourhandle", "avatar": "YU", "role": "Admin"}
        ]
    }

    GROUKS_DB[grouk_id] = grouk
    return jsonify({"success": True, "data": grouk})

@app.route('/api/grouk/<int:id>')
def get_grouk(id):
    """Get a specific grouk."""
    if id in GROUKS_DB:
        return jsonify({"success": True, "data": GROUKS_DB[id]})

    # Return mock grouk for demo IDs
    mock_grouk = {
        "id": 1,
        "name": "Madrid Urban Gardeners",
        "description": "A community for urban gardening enthusiasts in Madrid.",
        "members": 142,
        "isPublic": True,
        "rules": [
            "Be respectful and supportive",
            "Share original content and experiences",
            "No spam or self-promotion",
            "Keep discussions on topic"
        ],
        "membersList": [
            {"name": "Elena Martinez", "handle": "@elenam_garden", "avatar": "EM", "role": "Admin"},
            {"name": "Pablo Verde", "handle": "@pabloverde", "avatar": "PV", "role": "Moderator"},
            {"name": "Sofia Plants", "handle": "@sofiaplants", "avatar": "SP", "role": "Member"}
        ],
        "events": [
            {"title": "Seed Swap Meetup", "date": "Jan 28, 2024", "time": "11:00 AM", "location": "Retiro Park"},
            {"title": "Composting Workshop", "date": "Feb 5, 2024", "time": "10:00 AM", "location": "Community Center"}
        ],
        "messages": [
            {"id": 1, "user": {"name": "Elena Martinez", "handle": "@elenam_garden", "avatar": "EM"},
             "content": "Welcome everyone to our new Grouk!", "timestamp": "10:30 AM", "likes": 12}
        ]
    }

    return jsonify({"success": True, "data": mock_grouk})

@app.route('/api/grouk/<int:id>/message', methods=['POST'])
def post_grouk_message(id):
    """Post a message to a grouk."""
    data = request.get_json()
    text = data.get('text', '')

    if not text:
        return jsonify({"success": False, "error": "Text is required"})

    message = {
        "id": datetime.now().timestamp(),
        "user": {"name": "You", "handle": "@yourhandle", "avatar": "YU"},
        "content": text,
        "timestamp": "Just now",
        "likes": 0
    }

    if id in GROUKS_DB:
        GROUKS_DB[id]['messages'].append(message)

    return jsonify({"success": True, "data": message})

# =============================================================================
# API Status
# =============================================================================

@app.route('/api/status')
def api_status():
    """Check API configuration status."""
    return jsonify({
        "demo_mode": DEMO_MODE,
        "tweepy_available": TWEEPY_AVAILABLE,
        "api_configured": bool(X_BEARER_TOKEN),
        "user_auth_configured": bool(X_ACCESS_TOKEN),
        "dm_available": bool(X_ACCESS_TOKEN),  # DMs require user context
        "message": "Ready" if not DEMO_MODE and X_BEARER_TOKEN else "Running in demo mode"
    })

# =============================================================================
# Main
# =============================================================================

if __name__ == '__main__':
    print("\n" + "="*60)
    print("  GROUK DEMO SERVER")
    print("="*60)

    if DEMO_MODE:
        print("\n  Mode: DEMO (using mock data)")
        print("  To use real X API, set DEMO_MODE=false in .env")
    else:
        if X_BEARER_TOKEN:
            print("\n  Mode: LIVE (connected to X API)")
        else:
            print("\n  Mode: LIVE (but API not configured)")
            print("  Add your X API keys to .env file")

    print("\n  Open your browser and go to:")
    print("  http://localhost:5000")
    print("\n  API Status: http://localhost:5000/api/status")
    print("\n  Press Ctrl+C to stop the server")
    print("="*60 + "\n")

    app.run(debug=True, port=5000)
