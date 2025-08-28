# Brutal Knights Chat Application

## Overview

Brutal Knights is a character-based chat application that allows users to interact with AI-powered fantasy Knights from a dark medieval world. The application features multiple pre-defined characters, each with unique personalities and backstories, powered by Claude AI for realistic character interactions. Users can create multiple conversations with different characters and engage in immersive roleplay experiences.

## User Preferences

- Preferred communication style: Simple, everyday language
- AI should output speech only (no actions, expressions, or descriptions)
- Knight replies should have typing effect with 0.5 second delay
- Cyberpunk UI redesign with grid-like laser design elements implemented
- Cyan/purple color palette with neon glow effects and animated grid patterns
- Glassmorphism effects and smooth animations throughout interface
- **Privacy Requirement**: All chats must be stored locally on user's device only (not shared between devices/users)
- **Knight Sleep Mode**: Knights should appear in sleep mode when returning to existing chats, default mode for new chats
- **Mood Portrait System Requirements**:
  - Main header portrait: Real-time "facetime-like" representation showing current Knight mood for 10-20 seconds
  - Reply portraits: Static snapshots of Knight's emotional state during that specific response - never change after being displayed
  - Sleep mode for returning users: Knights appear sleeping when entering existing chats, resume mood system after user sends message
- **Preferred Future Features**: Knight Mood System and Voice Mode identified as priority enhancements

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent design
- **Styling**: Tailwind CSS with a custom dark medieval theme
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Mobile Support**: Responsive design with mobile-first approach using custom hooks for device detection

### Security & Content Filtering
- **AI Manipulation Prevention**: Advanced content filtering system that detects and blocks manipulation tactics
- **Pattern Recognition**: Identifies sexual content, blackmail attempts, reality manipulation, and escalation tactics
- **Automatic Termination**: Conversations are automatically terminated when inappropriate behavior is detected
- **Input Disabling**: Text input is permanently disabled after conversation termination
- **Real-time Analysis**: Every user message is analyzed before being sent to AI for processing

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints for chat and message management
- **Development Server**: Custom Vite integration for hot module replacement in development
- **Error Handling**: Centralized error middleware with structured JSON responses

### Data Storage Solutions
- **Local Storage**: Browser localStorage for device-local chat storage (privacy-focused)
- **Development Storage**: In-memory storage implementation for rapid development
- **AI Processing**: Backend server for Claude AI integration only (no persistent data)
- **Data Privacy**: All conversations stored locally on user's device only

### Local Storage Schema
- **Chat Interface**: Stores conversation metadata (id, title, characterId, timestamps, messages array)
- **Message Structure**: Individual messages with role-based structure (user/assistant) and timestamps
- **Privacy First**: No server-side chat persistence - complete user privacy

### Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)
- **Security**: CORS configuration and credential handling for cross-origin requests
- **Development**: Simplified authentication flow for rapid prototyping

## External Dependencies

### AI Integration
- **Anthropic Claude API**: Primary AI service for Knight responses using Claude Sonnet 4 model
- **API Configuration**: Environment-based API key management with fallback handling
- **Knight Prompting**: Dynamic system prompt generation based on Knight lore and personality

### Database Services
- **Neon Database**: Serverless PostgreSQL for production deployments
- **Connection Management**: Environment-based database URL configuration
- **Migration System**: Automated schema deployment through Drizzle Kit

### Development Tools
- **Replit Integration**: Custom Vite plugins for Replit environment compatibility
- **Hot Reload**: Development banner and error overlay for enhanced debugging
- **Build System**: ESBuild for server-side bundling and Vite for client-side builds

### UI and Styling
- **Cyberpunk Design System**: Cyan/purple color palette with neon glow effects and animated grid patterns
- **Radix UI**: Comprehensive primitive components for accessibility and functionality
- **Lucide Icons**: Icon library for consistent visual elements
- **Font Integration**: Google Fonts (Inter) for typography
- **CSS Processing**: PostCSS with Tailwind CSS and Autoprefixer
- **Knight Assets**: 9 unique Knight portraits and user avatar integrated
- **Logo Integration**: Custom Brutal Knights logo in sidebar header
- **Typing Effect**: Custom TypingText component for animated Knight responses
- **Laser Grid Effects**: Animated grid overlays with moving scan lines and laser-like patterns
- **Neon Glow Animations**: Cyberpunk-style glowing borders, shadows, and hover effects
- **Modern Animations**: Smooth cubic-bezier transitions with scale and glow transformations
- **Enhanced Shadows**: Layered box-shadows with cyan glow effects for depth

### Utility Libraries
- **Date Handling**: date-fns for timestamp formatting and manipulation
- **Validation**: Zod for runtime type checking and API request validation
- **Class Management**: clsx and class-variance-authority for dynamic styling
- **Development**: tsx for TypeScript execution and hot reloading

## Character System

