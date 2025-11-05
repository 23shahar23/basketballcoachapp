# Team Dashboard Feature Plan

## Overview
The Team (קבוצה) tab will serve as the central hub for coach-player connection and team engagement.

## Core Features to Implement

### 1. Coach Mission for This Week
- Weekly challenge/focus set by coach
- Clear objectives and goals
- Progress tracking
- Completion rewards

### 2. Upcoming Games
- Game schedule with dates
- Opponent information
- Game locations
- Time and venue details
- Pre-game preparation reminders

### 3. Practices This Week
- Practice schedule with dates and times
- Practice locations
- Attendance tracking
- Practice type/focus

### 4. Coach's Message Board
- Latest announcements from coach
- Motivational messages
- Important updates or reminders
- Push notifications for new messages

### 5. Team Stats & Leaderboard
- Top performers this week (XP, workouts completed)
- Team total XP progress
- Team streak counter
- Your ranking in the team
- Friendly competition element

### 6. Personal Feedback from Coach
- Coach notes specifically for individual player
- Areas to improve
- Positive reinforcement on progress
- Private messages from coach

### 7. Team Roster
- View all team members
- Player profiles with:
  - Level and XP
  - Position
  - Jersey number
  - Recent activity
- Tap to view detailed teammate profiles

### 8. Team Goals/Challenges
- Collective team goals (e.g., "Complete 100 workouts this week")
- Progress bar towards team goals
- Rewards when goals achieved
- Badge unlocks for team achievements

### 9. Attendance Tracker
- Your attendance record
- Upcoming practice/game confirmations
- Mark if you're attending
- Excuse/absence reporting

### 10. Quick Actions
- Message coach button
- Report injury/absence
- Request feedback
- Emergency contact coach

## UI Layout Suggestions

### Header
- Team name and logo
- Your role (Player #X)
- Team streak or current season record

### Main Content (Scrollable)
1. **Coach's Message Card** (Featured at top)
2. **This Week's Mission Card**
3. **Upcoming Games Section**
4. **Practices This Week Section**
5. **Team Leaderboard Section**
6. **Team Goals Progress**
7. **Personal Feedback (if any)**
8. **Quick Actions Row**
9. **Team Roster Grid**

## Firebase Data Structure

```
teams/{teamId}/
  - info: { name, coach, season }
  - members/{playerId}: { name, position, jersey, level }
  - messages/{messageId}: { from, content, date }
  - missions/{weekId}: { title, description, deadline, completed }
  - games/{gameId}: { date, opponent, location, time }
  - practices/{practiceId}: { date, time, location, type }
  - goals/{goalId}: { title, target, current, deadline }
  - leaderboard: { sorted by XP }

users/{userId}/
  - team: { teamId, role, joinDate }
  - attendance/{eventId}: { attended, excused, reason }
  - coachFeedback/{feedbackId}: { message, date, private }
```

## Color Scheme
- Primary: Orange (#F97316)
- Success/Team: Purple (#8B5CF6)
- Games: Red (#EF4444)
- Practices: Blue (#3B82F6)
- Personal: Green (#10B981)

## Priority Implementation Order
1. Coach Mission + Practices + Games (Core features)
2. Team Leaderboard (Engagement)
3. Coach Message Board (Communication)
4. Team Goals (Motivation)
5. Team Roster (Social)
6. Personal Feedback (Advanced)
7. Attendance Tracking (Advanced)
8. Quick Actions (Polish)

## Notes
- Start with sample/mock data
- Connect to Firebase incrementally
- Consider coach-side dashboard for coaches to post messages, missions, schedules
- Push notifications for new messages/missions
- Offline support for viewing cached data
