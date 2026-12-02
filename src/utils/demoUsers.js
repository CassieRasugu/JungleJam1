/**
 * Demo explorers + parent accounts for the prototype.
 * Safe to run on every launch — only fills in missing pieces.
 */
import { ensureChildProfiles, rememberUsername } from './childProfile';
import { ensureDemoFamilies } from './family';

export const DEMO_IDS = {
  cassieFamily: 'fam_cassie',
  mayaFamily: 'fam_demo',
  johnny: 'child_johnny',
  linda: 'child_linda',
  maya: 'child_maya',
  leo: 'child_leo',
};

export const DEMO_CHILDREN = [
  {
    id: DEMO_IDS.johnny,
    displayName: 'Johnny',
    username: 'JohnnyLion',
    avatarId: 'lion',
    familyId: DEMO_IDS.cassieFamily,
    parentEmail: 'cassierasugu@gmail.com',
  },
  {
    id: DEMO_IDS.linda,
    displayName: 'Linda',
    username: 'LindaGiraffe',
    avatarId: 'giraffe',
    familyId: DEMO_IDS.cassieFamily,
    parentEmail: 'cassierasugu@gmail.com',
  },
  {
    id: DEMO_IDS.maya,
    displayName: 'Maya',
    username: 'MayaMonkey',
    avatarId: 'monkey',
    familyId: DEMO_IDS.mayaFamily,
    parentEmail: 'jungle.demo@example.com',
  },
  {
    id: DEMO_IDS.leo,
    displayName: 'Leo',
    username: 'LeoTiger',
    avatarId: 'tiger',
    familyId: DEMO_IDS.mayaFamily,
    parentEmail: 'jungle.demo@example.com',
  },
];

/**
 * Install demo parents/children if they are not already present.
 */
export function ensureDemoUsers() {
  try {
    ensureDemoFamilies();
    ensureChildProfiles(
      DEMO_CHILDREN.map((child) => ({
        id: child.id,
        avatarId: child.avatarId,
        username: child.username,
        displayName: child.displayName,
        familyId: child.familyId,
        parentEmail: child.parentEmail,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      })),
    );
    DEMO_CHILDREN.forEach((child) => rememberUsername(child.username));
  } catch {
    // Never block the app if storage is unavailable.
  }
}