### Available Knights
1. **Beefy Boy** - The Primal Devourer (Simple-minded, loyal, gleefully violent) - Complete with sleeping mode
2. **Tryhard Knight Guy** - The Privileged Blade (Noble perfectionist with self-doubt) - Complete with sleeping mode
3. **Siren** - The Cold Temptress (Icy manipulator with hidden emotional depth) - Complete with sleeping mode
4. **Valkyrie** - The Vengeful Saint (Disciplined pacifist cursed with violent rage) - Complete with sleeping mode
5. **Harpy Girl** - The Winged Pleaser (People-pleasing healer desperate for approval) - Complete with sleeping mode
6. **Court Jester** - The Laughing Blade (Mad genius who sees truth in madness) - Complete with sleeping mode

### Temporarily Removed Knights (Missing Images)
- **Big Shield Bro** - The Last Line (Gentle guardian driven by protective instinct)
- **Master of Escape** - The Wronged Shadow (Vengeful escape artist tormented by past)
- **Blind Guy** - The Drunken Seer (Blind brawler wise beneath the chaos)

*Note: These characters will be re-added once proper image assets are available*

### Knight Features
- Each Knight has unique lore, personality, and visual assets
- AI responses tailored to individual Knight voice and mannerisms
- Speech-only responses (no action descriptions or expressions)
- Typing animation effect for immersive conversations
- **Response-Based Mood System**: Knights display moods based on their actual response content, not user input
- **Static Reply Portraits**: Message avatars are permanent snapshots showing Knight's emotion during that specific response
- **Dynamic Header Portrait**: Main portrait shows real-time Knight mood for 10-20 seconds like a video call
- **Sleep Mode**: Knights appear sleeping when returning to existing chats, wake up after user sends new message
- **Thinking Placeholder**: Input shows "{Knight Name} is thinking..." when Knight is responding
- **Auto-Focus**: Text input automatically focuses after Knight finishes responding for seamless conversation flow
- **Message Integrity**: Fixed critical bugs preventing message deletion and double responses - all user messages are preserved

## Deployment Configuration

### Environment Variables Required
- `ANTHROPIC_API_KEY`: Claude AI API key for Knight responses
- `DATABASE_URL`: PostgreSQL connection string (auto-configured in production)

### Deployment Steps
1. Click the "Deploy" button in Replit workspace header
2. Choose "Autoscale" deployment for automatic scaling
3. Build command: `npm run build` (if needed)
4. Run command: `npm run dev` (starts both frontend and backend)
5. Environment secrets automatically transferred to deployment

### Post-Deployment Modifications
- All code is editable in the Replit workspace
- Changes auto-sync to deployment when saved
- Database schema changes handled through Drizzle migrations
- Knight data and assets easily modifiable in `client/src/lib/characters.ts`

## Future Feature Ideas (Brainstormed)

### Priority Features (User Selected)
- **Knight Mood System**: Dynamic emotional states affecting responses - battle-weary, triumphant, melancholic moods
- **Voice Mode**: Text-to-speech for Knight responses with medieval voice filters and immersive audio experience

### Character Enhancement Features
- **Knight Mood System**: Dynamic emotional states that affect responses (battle-weary, triumphant, melancholic)
- **Relationship Memory**: Knights remember past conversations and reference them in future chats
- **Character Backstory Unlocks**: Reveal deeper lore through extended conversations
- **Knight Rivalries/Alliances**: Cross-character dynamics where Knights mention each other
- **Seasonal Knight Variants**: Special holiday or event-themed personality adjustments

### Interactive Features  
- **Voice Mode**: Text-to-speech for Knight responses with medieval voice filters
- **Battle Scenarios**: Interactive story modes where choices affect outcomes
- **Group Conversations**: Multiple Knights in the same chat responding to each other
- **Knight Tournaments**: Vote on favorite responses or characters
- **Easter Eggs**: Hidden Knight reactions to specific phrases or words

### Social & Sharing Features
- **Conversation Highlights**: Save and share favorite Knight quotes
- **Knight Personality Quiz**: Match users with their most compatible Knight
- **Community Stories**: Share epic conversation moments (anonymized)
- **Knight Trading Cards**: Collectible profile cards with stats and quotes
- **Conversation Artifacts**: Generate medieval-style scrolls or documents from chats

### Gamification Elements
- **Daily Knight Challenges**: Special conversation prompts or themes
- **Conversation Streaks**: Rewards for consistent daily interactions
- **Knight Loyalty System**: Deeper bonds with frequently chatted Knights
- **Medieval Achievements**: Unlock badges for conversation milestones
- **Lore Discovery**: Uncover world-building details through exploration

### Technical Enhancements
- **Smart Conversation Summaries**: AI-generated highlights of long chats
- **Advanced Export Options**: PDF scrolls, image quotes, audio recordings
- **Conversation Search**: Find specific topics across all Knight chats
- **Night Mode Themes**: Different cyberpunk color schemes
- **Mobile App**: Native iOS/Android app with push notifications for Knight messages

### Immersive World Building
- **The Realm Map**: Visual world where Knights exist with clickable locations
- **Tavern Mode**: Background medieval ambience and music during chats
- **Weather System**: Environmental effects that influence Knight moods
- **Time of Day**: Knights respond differently during dawn, noon, dusk, midnight
- **Knight Journals**: Read their personal thoughts and backstories