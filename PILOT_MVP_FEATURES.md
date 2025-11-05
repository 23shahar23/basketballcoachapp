# Pilot MVP Features - November-December 2024
## What We're Building for the Pilot

---

## Core Principle
**Build the minimum features needed to test the core value proposition:**
> "Can a coach-player app increase player engagement and save coach time?"

---

## MVP Feature List

### ✅ MUST HAVE (Core Value)

#### 1. **Dual Role System**
- User can register as Player, Coach, or Both
- Role selection screen after email verification
- Different navigation based on role
- Firebase stores `roles: { isPlayer: boolean, isCoach: boolean }`

**Why:** Can't test coach features without coach role

---

#### 2. **Team Creation & Management**
**Coach Side:**
- Create team (name, age group, season, location)
- View team roster (list of 10 players)
- See team stats (total XP, active players, workouts completed)

**Player Side:**
- Join team via invite code
- See team name and coach
- View teammates

**Why:** Foundation for all coach-player interactions

---

#### 3. **Invite System**
- Coach generates invite code (e.g., "LIONS2024")
- Coach can share code via text/email outside app
- Player enters code to join team
- Code is single-use or limited-use

**Why:** Need way to connect coach and players

---

#### 4. **Schedule Management**
**Coach Side:**
- Add practice (date, time, location, focus)
- Add game (date, time, location, opponent, home/away)
- Edit/delete events
- See upcoming events list
- Month calendar view (stretch goal, can be list view)

**Player Side:**
- See upcoming practices and games
- Calendar/list view of team schedule
- Receive notifications when schedule updates

**Why:** #1 pain point for coaches - schedule communication

---

#### 5. **Player Roster & Progress**
**Coach Side:**
- View all players in a grid/list
- Each player card shows:
  - Name, position, jersey number
  - Level and XP
  - Workouts completed this week
  - Last active date
- Tap player to see detailed view:
  - Workout history
  - XP over time (simple chart)
  - Total stats

**Player Side:**
- No change to existing player view
- Players continue using workout library, earning XP

**Why:** Core value prop - coach can track player progress automatically

---

#### 6. **Messaging System**
**Coach Side:**
- Send message to entire team
- Send message to individual player
- Message history (list of sent messages)
- See read receipts (who read the message)

**Player Side:**
- See team messages in Team tab
- See individual messages from coach
- Mark as read
- Simple text reply (stretch goal)

**Why:** Critical for coach-player communication

---

#### 7. **Player Feedback**
**Coach Side:**
- Give feedback to a player (after practice/game)
- Text feedback with optional rating (1-5 stars)
- Mark as private (only player sees) or public
- See feedback history per player

**Player Side:**
- Receive feedback from coach
- See feedback in profile or Team tab
- Mark as read/acknowledged

**Why:** Differentiation from simple messaging - structured feedback

---

#### 8. **Weekly Team Challenge**
**Coach Side:**
- Create a team challenge (title, description, due date, XP reward)
- Assign to all players or select players
- See who completed it
- Mark complete manually or auto-detect (if linked to workout)

**Player Side:**
- See current team challenge in Team tab
- Complete challenge (do workout or task)
- Earn XP when complete
- See leaderboard of completions

**Why:** Test if coach-assigned tasks increase engagement

---

#### 9. **Attendance Tracking**
**Coach Side:**
- For each practice/game, mark attendance:
  - Present
  - Absent
  - Excused
- See attendance stats per player (% attended)
- See who's confirmed attendance in advance

**Player Side:**
- RSVP for upcoming practices/games (Going / Not Going / Maybe)
- See attendance history

**Why:** Big time-saver for coaches, currently done on paper

---

### 📊 ANALYTICS (Light Version)

#### 10. **Coach Dashboard Overview**
- Team stats card:
  - Total XP earned this week
  - Number of active players (logged in this week)
  - Total workouts completed this week
  - Average attendance rate
- Quick actions:
  - Add practice
  - Add game
  - Send message
  - Create challenge
