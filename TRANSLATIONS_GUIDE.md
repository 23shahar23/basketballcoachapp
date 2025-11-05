# Translations Guide - Basketball Coach App

The app now supports **Hebrew (עברית)** and **English** with easy language switching!

## ✅ What's Implemented

### 1. Translation Files
- **`locales/he.json`** - Hebrew translations
- **`locales/en.json`** - English translations

### 2. Configuration
- **`config/i18n.ts`** - i18n setup with AsyncStorage for persistence
- Language preference is saved and persists across app restarts
- Defaults to device language (Hebrew if device language not supported)

### 3. Language Switching
- **ProfileScreen** - Settings → Language → Select Hebrew or English
- Beautiful modal with flags and checkmarks
- Shows current language selection
- Instant language switching throughout the app

---

## 🎯 How to Use Translations in Your Screens

### Step 1: Import the translation hook

```typescript
import { useTranslation } from 'react-i18next';
```

### Step 2: Use the hook in your component

```typescript
export default function YourScreen() {
  const { t } = useTranslation();

  return (
    <View>
      <Text>{t('settings.title')}</Text>
      <Text>{t('common.ok')}</Text>
    </View>
  );
}
```

### Step 3: Add translations to both language files

**In `locales/he.json`:**
```json
{
  "yourScreen": {
    "title": "כותרת",
    "message": "הודעה"
  }
}
```

**In `locales/en.json`:**
```json
{
  "yourScreen": {
    "title": "Title",
    "message": "Message"
  }
}
```

---

## 📖 Translation Keys Available

### Common
- `common.ok` - "אוקיי" / "OK"
- `common.cancel` - "ביטול" / "Cancel"
- `common.save` - "שמור" / "Save"
- `common.delete` - "מחק" / "Delete"
- `common.back` - "חזור" / "Back"
- `common.loading` - "טוען..." / "Loading..."
- `common.error` - "שגיאה" / "Error"
- `common.success` - "הצלחה" / "Success"

### Profile
- `profile.title` - "הפרופיל שלי" / "My Profile"
- `profile.currentStreak` - "רצף נוכחי" / "Current Streak"
- `profile.totalWorkouts` - "סה״כ אימונים" / "Total Workouts"
- And more...

### Settings
- `settings.title` - "הגדרות" / "Settings"
- `settings.notifications` - "התראות" / "Notifications"
- `settings.language` - "שפה" / "Language"
- `settings.privacyPolicy` - "מדיניות פרטיות" / "Privacy Policy"
- `settings.signOut` - "התנתק" / "Sign Out"
- `settings.deleteAccount` - "מחק חשבון לצמיתות" / "Delete Account Permanently"

### Auth
- `auth.register` - "הירשם עכשיו" / "Register Now"
- `auth.login` - "התחבר" / "Login"
- `auth.email` - "אימייל" / "Email"
- `auth.password` - "סיסמה" / "Password"
- And more...

### Language
- `language.selectLanguage` - "בחר שפה" / "Select Language"
- `language.hebrew` - "עברית"
- `language.english` - "English"
- `language.languageChanged` - "השפה שונתה בהצלחה" / "Language changed successfully"

---

## 🔥 Examples

### Example 1: Simple Text Translation

```typescript
import { useTranslation } from 'react-i18next';

export default function HomeScreen() {
  const { t } = useTranslation();

  return (
    <View>
      <Text>{t('profile.title')}</Text>
      <Button title={t('common.save')} />
    </View>
  );
}
```

### Example 2: With Alert

```typescript
const { t } = useTranslation();

Alert.alert(
  t('common.success'),
  t('language.languageChanged')
);
```

### Example 3: With Placeholders (if needed)

```typescript
// In translation file:
{
  "welcome": "Welcome, {{name}}!"
}

// In component:
<Text>{t('welcome', { name: userName })}</Text>
```

---

## 📝 Adding New Translations

### 1. Add to Hebrew file (`locales/he.json`)

