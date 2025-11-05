/**
 * Test script to demonstrate the XP system
 * Run with: node test-xp-system.js
 */

// XP required for each level (1.3x multiplier)
const XP_PER_LEVEL = (() => {
  const levels = [300]; // Level 1 starts at 300 XP
  for (let i = 1; i < 50; i++) {
    levels.push(Math.round(levels[i - 1] * 1.3));
  }
  return levels;
})();

console.log('\n🎮 XP SYSTEM TEST\n');
console.log('First 10 levels:\n');

for (let i = 0; i < 10; i++) {
  console.log(`Level ${i + 1}: ${XP_PER_LEVEL[i]} XP required`);
}

console.log('\n\n📊 SIMULATION: Earning XP\n');

// Simulate earning XP
let level = 1;
let currentLevelXP = 0;
let totalXPEarned = 0;

function earnXP(xp, description) {
  console.log(`\n${description}`);
  console.log(`  Earning: +${xp} XP`);

  totalXPEarned += xp;
  currentLevelXP += xp;

  console.log(`  Before: Level ${level}, ${currentLevelXP - xp}/${XP_PER_LEVEL[level - 1]} XP`);

  // Check for level ups
  let leveledUp = false;
  while (level < 50 && currentLevelXP >= XP_PER_LEVEL[level - 1]) {
    currentLevelXP -= XP_PER_LEVEL[level - 1];
    level++;
    leveledUp = true;
  }

  if (leveledUp) {
    console.log(`  🎉 LEVEL UP! Now Level ${level}!`);
  }

  console.log(`  After: Level ${level}, ${currentLevelXP}/${XP_PER_LEVEL[level - 1]} XP`);
  console.log(`  Total XP Earned: ${totalXPEarned}`);
}

// Test scenarios
earnXP(50, '1. Complete a small workout');
earnXP(100, '2. Complete a medium workout');
earnXP(150, '3. Complete a challenging workout');
earnXP(100, '4. Complete another workout (should level up!)');
earnXP(500, '5. Complete a huge challenge (multiple level ups!)');

console.log('\n\n✅ NOTICE HOW:');
console.log('- XP starts from 0 at each level');
console.log('- Level 1 needs 300 XP');
console.log('- Level 2 needs 390 XP (300 × 1.3)');
console.log('- Level 3 needs 507 XP (390 × 1.3)');
console.log('- Excess XP rolls over to the next level');
console.log('- You can level up multiple times from one big XP gain\n');