- Upcoming events (next 3 practices/games)
- Recent activity feed (recent workouts, completions)

**Why:** Coaches need a "home base" to see what's happening

---

### 🔔 NOTIFICATIONS (Basic)

#### 11. **Push Notifications**
- New message from coach
- Schedule added/updated
- Challenge assigned
- Feedback received
- Practice/game reminder (1 day before, 1 hour before)

**Why:** Useless features without notifications

---

### 🎯 NICE TO HAVE (If Time Allows)

#### 12. **Simple Analytics Charts**
- Player XP over time (line chart)
- Team XP over time
- Workout category breakdown (pie chart)
- Attendance trend

**Why:** Makes data more digestible, but can be done later

#### 13. **Message Templates**
- Coach can use pre-written messages:
  - "Great practice today!"
  - "Game reminder: Tomorrow at [time]"
  - "Don't forget to train this week"
  - Custom templates coach can save

**Why:** Saves coach time, but manual typing is fine for pilot

#### 14. **Recurring Events**
- When adding practice, option to repeat weekly
- "Every Monday and Wednesday at 5 PM"
- Creates multiple events automatically

**Why:** Big time saver, but coach can manually add for 8 weeks

---

## ❌ NOT IN PILOT (Future)

- Video analysis tools
- Advanced drill library
- Parent communication portal
- Payment/budget management
- Multi-team management (coach with multiple teams)
- In-app video calls
- Advanced charts and exports
- Player-to-player messaging
- Team social feed
- Achievement sharing
- Integration with other platforms
- Web dashboard (mobile only)

---

## Feature Prioritization for Development

### Phase 1 (Week 1-2 of Development)
**Goal:** Basic coach and player can create accounts and connect

1. Update Firebase schema with teams, roles
2. Create RoleSelectionScreen
3. Create CoachOnboardingScreen (basic)
4. Create TeamCreationScreen
5. Create invite system
6. Update navigation to show coach tabs if isCoach

---

### Phase 2 (Week 3-4 of Development)
**Goal:** Coach can manage team and schedule

7. Build CoachDashboardScreen (Overview tab)
8. Build Players tab (roster grid with player cards)
9. Build Schedule tab (list view of events)
10. Build AddPracticeScreen
11. Build AddGameScreen
12. Update player's TeamScreen to show schedule

---

### Phase 3 (Week 5-6 of Development)
**Goal:** Coach can communicate and give feedback

13. Build Messages tab (coach side)
14. Build SendMessageScreen
15. Build Feedback system (coach gives, player receives)
16. Update player TeamScreen to show messages and feedback

---

### Phase 4 (Week 7-8 of Development)
**Goal:** Tasks, attendance, polish

17. Build weekly challenge system
18. Build attendance tracking
19. Add push notifications
20. Polish UI and fix bugs
21. Add analytics dashboard
22. Testing and deployment

---

## Success Metrics for Pilot

### Engagement
- 80% of players use app weekly
- Coach logs in 7/7 days per week
- Coach sends 10+ messages during pilot
- Coach gives 20+ feedback instances
- 60% of players complete weekly challenges

### Satisfaction
- Coach rates app 8/10 or higher
- Players rate app 7/10 or higher
- Coach says "yes" to "Would you recommend?"
- Coach reports time savings

### Technical
- < 1% crash rate
- Push notifications work 95%+ of time
- Real-time sync works reliably
- App loads in < 3 seconds

---

## Development Timeline for Nov 1 Launch

**Today (Oct 18) → Oct 25 (Week 1):**
- Phase 1 features
- Update Firebase schema
- Role selection and coach onboarding

**Oct 26 → Nov 1 (Week 2):**
- Phase 2 features
- Coach dashboard, players, schedule
- Team invite system

**Nov 2-8 (Week 3):**
- Phase 3 features
- Messaging and feedback
- Update player UI