```json
{
  "newSection": {
    "title": "כותרת חדשה",
    "subtitle": "תת כותרת",
    "button": "לחץ כאן"
  }
}
```

### 2. Add to English file (`locales/en.json`)

```json
{
  "newSection": {
    "title": "New Title",
    "subtitle": "Subtitle",
    "button": "Click Here"
  }
}
```

### 3. Use in your component

```typescript
const { t } = useTranslation();

<Text>{t('newSection.title')}</Text>
<Text>{t('newSection.subtitle')}</Text>
<Button title={t('newSection.button')} />
```

---

## 🌐 Current Language & RTL Support

### Get Current Language

```typescript
import { getCurrentLanguage } from '../config/i18n';

const currentLang = getCurrentLanguage(); // 'he' or 'en'
```

### Check if RTL

```typescript
import { isRTL } from '../config/i18n';

const rtl = isRTL(); // true for Hebrew, false for English
```

### Conditional Styling Based on Language

```typescript
import { isRTL } from '../config/i18n';

const styles = StyleSheet.create({
  text: {
    textAlign: isRTL() ? 'right' : 'left',
  },
});
```

---

## 🎨 Where Language Switching is Available

**Profile Screen → Settings Section → Language**

When clicked:
1. Opens a beautiful modal
2. Shows Hebrew (🇮🇱) and English (🇺🇸) options
3. Highlights current selection with orange border and checkmark
4. Changes language instantly
5. Saves preference to AsyncStorage
6. Shows success alert in the new language

---

## 🚀 Next Steps to Fully Translate the App

### Screens to Translate:

1. **RegisterScreen.tsx** - Registration form
2. **LoginScreen.tsx** - Login form
3. **WelcomeScreen.tsx** - Welcome page
4. **HomeScreen (tabs/home.tsx)** - Main dashboard
5. **TeamScreen (tabs/team.tsx)** - Team dashboard
6. **WorkoutsLibraryScreen.tsx** - Workouts library
7. **GamesScreen.tsx** - Games list
8. **StatisticsScreen.tsx** - Stats page
9. **ChallengesScreen.tsx** - Challenges

For each screen:
1. Import `useTranslation`
2. Replace hardcoded Hebrew/English text with `t('key')`
3. Add translations to both `he.json` and `en.json`

---

## 💡 Tips

1. **Keep keys organized** - Use nested objects like `profile.title`, `settings.language`
2. **Be consistent** - Use the same structure in both language files
3. **Test both languages** - Switch between Hebrew and English to ensure all text translates
4. **Use meaningful keys** - `auth.loginButton` is better than `button1`
5. **Group related translations** - Keep all profile translations under `profile`

---

## 🐛 Troubleshooting

### Translation not showing?
1. Check if the key exists in both `he.json` and `en.json`
2. Verify the key path is correct: `t('section.subsection.key')`
3. Make sure you imported `useTranslation` hook

### Language not persisting?
- AsyncStorage should save automatically
- Check console for any errors

### Text still in Hebrew after switching to English?
- Make sure the text uses `t()` function, not hardcoded strings
- Check if translation key exists in `en.json`

---

## ✨ Benefits

- ✅ Supports Hebrew and English
- ✅ Persists user language preference
- ✅ Instant language switching (no app restart needed)
- ✅ Clean, organized translation files
- ✅ Easy to add more languages in the future
- ✅ Beautiful language selection UI
- ✅ RTL support for Hebrew
- ✅ Type-safe with TypeScript

---

## 🌍 Adding More Languages (Future)

To add a new language (e.g., Spanish):

1. Create `locales/es.json` with translations
2. Add to `config/i18n.ts`:
   ```typescript
   import es from '../locales/es.json';

   resources: {
     he: { translation: he },
     en: { translation: en },
     es: { translation: es }, // Add here
   }
   ```
3. Add option to language modal in ProfileScreen
4. Add flag emoji and name

---

**Happy translating! 🌐🏀**
