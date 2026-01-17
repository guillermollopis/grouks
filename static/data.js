// Mock Data for Grouk Demo - London focused

const trends = [
    { tag: "#LondonTech", posts: "15.2K", category: "Trending in London" },
    { tag: "#PremierLeague", posts: "45.1K", category: "Sports" },
    { tag: "#TfL", posts: "23.8K", category: "Transport" },
    { tag: "#WestEnd", posts: "8.4K", category: "Entertainment" },
    { tag: "#StartupLife", posts: "31.2K", category: "Business" }
];

const pseudogroups = [
    {
        id: 1,
        topic: "London Startup Founders",
        basedOn: "342 posts in last 2 hours",
        description: "Founders, investors, and startup enthusiasts in London sharing experiences and opportunities",
        relatedTags: ["#startups", "#founders", "#venturecapital"],
        memberEstimate: 127
    },
    {
        id: 2,
        topic: "TfL Commuters",
        basedOn: "1.2K posts in last 2 hours",
        description: "Daily updates, delays, and tips for navigating London's transport network",
        relatedTags: ["#tube", "#londonunderground", "#commute"],
        memberEstimate: 456
    },
    {
        id: 3,
        topic: "London Foodies",
        basedOn: "89 posts in last 2 hours",
        description: "Discovering the best restaurants, street food, and hidden gems across London",
        relatedTags: ["#londonfood", "#restaurants", "#streetfood"],
        memberEstimate: 73
    }
];

const existingGrouks = [
    {
        id: "london-tech",
        name: "London Tech",
        members: 80,
        lastActivity: "2 min ago",
        unread: 11
    },
    {
        id: "shoreditch-creatives",
        name: "Shoreditch Creatives",
        members: 45,
        lastActivity: "1 hour ago",
        unread: 0
    }
];

const mockPosts = [
    {
        id: 1,
        user: {
            name: "Sarah Chen",
            handle: "@sarahchendev",
            avatar: "SC"
        },
        content: "Just got back from the AWS re:Invent recap at Google Campus. The serverless architectures session was brilliant! #LondonTech",
        timestamp: "2h",
        likes: 42,
        retweets: 8,
        replies: 5,
        views: "1.2K"
    },
    {
        id: 2,
        user: {
            name: "James Morrison",
            handle: "@jamesm_tech",
            avatar: "JM"
        },
        content: "Northern Line delays again this morning. At least the Elizabeth Line is running smoothly. #TfL #LondonCommute",
        timestamp: "3h",
        likes: 156,
        retweets: 34,
        replies: 23,
        views: "8.4K"
    },
    {
        id: 3,
        user: {
            name: "Emma Knight",
            handle: "@emmaknight_ai",
            avatar: "EK"
        },
        content: "Excited to announce my talk on fine-tuning LLMs at the AI/ML meetup next Thursday at Shoreditch Works! #AI #MachineLearning #LondonTech",
        timestamp: "4h",
        likes: 89,
        retweets: 12,
        replies: 8,
        views: "3.1K"
    },
    {
        id: 4,
        user: {
            name: "David Lee",
            handle: "@davidlee_london",
            avatar: "DL"
        },
        content: "The sustainability hackathon is coming together! Already 50+ signups. Looking for mentors and sponsors. DM if interested! #LondonTech #Sustainability",
        timestamp: "5h",
        likes: 67,
        retweets: 21,
        replies: 15,
        views: "2.8K"
    },
    {
        id: 5,
        user: {
            name: "Rachel Bennett",
            handle: "@rachelbennett",
            avatar: "RB"
        },
        content: "Hot take: TypeScript is overrated for small projects. Fight me. #JavaScript #WebDev",
        timestamp: "6h",
        likes: 234,
        retweets: 89,
        replies: 34,
        views: "12.4K"
    }
];

const mockGrouks = [
    {
        id: "london-tech",
        name: "London Tech",
        description: "A community for tech enthusiasts, developers, and startups in London. Share news, events, and opportunities!",
        members: 80,
        isPublic: true,
        createdAt: "Created Dec 2025",
        rules: [
            "Be respectful and professional",
            "No spam or self-promotion without context",
            "Share knowledge and help others",
            "Keep discussions tech-related"
        ],
        membersList: [
            { name: "Sarah Chen", handle: "@sarahchendev", avatar: "SC", role: "Admin" },
            { name: "Emma Knight", handle: "@emmaknight_ai", avatar: "EK", role: "Moderator" },
            { name: "David Lee", handle: "@davidlee_london", avatar: "DL", role: "Member" },
            { name: "James Morrison", handle: "@jamesm_tech", avatar: "JM", role: "Member" },
            { name: "Guillem Llopis", handle: "@guillermollopis", avatar: "GL", role: "Member" }
        ],
        events: [
            {
                title: "AI & ML Meetup",
                date: "Jan 23, 2026",
                time: "6:30 PM",
                location: "Shoreditch Works"
            },
            {
                title: "Sustainability Hackathon",
                date: "Feb 15-16, 2026",
                time: "9:00 AM",
                location: "Google Campus London"
            }
        ],
        messages: []
    }
];

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { trends, pseudogroups, existingGrouks, mockPosts, mockGrouks };
}