**Nov 9-15 (Week 4):**
- Phase 4 features
- Challenges, attendance, notifications
- Final polish and testing

**Nov 16-25:**
- Buffer for bugs and issues
- Beta testing with test accounts
- Prepare for pilot launch

**Nov 26-30:**
- Coach onboarding call
- Team creation
- Player invites

**Dec 1 → Dec 31:**
- **PILOT ACTIVE**
- Monitor, support, iterate

---

## Technical Architecture

### New Firebase Collections

```
users/{userId}
  - roles: { isPlayer: boolean, isCoach: boolean }
  - teams: { asPlayer: string, asCoach: string[] }
  - coachProfile: { organization, phone, certifications }

teams/{teamId}
  - info: { name, coachId, season, ageGroup, location }
  - members/{memberId}: { userId, name, position, jersey }
  - schedule/{eventId}: { type, date, time, location, ... }
  - messages/{messageId}: { from, content, recipients, ... }
  - tasks/{taskId}: { title, assignedTo, dueDate, xpReward }
  - feedback/{feedbackId}: { playerId, content, type, ... }
  - invites/{inviteId}: { code, createdBy, expiresAt }
```

### New Screens

**Coach:**
- `RoleSelectionScreen.tsx`
- `CoachOnboardingScreen.tsx`
- `TeamCreationScreen.tsx`
- `app/(coach)/_layout.tsx` - Tab navigation
- `app/(coach)/overview.tsx`
- `app/(coach)/players.tsx`
- `app/(coach)/schedule.tsx`
- `app/(coach)/messages.tsx`
- `app/(coach)/analytics.tsx`
- `CoachPlayerDetailScreen.tsx`
- `AddPracticeScreen.tsx`
- `AddGameScreen.tsx`
- `SendMessageScreen.tsx`
- `GiveFeedbackScreen.tsx`
- `CreateChallengeScreen.tsx`

**Player Updates:**
- Update `app/(tabs)/team.tsx` to show:
  - Team schedule
  - Messages from coach
  - Feedback from coach
  - Current challenge

**Shared:**
- `JoinTeamScreen.tsx` - Enter invite code

### New Components

```
components/coach/
  - PlayerCard.tsx
  - EventCard.tsx
  - MessageCard.tsx
  - TeamStatsCard.tsx
  - AttendanceTracker.tsx
  - QuickActionButton.tsx
```

---

## Final Checklist Before Launch

**Technical:**
- [ ] All Firebase collections created
- [ ] Security rules updated
- [ ] Push notifications configured
- [ ] Analytics tracking set up
- [ ] Error logging configured
- [ ] Test with 2 accounts (coach + player)

**Content:**
- [ ] Onboarding tooltips written
- [ ] Error messages user-friendly
- [ ] Email templates ready
- [ ] Support documentation ready

**Pilot:**
- [ ] Coach identified and confirmed
- [ ] Kickoff call scheduled
- [ ] Player contact info collected
- [ ] Invite codes generated
- [ ] Support WhatsApp group created
- [ ] Weekly check-in calls scheduled

---

## Questions to Validate Before Building

1. **Team Size:** Is 1 coach + 10 players the right size for pilot?
   - ✅ Yes, manageable for coach and statistically significant

2. **Mobile Only:** Do we need web dashboard for coach?
   - ✅ No, mobile-first is fine for pilot

3. **Messaging:** Do players need to reply or just read?
   - ✅ Read-only is fine for pilot, reply is nice-to-have

4. **Notifications:** What's the priority order?
   - ✅ Messages > Schedule > Feedback > Challenges

5. **Multi-team:** Can a player be on multiple teams?
   - ✅ Not for pilot, single team only

6. **Both Role:** If user is both coach and player, how does nav work?
   - ✅ Show coach tabs by default, add "Switch to Player View" button

---

## Let's Build! 🏀

Ready to start implementing?

**Suggested next step:** Begin Phase 1 development with RoleSelectionScreen and Firebase schema updates.

Want me to start coding?
